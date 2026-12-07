import { useEffect, useRef, useState } from 'react'
import { Html } from '@react-three/drei'
import './ArtworkFrameExperience.css'

const FRAME_SCREEN_WIDTH = 856
const FRAME_SCREEN_HEIGHT = 656
const PREVIEW_INTERVAL_MS = 4200
const IMAGE_TOPIC_DURATION_MS = 5000

function ArtworkMedia({ work, studentName, videoRef, onVideoEnded, autoPlay = false, controls = true, className = 'frame-manual-video' }) {
  if (work.mediaType === 'pdf') return null

  if (work.mediaType === 'video' && work.mediaUrl) {
    return (
      <video
        ref={videoRef}
        className={className}
        controls={controls}
        autoPlay={autoPlay}
        muted={false}
        playsInline
        preload={autoPlay ? 'auto' : 'none'}
        poster={work.thumbnail || work.image}
        onEnded={onVideoEnded}
        onCanPlay={(event) => {
          if (!autoPlay) return
          const video = event.currentTarget
          video.muted = false
          video.defaultMuted = false
          video.volume = 1
          video.play().catch(() => {
            video.muted = false
          })
        }}
      >
        <source src={work.mediaUrl} type="video/mp4" />
        Your browser does not support embedded video.
      </video>
    )
  }

  return (
    <img
      className="frame-manual-image"
      src={work.image}
      alt={`${work.title} by ${work.artist || studentName}`}
      loading="lazy"
      draggable="false"
    />
  )
}

