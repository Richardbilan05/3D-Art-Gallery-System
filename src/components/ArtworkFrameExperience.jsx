import { useEffect, useMemo, useRef, useState } from 'react'
import { Html } from '@react-three/drei'
import './ArtworkFrameExperience.css'

const FRAME_SCREEN_WIDTH = 856
const FRAME_SCREEN_HEIGHT = 656
const AUTO_PAGINATION_MIN_HEIGHT_TO_WIDTH_RATIO = 2
const PREVIEW_INTERVAL_MS = 4200
const COVER_BIO_CHARACTER_LIMIT = 300
const WHEEL_GESTURE_IDLE_MS = 260

function canShowCoverBio(work, artistProfile) {
  return Boolean(
    work?.coverBio &&
    work.coverBio.length <= COVER_BIO_CHARACTER_LIMIT &&
    work.coverBio !== artistProfile?.description
  )
}

function ArtworkMedia({ work, studentName, videoRef, onVideoEnded, autoPlay = false, controls = true, loading = 'lazy', className = 'frame-manual-video', mobile = false }) {
  if (work.isReadingArtwork) return null

  if (work.mediaType === 'pdf' && work.mediaUrl) {
    return (
      <iframe
        className={className === 'frame-manual-video' ? 'frame-manual-pdf' : className}
        src={`${work.mediaUrl}#toolbar=0&navpanes=0&view=FitH`}
        title={`${work.title} by ${work.artist || studentName}`}
        loading="lazy"
      />
    )
  }

  if (work.mediaType === 'video' && work.mediaUrl) {
    return (
      <video
        ref={videoRef}
        className={className}
        controls={controls}
        autoPlay={autoPlay}
        muted={autoPlay && mobile}
        playsInline
        preload={autoPlay ? 'auto' : 'none'}
        poster={work.thumbnail || work.image}
        onEnded={onVideoEnded}
        onCanPlay={(event) => {
          if (!autoPlay) return
          const video = event.currentTarget
          if (mobile) {
            // iOS Safari only permits autoplay for muted inline video. Keep
            // native controls available so visitors can turn the sound on.
            video.muted = true
            video.defaultMuted = true
            video.play().catch(() => {})
            return
          }
          video.muted = false
          video.defaultMuted = false
          video.volume = 1
          video.play().catch(() => {
            video.muted = false
          })
        }}
      >
        <source
          src={work.mediaUrl}
          type={work.mediaUrl.toLowerCase().split(/[?#]/)[0].endsWith('.mov') ? 'video/quicktime' : 'video/mp4'}
        />
        Your browser does not support embedded video.
      </video>
    )
  }

  return (
    <img
      className={className === 'frame-manual-video' ? 'frame-manual-image' : className}
      src={work.image}
      style={work.isAutoPaginatedPage ? { top: `${work.autoPageImageTop}px` } : undefined}
      alt={`${work.title} by ${work.artist || studentName}`}
      loading={loading}
      draggable="false"
    />
  )
}

function ArtworkFrameExperience({ artwork, thirdPerson = false, mobile = false }) {
  const collection = useMemo(() => artwork.collection ?? [artwork], [artwork.collection, artwork])
  const displayCollection = useMemo(
    () => {
      let pages = collection
      if (artwork.artistProfile) {
        const coverIndex = collection.findIndex((work) => work.isCollectionCover)
        const thankYouIndex = collection.findIndex((work) => work.isThankYou)
        if (coverIndex >= 0) {
          pages = [
            ...collection.slice(0, coverIndex + 1),
            artwork.artistProfile,
            ...collection.slice(coverIndex + 1),
          ]
        } else if (thankYouIndex < 0) {
          pages = [artwork.artistProfile, ...collection]
        } else {
          pages = [
            ...collection.slice(0, thankYouIndex),
            artwork.artistProfile,
            ...collection.slice(thankYouIndex),
          ]
        }
      }
      pages = pages.flatMap((work) => {
        if (!work.coverBio) return [work]

        const profileAlreadyHasBio = artwork.artistProfile?.description === work.coverBio
        if (profileAlreadyHasBio) {
          const cover = { ...work }
          delete cover.coverBio
          return [cover]
        }

        if (work.coverBio.length <= COVER_BIO_CHARACTER_LIMIT) return [work]

        const { coverBio, ...cover } = work
        return [
          cover,
          {
            id: `${work.id}-artist-description`,
            title: 'Meet the artist',
            artist: work.artist,
            year: work.year,
            mediaType: 'description',
            isArtistProfile: true,
            isDescriptionPage: true,
            description: coverBio,
          },
        ]
      })
      return pages
    },
    [artwork.artistProfile, collection],
  )
  const previewCollection = useMemo(
    () => collection
      .filter((work) => !work.isThankYou && !work.isArtistProfile && !work.isDescriptionPage && !work.isPreviewHidden)
      .map((work) => canShowCoverBio(work, artwork.artistProfile) ? work : { ...work, coverBio: undefined }),
    [artwork.artistProfile, collection],
  )
  const initialIndex = artwork.initialCollectionIndex ?? 0
  const [previewIndex, setPreviewIndex] = useState(initialIndex)
  const [previousPreviewIndex, setPreviousPreviewIndex] = useState(null)
  const [manualBrowse, setManualBrowse] = useState(false)
  const [activeWorkIndex, setActiveWorkIndex] = useState(0)
  const [imageDimensions, setImageDimensions] = useState({})
  const scrollRef = useRef(null)
  const videoRefs = useRef(new Map())
  const activeWorkIndexRef = useRef(null)
  const currentPageIndexRef = useRef(0)
  const wheelGestureLockedRef = useRef(false)
  const wheelUnlockTimerRef = useRef(null)

  // Only genuinely long scans are split across frame-sized pages. Standard
  // portrait artwork is kept whole and fitted inside one frame. Explicit page
  // sequences already have one source file per page and must not be split again.
  const paginatedCollection = useMemo(() => displayCollection.flatMap((work, index) => {
    const dimensions = imageDimensions[work.image]
    const isLongImage = Boolean(
      !work.isCollectionCover && !work.isThankYou &&
      !work.sequenceId &&
      (work.mediaType || 'image') === 'image' && work.image &&
      dimensions?.width && dimensions?.height &&
      dimensions.height / dimensions.width >= AUTO_PAGINATION_MIN_HEIGHT_TO_WIDTH_RATIO
    )
    if (!isLongImage) return [work]

    const artworkPage = work.isFullFrameArtwork ? work : { ...work, isFullFrameArtwork: true }
    const followingPage = displayCollection[index + 1]
    const descriptionAlreadyHasPage = followingPage?.isDescriptionPage
    const renderedHeight = dimensions.height / dimensions.width * FRAME_SCREEN_WIDTH
    const totalPages = Math.ceil(renderedHeight / FRAME_SCREEN_HEIGHT)
    const artworkPages = Array.from({ length: totalPages }, (_, pageIndex) => ({
      ...artworkPage,
      id: `${work.id}-auto-page-${pageIndex + 1}`,
      originalWorkId: work.id,
      isAutoPaginatedPage: true,
      autoPageIndex: pageIndex,
      autoPageCount: totalPages,
      autoPageImageTop: -(pageIndex * FRAME_SCREEN_HEIGHT),
    }))
    if (!work.description || descriptionAlreadyHasPage) return artworkPages

    return [
      ...artworkPages,
      {
        id: `${work.id}-description-page`,
        title: work.title,
        artist: work.artist,
        year: work.year,
        medium: work.medium,
        category: work.category,
        mediaType: 'description',
        isDescriptionPage: true,
        description: work.description,
      },
    ]
  }), [displayCollection, imageDimensions])

  // Show the artist portrait first, then cycle through the actual artwork previews.
  // Selecting the frame freezes that preview and reveals the full collection.
  useEffect(() => {
    setPreviewIndex(initialIndex)
    setPreviousPreviewIndex(null)
    setManualBrowse(false)
    setActiveWorkIndex(0)
    activeWorkIndexRef.current = 0
    currentPageIndexRef.current = 0
    wheelGestureLockedRef.current = false
    if (wheelUnlockTimerRef.current) window.clearTimeout(wheelUnlockTimerRef.current)
  }, [artwork.id, initialIndex])

  useEffect(() => {
    if (!manualBrowse) return undefined

    let cancelled = false
    const imageUrls = [...new Set(displayCollection
      .filter((work) => (work.mediaType || 'image') === 'image' && work.image)
      .map((work) => work.image))]

    imageUrls.forEach((src) => {
      const image = new window.Image()
      image.onload = () => {
        if (cancelled) return
        setImageDimensions((current) => current[src]
          ? current
          : { ...current, [src]: { width: image.naturalWidth, height: image.naturalHeight } })
      }
      image.src = src
    })

    return () => {
      cancelled = true
    }
  }, [displayCollection, manualBrowse])

  useEffect(() => {
    if (manualBrowse || previewCollection.length < 2 || previewCollection[previewIndex]?.mediaType === 'video') return undefined
    const timer = window.setTimeout(() => {
      setPreviousPreviewIndex(previewIndex)
      setPreviewIndex((previewIndex + 1) % previewCollection.length)
    }, previewCollection[previewIndex]?.isCollectionCover ? 10000 : PREVIEW_INTERVAL_MS)
    return () => window.clearTimeout(timer)
  }, [previewCollection, manualBrowse, previewIndex])

  const advancePreview = () => {
    setPreviousPreviewIndex(previewIndex)
    setPreviewIndex((current) => (current + 1) % previewCollection.length)
  }

  useEffect(() => {
    if (!manualBrowse) return undefined
    let observer
    const setupFrame = requestAnimationFrame(() => {
      const scrollSurface = scrollRef.current
      if (!scrollSurface) return

      scrollSurface.focus({ preventScroll: true })

      observer = new IntersectionObserver((entries) => {
        const mostVisible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0]
        if (!mostVisible || mostVisible.intersectionRatio < 0.62) return

        const index = Number(mostVisible.target.dataset.workIndex)
        if (activeWorkIndexRef.current === index) return
        activeWorkIndexRef.current = index
        currentPageIndexRef.current = index
        setActiveWorkIndex(index)

        const activeWork = paginatedCollection[index]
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
        }
      }, { root: scrollSurface, threshold: [0.62, 0.8] })

      scrollSurface.querySelectorAll('[data-work-index]').forEach((work) => observer.observe(work))
    })

    return () => {
      cancelAnimationFrame(setupFrame)
      observer?.disconnect()
      for (const video of videoRefs.current.values()) video.pause()
    }
  }, [paginatedCollection, manualBrowse])

  useEffect(() => {
    if (!manualBrowse) return undefined

    const scrollSurface = scrollRef.current
    if (!scrollSurface) return undefined

    let frame = 0
    const fitTextPanels = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        scrollSurface.querySelectorAll('.frame-manual-details').forEach((panel) => {
          const content = panel.querySelector('.frame-manual-details-content')
          if (!content) return

          content.style.width = '100%'
          content.style.transform = 'scale(1)'
          const panelStyle = window.getComputedStyle(panel)
          const verticalPadding = Number.parseFloat(panelStyle.paddingTop) + Number.parseFloat(panelStyle.paddingBottom)
          const availableHeight = Math.max(1, panel.clientHeight - verticalPadding)
          if (content.offsetHeight <= availableHeight + 1) return

          let fits = 0.08
          let tooLarge = 1
          for (let attempt = 0; attempt < 14; attempt += 1) {
            const scale = (fits + tooLarge) / 2
            content.style.width = `${100 / scale}%`
            content.style.transform = `scale(${scale})`
            if (content.offsetHeight * scale <= availableHeight + 1) fits = scale
            else tooLarge = scale
          }

          content.style.width = `${100 / fits}%`
          content.style.transform = `scale(${fits})`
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
  }, [paginatedCollection, manualBrowse])

  const handleFrameClick = (event) => {
    event.stopPropagation()
    if (!manualBrowse) setManualBrowse(true)
  }

  const recordManualScroll = () => {
    for (const video of videoRefs.current.values()) video.pause()
  }

  const navigateToCollectionIndex = (requestedIndex) => {
    const collectionViewport = scrollRef.current
    if (!collectionViewport) return

    const targetIndex = Math.max(0, Math.min(paginatedCollection.length - 1, requestedIndex))
    const targetArticle = collectionViewport.querySelector(`[data-work-index="${targetIndex}"]`)
    if (!targetArticle) return

    currentPageIndexRef.current = targetIndex
    setActiveWorkIndex(targetIndex)
    recordManualScroll()
    collectionViewport.scrollTo({ top: targetArticle.offsetTop, behavior: 'smooth' })
  }

  useEffect(() => {
    if (!manualBrowse) return undefined

    const collectionViewport = scrollRef.current
    if (!collectionViewport) return undefined

    const handlePageWheel = (event) => {
      event.preventDefault()
      event.stopPropagation()
      if (Math.abs(event.deltaY) < 1) return

      if (wheelUnlockTimerRef.current) window.clearTimeout(wheelUnlockTimerRef.current)
      if (wheelGestureLockedRef.current) {
        wheelUnlockTimerRef.current = window.setTimeout(() => {
          wheelGestureLockedRef.current = false
        }, WHEEL_GESTURE_IDLE_MS)
        return
      }

      wheelGestureLockedRef.current = true
      wheelUnlockTimerRef.current = window.setTimeout(() => {
        wheelGestureLockedRef.current = false
      }, WHEEL_GESTURE_IDLE_MS)

      const currentArticle = event.target?.closest?.('.frame-manual-work')
      const currentIndex = currentArticle
        ? Number(currentArticle.dataset.workIndex)
        : currentPageIndexRef.current
      const direction = Math.sign(event.deltaY)
      const nextIndex = Math.max(0, Math.min(paginatedCollection.length - 1, currentIndex + direction))
      if (nextIndex === currentIndex) return

      navigateToCollectionIndex(nextIndex)
    }

    collectionViewport.addEventListener('wheel', handlePageWheel, { passive: false })

    return () => {
      collectionViewport.removeEventListener('wheel', handlePageWheel)
      if (wheelUnlockTimerRef.current) window.clearTimeout(wheelUnlockTimerRef.current)
      wheelUnlockTimerRef.current = null
      wheelGestureLockedRef.current = false
    }
  }, [manualBrowse, paginatedCollection])

  const handleManualKey = (event) => {
    if (['ArrowDown', 'PageDown', 'Space', 'ArrowUp', 'PageUp'].includes(event.code)) recordManualScroll()
  }

  const stopGalleryTouchHandling = (event) => {
    // Let the scroll container handle the swipe in either direction, and keep
    // the same gesture from being interpreted as a gallery camera gesture.
    event.stopPropagation()
  }

  if (collection.length === 0) return null

  const previewWork = previewCollection[previewIndex] ?? previewCollection[0] ?? collection[0]
  const numberedWorks = collection.filter((work) => (
    !work.isCollectionCover && !work.isThankYou && !work.isArtistProfile && !work.isDescriptionPage
  ))
  const getPageLabel = (work) => {
    if (work.isCollectionCover) return 'Collection cover'
    if (work.isArtistProfile) return 'Artist profile'
    if (work.isDescriptionPage) return 'Artwork description'
    if (work.isThankYou) return 'With gratitude'
    const workNumber = numberedWorks.findIndex((item) => item.id === (work.originalWorkId || work.id)) + 1
    const baseLabel = `${String(workNumber).padStart(2, '0')} / ${String(numberedWorks.length).padStart(2, '0')}`
    return work.isAutoPaginatedPage
      ? `${baseLabel} · PAGE ${work.autoPageIndex + 1} / ${work.autoPageCount}`
      : baseLabel
  }

  return (
    <Html
      transform
      occlude="blending"
      position={[0, 0.035, 0.028]}
      distanceFactor={2.5}
      pointerEvents="auto"
      wrapperClass="frame-art-html-wrapper"
      zIndexRange={[39, 0]}
    >
      <div
        className={`frame-collection-site${manualBrowse ? ' is-manual' : ' is-preview'}${thirdPerson ? ' is-third-person' : ''}${mobile ? ' is-mobile' : ''}`}
        style={{ width: FRAME_SCREEN_WIDTH, height: FRAME_SCREEN_HEIGHT }}
        onClick={handleFrameClick}
        aria-label={`${artwork.studentName} collection. Nearby preview; click the frame to browse its works.`}
      >
        {!manualBrowse ? (
        <div
          className={`frame-art-preview${previewWork.isCollectionCover ? ' is-artist-cover' : ''}`}
          style={previewWork.isCollectionCover ? { '--frame-cover-image': `url("${previewWork.image}")` } : undefined}
        >
            {previousPreviewIndex !== null && previousPreviewIndex !== previewIndex && (
              <img
                className="frame-art-preview-image is-previous"
                style={previewCollection[previousPreviewIndex]?.isCollectionCover ? { objectFit: 'contain' } : undefined}
                src={previewCollection[previousPreviewIndex]?.thumbnail || previewCollection[previousPreviewIndex]?.image}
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
              <ArtworkMedia
                key={previewWork.id}
                work={previewWork}
                studentName={artwork.studentName}
                className="frame-art-preview-image is-current"
                controls={false}
              />
            )}
            {canShowCoverBio(previewWork, artwork.artistProfile) && (
              <div className="frame-art-preview-cover-bio">{previewWork.coverBio}</div>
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
            onTouchStart={stopGalleryTouchHandling}
            onTouchMove={stopGalleryTouchHandling}
            onTouchEnd={stopGalleryTouchHandling}
            onKeyDown={handleManualKey}
          >
            {paginatedCollection.map((work, index) => {
              const pageIndex = work.isAutoPaginatedPage
                ? work.autoPageIndex
                : work.sequenceId
                  ? work.sequencePageIndex
                  : null
              const pageCount = work.isAutoPaginatedPage
                ? work.autoPageCount
                : work.sequenceId
                  ? work.sequencePageCount
                  : null
              const hasPageNavigation = Number.isInteger(pageIndex) && pageCount > 1

              return (
              <article
                className={`frame-manual-work${work.sequenceId ? ' is-sequence-page' : ''}${work.isAutoPaginatedPage ? ' is-auto-paginated-page' : ''}${work.isReadingArtwork ? ' is-reading-topic' : ''}${work.id === 'student-06-janica-01' ? ' is-own-language-poem' : ''}${work.id === 'student-08-airine-05' ? ' is-airine-poem' : ''}${work.mediaType === 'video' ? ' is-video-topic' : ''}${work.isArtistProfile ? ' is-artist-profile' : ''}${work.isCollectionCover ? ' is-collection-cover' : ''}${work.isFullFrameArtwork ? ' is-full-frame-artwork' : ''}${work.isDescriptionPage ? ' is-description-page' : ''}${work.isThankYou ? ' is-thank-you' : ''}`}
                data-work-index={index}
                style={{
                  ...(work.isCollectionCover ? { '--frame-cover-image': `url("${work.image}")` } : {}),
                }}
                key={work.id ?? `${artwork.studentId}-${index}`}
              >
                {!work.isArtistProfile && !work.isDescriptionPage && (
                  <div className="frame-manual-media">
                    <ArtworkMedia
                      work={work}
                      studentName={artwork.studentName}
                      loading={work.sequenceId ? 'eager' : 'lazy'}
                      autoPlay={work.mediaType === 'video' && activeWorkIndex === index}
                      mobile={mobile}
                      videoRef={(node) => {
                        if (node) videoRefs.current.set(work.id, node)
                        else videoRefs.current.delete(work.id)
                      }}
                    />
                  </div>
                )}
                {hasPageNavigation && (
                  <nav
                    className="frame-image-pagination"
                    aria-label={`Artwork page ${pageIndex + 1} of ${pageCount}`}
                    onClick={(event) => event.stopPropagation()}
                  >
                    <button
                      type="button"
                      aria-label="Previous artwork page"
                      disabled={pageIndex === 0}
                      onClick={(event) => {
                        event.preventDefault()
                        event.stopPropagation()
                        navigateToCollectionIndex(index - 1)
                      }}
                    >
                      ‹
                    </button>
                    <span>PAGE {pageIndex + 1} / {pageCount}</span>
                    <button
                      type="button"
                      aria-label="Next artwork page"
                      disabled={pageIndex >= pageCount - 1}
                      onClick={(event) => {
                        event.preventDefault()
                        event.stopPropagation()
                        navigateToCollectionIndex(index + 1)
                      }}
                    >
                      ›
                    </button>
                  </nav>
                )}
                {canShowCoverBio(work, artwork.artistProfile) && (
                  <p className="frame-manual-cover-bio">{work.coverBio}</p>
                )}
                {!work.isFullFrameArtwork && (
                <div className="frame-manual-details">
                  <div className="frame-manual-details-content">
                    <p className="frame-manual-count">
                      {getPageLabel(work)}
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
                    {work.description && (
                      <p className={`frame-manual-description${work.description.length > 600 ? ' is-long-description' : ''}`}>
                        {work.description}
                      </p>
                    )}
                  </div>
                </div>
                )}
              </article>
              )
            })}
          </div>
        )}
      </div>
    </Html>
  )
}

export default ArtworkFrameExperience