function ArtworkFrameExperience({ artwork, thirdPerson = false, mobile = false }) {
  const collection = artwork.collection ?? [artwork]
  const initialIndex = artwork.initialCollectionIndex ?? 0
  const [previewIndex, setPreviewIndex] = useState(initialIndex)
  const [previousPreviewIndex, setPreviousPreviewIndex] = useState(null)
  const [manualBrowse, setManualBrowse] = useState(false)
  const [activeWorkIndex, setActiveWorkIndex] = useState(0)
  const scrollRef = useRef(null)
  const videoRefs = useRef(new Map())
  const activeWorkIndexRef = useRef(null)
  const manuallyScrolledWorksRef = useRef(new Set())
  const touchStartYRef = useRef(null)
  const imageAdvanceTimerRef = useRef(null)

  // The frame cycles through its small covers while it is being viewed nearby.
  // Selecting the frame freezes that preview and reveals the full collection.
  useEffect(() => {
    setPreviewIndex(initialIndex)
    setPreviousPreviewIndex(null)
  }, [artwork.id, initialIndex])

  useEffect(() => {
    if (manualBrowse || collection.length < 2 || collection[previewIndex]?.mediaType === 'video') return undefined
    const timer = window.setTimeout(() => {
      setPreviousPreviewIndex(previewIndex)
      setPreviewIndex((previewIndex + 1) % collection.length)
    }, PREVIEW_INTERVAL_MS)
    return () => window.clearTimeout(timer)
  }, [collection, manualBrowse, previewIndex])

  const advancePreview = () => {
    setPreviousPreviewIndex(previewIndex)
    setPreviewIndex((current) => (current + 1) % collection.length)
  }

  const scrollToWork = (index) => {
    const scrollSurface = scrollRef.current
    const target = scrollSurface?.querySelector(`[data-work-index="${index}"]`)
    if (!scrollSurface || !target) return
    scrollSurface.scrollTo({ top: target.offsetTop, behavior: 'smooth' })
  }

  useEffect(() => {
    if (!manualBrowse) return undefined
    let observer
    const setupFrame = requestAnimationFrame(() => {
      const scrollSurface = scrollRef.current
      if (!scrollSurface) return

      const currentWork = scrollSurface.querySelector('[data-work-index="0"]')
      if (currentWork) scrollSurface.scrollTop = currentWork.offsetTop
      scrollSurface.focus({ preventScroll: true })

      observer = new IntersectionObserver((entries) => {
        const mostVisible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0]
        if (!mostVisible || mostVisible.intersectionRatio < 0.62) return

        const index = Number(mostVisible.target.dataset.workIndex)
        if (activeWorkIndexRef.current === index) return
        activeWorkIndexRef.current = index
        setActiveWorkIndex(index)
        window.clearTimeout(imageAdvanceTimerRef.current)

        const activeWork = collection[index]
        for (const [workId, video] of videoRefs.current) {
          if (workId !== activeWork?.id) video.pause()
        }

        if (activeWork?.mediaType === 'video') {
          const video = videoRefs.current.get(activeWork.id)
          if (video) {
            video.muted = false
            video.defaultMuted = false
            const playback = video.play()
            playback?.catch(() => {
              if (activeWorkIndexRef.current !== index) return
              // Never silently mute student work to bypass browser autoplay
              // policy. Keep audio enabled and leave native controls available
              // if the browser requires a direct user gesture to begin.
              video.muted = false
            })
          }
        } else if (activeWork?.mediaType !== 'pdf' && !manuallyScrolledWorksRef.current.has(index)) {
          imageAdvanceTimerRef.current = window.setTimeout(() => {
            scrollToWork(index + 1)
          }, IMAGE_TOPIC_DURATION_MS)
        }
      }, { root: scrollSurface, threshold: [0.62, 0.8] })

      scrollSurface.querySelectorAll('[data-work-index]').forEach((work) => observer.observe(work))
    })

    return () => {
      cancelAnimationFrame(setupFrame)
      observer?.disconnect()
      window.clearTimeout(imageAdvanceTimerRef.current)
      for (const video of videoRefs.current.values()) video.pause()
    }
  }, [collection, manualBrowse])

  useEffect(() => {
    if (!mobile || !manualBrowse || window.innerWidth > 600) return undefined

    const scrollSurface = scrollRef.current
    if (!scrollSurface) return undefined

    let frame = 0
    const fitTextPanels = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        scrollSurface.querySelectorAll('.frame-manual-details').forEach((panel) => {
          const minScale = 0.6
          panel.style.setProperty('--mobile-fit-scale', '1')
          if (panel.scrollHeight <= panel.clientHeight + 1) {
            panel.classList.remove('is-text-overflowing')
            return
          }

          panel.style.setProperty('--mobile-fit-scale', String(minScale))
          if (panel.scrollHeight > panel.clientHeight + 1) {
            panel.classList.add('is-text-overflowing')
            return
          }

          let fits = minScale
          let tooLarge = 1
          for (let attempt = 0; attempt < 10; attempt += 1) {
            const scale = (fits + tooLarge) / 2
            panel.style.setProperty('--mobile-fit-scale', String(scale))
            if (panel.scrollHeight <= panel.clientHeight + 1) fits = scale
            else tooLarge = scale
          }
          panel.style.setProperty('--mobile-fit-scale', String(fits))
          panel.classList.remove('is-text-overflowing')
        })
      })
    }

    fitTextPanels()
    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(fitTextPanels)
    scrollSurface.querySelectorAll('.frame-manual-details').forEach((panel) => resizeObserver?.observe(panel))
    window.addEventListener('resize', fitTextPanels)

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver?.disconnect()
      window.removeEventListener('resize', fitTextPanels)
    }
  }, [collection, manualBrowse, mobile])

  const handleFrameClick = (event) => {
    event.stopPropagation()
    if (!manualBrowse) setManualBrowse(true)
  }

  const recordManualScroll = (direction) => {
    for (const video of videoRefs.current.values()) video.pause()
    const index = activeWorkIndexRef.current
    if (index !== null) {
      manuallyScrolledWorksRef.current.add(index)
      const destination = index + direction
      if (destination >= 0 && destination < collection.length) {
        manuallyScrolledWorksRef.current.add(destination)
      }
    }
    window.clearTimeout(imageAdvanceTimerRef.current)
  }

  const handleManualWheel = (event) => {
    if (Math.abs(event.deltaY) < 1) return
    recordManualScroll(event.deltaY > 0 ? 1 : -1)
  }

  const handleManualKey = (event) => {
    if (['ArrowDown', 'PageDown', 'Space'].includes(event.code)) recordManualScroll(1)
    if (['ArrowUp', 'PageUp'].includes(event.code)) recordManualScroll(-1)
  }

  const handleManualTouchStart = (event) => {
    touchStartYRef.current = event.touches[0]?.clientY ?? null
  }

  const handleManualTouchMove = (event) => {
    const nextY = event.touches[0]?.clientY
    if (touchStartYRef.current === null || nextY === undefined) return
    const delta = touchStartYRef.current - nextY
    if (Math.abs(delta) > 8) {
      recordManualScroll(delta > 0 ? 1 : -1)
      touchStartYRef.current = nextY
    }
  }

  const previewWork = collection[previewIndex] ?? collection[0]

  return (
    <Html
      transform
      occlude="blending"
      position={[0, 0.035, 0.028]}
      distanceFactor={2}
      pointerEvents="auto"
      wrapperClass="frame-art-html-wrapper"
      zIndexRange={[16777271, 10000]}
    >
      <div
        className={`frame-collection-site${manualBrowse ? ' is-manual' : ' is-preview'}${thirdPerson ? ' is-third-person' : ''}${mobile ? ' is-mobile' : ''}`}
        style={{ width: FRAME_SCREEN_WIDTH, height: FRAME_SCREEN_HEIGHT }}
        onClick={handleFrameClick}
        aria-label={`${artwork.studentName} collection. Nearby preview; click the frame to browse its works.`}
      >
        {!manualBrowse ? (
          <div className="frame-art-preview">
            {previousPreviewIndex !== null && previousPreviewIndex !== previewIndex && (
              <img
                className="frame-art-preview-image is-previous"
                src={collection[previousPreviewIndex]?.thumbnail || collection[previousPreviewIndex]?.image}
                alt=""
                aria-hidden="true"
                draggable="false"
              />
            )}
            {previewWork.mediaType === 'video' && previewWork.mediaUrl ? (
              <ArtworkMedia
                key={previewWork.id}
                work={previewWork}
                studentName={artwork.studentName}
                className="frame-art-preview-video"
                autoPlay
                controls={false}
                onVideoEnded={advancePreview}
              />
            ) : (
              <img
                className="frame-art-preview-image is-current"
                key={previewWork.id}
                src={previewWork.thumbnail || previewWork.image}
                alt={`${previewWork.title} by ${previewWork.artist || artwork.studentName}`}
                draggable="false"
              />
            )}
            <div className="frame-art-preview-caption">
              <p>{previewWork.artist || artwork.studentName}</p>
              <h2>{previewWork.title}</h2>
              <span>Click artwork to browse</span>
            </div>
          </div>
        ) : (
          <div
            className="frame-manual-scroll"
            ref={scrollRef}
            tabIndex={0}
            data-frame-collection-scroll="true"
            onWheel={handleManualWheel}
            onTouchStart={handleManualTouchStart}
            onTouchMove={handleManualTouchMove}
            onKeyDown={handleManualKey}
          >
            {collection.map((work, index) => (
              <article
                className={`frame-manual-work${work.mediaType === 'pdf' ? ' is-reading-topic' : ''}${work.mediaType === 'video' ? ' is-video-topic' : ''}`}
                data-work-index={index}
                key={work.id ?? `${artwork.studentId}-${index}`}
              >
                <div className="frame-manual-media">
                  <ArtworkMedia
                    work={work}
                    studentName={artwork.studentName}
                    autoPlay={work.mediaType === 'video' && activeWorkIndex === index}
                    videoRef={(node) => {
                      if (node) videoRefs.current.set(work.id, node)
                      else videoRefs.current.delete(work.id)
                    }}
                    onVideoEnded={() => scrollToWork(index + 1)}
                  />
                </div>
                <div className="frame-manual-details">
                  <p className="frame-manual-count">
                    {String(index + 1).padStart(2, '0')} / {String(collection.length).padStart(2, '0')}
                    <span aria-hidden="true"> · </span>
                    {artwork.floor === 'upper' ? 'Level 02' : 'Level 01'}
                  </p>
                  <h2>{work.title}</h2>
                  <p className="frame-manual-credit">
                    {(work.artist || artwork.studentName).toLocaleUpperCase('en')}
                    {work.year ? ` · ${work.year}` : ''}
                  </p>
                  {(work.medium || work.category) && (
                    <p className="frame-manual-medium">{[work.medium, work.category].filter(Boolean).join(' · ')}</p>
                  )}
                  {work.description && <p className="frame-manual-description">{work.description}</p>}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </Html>
  )
}

export default ArtworkFrameExperience
