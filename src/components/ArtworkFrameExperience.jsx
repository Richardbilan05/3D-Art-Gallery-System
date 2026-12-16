import { useEffect, useMemo, useRef, useState } from 'react'
import { Html } from '@react-three/drei'
import { calculateArtworkPagination } from '../utils/artworkPagination.js'
import './ArtworkFrameExperience.css'

const FRAME_SCREEN_WIDTH = 856
const FRAME_SCREEN_HEIGHT = 656
const PREVIEW_INTERVAL_MS = 4200
const COVER_BIO_CHARACTER_LIMIT = 300
const WHEEL_GESTURE_IDLE_MS = 260
const FRANCHESKA_POSTER_ID = 'student-09-francheska-01'

function canShowCoverBio(work, artistProfile) {
  return Boolean(
    work?.coverBio &&
    work.coverBio.length <= COVER_BIO_CHARACTER_LIMIT &&
    work.coverBio !== artistProfile?.description
  )
}

function toggleArtworkFullscreen(element) {
  if (!element) return
  const activeFullscreen = document.fullscreenElement || document.webkitFullscreenElement
  if (activeFullscreen === element) {
    const exitFullscreen = document.exitFullscreen || document.webkitExitFullscreen
    exitFullscreen?.call(document)?.catch?.(() => {})
    return
  }

  const requestFullscreen = element.requestFullscreen || element.webkitRequestFullscreen
  requestFullscreen?.call(element)?.catch?.(() => {})
}

function ArtworkViewControls({ expanded, onToggle }) {
  return (
    <>
      <span className="frame-art-hover-tooltip" role="tooltip">
        Double-click to full screen the art.
      </span>
      <button
        className="frame-art-expand-button"
        type="button"
        aria-label={expanded ? 'Restore artwork to frame' : 'Expand artwork to full screen'}
        title={expanded ? 'Restore artwork' : 'Expand artwork'}
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          onToggle(event.currentTarget.parentElement)
        }}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
          {expanded
            ? <path d="M7 3v4H3M13 3v4h4M7 17v-4H3m10 4v-4h4" />
            : <path d="M3 7V3h4m6 0h4v4M3 13v4h4m10-4v4h-4" />}
        </svg>
      </button>
    </>
  )
}

function ArtworkMedia({ work, studentName, videoRef, onVideoEnded, onVideoMetadata, style, autoPlay = false, controls = true, loading = 'lazy', className = 'frame-manual-video', mobile = false, autoPageIndex = 0, autoScrollOffset = 0 }) {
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
        style={style}
        onLoadedMetadata={(event) => {
          const video = event.currentTarget
          onVideoMetadata?.(video.videoWidth, video.videoHeight)
        }}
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
      style={work.isAutoPaginatedImage
        ? {
          height: `${work.autoImageHeight}px`,
          transform: `translate3d(0, -${work.id === FRANCHESKA_POSTER_ID
            ? autoScrollOffset
            : autoPageIndex * FRAME_SCREEN_HEIGHT}px, 0)`,
          ...(work.id === FRANCHESKA_POSTER_ID ? { transition: 'transform 70ms linear' } : {}),
        }
        : undefined}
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
    [artwork.artistProfile, artwork.studentId, collection],
  )
  const previewCollection = useMemo(
    () => collection
      .filter((work) => !work.isThankYou && !work.isArtistProfile && !work.isDescriptionPage && !work.isPreviewHidden)
      .map((work) => canShowCoverBio(work, artwork.artistProfile) ? work : { ...work, coverBio: undefined }),
    [artwork.artistProfile, artwork.studentId, collection],
  )
  const initialIndex = artwork.initialCollectionIndex ?? 0
  const [previewIndex, setPreviewIndex] = useState(initialIndex)
  const [previousPreviewIndex, setPreviousPreviewIndex] = useState(null)
  const [manualBrowse, setManualBrowse] = useState(false)
  const [activeWorkIndex, setActiveWorkIndex] = useState(0)
  const [autoPageIndexes, setAutoPageIndexes] = useState({})
  const [autoScrollOffsets, setAutoScrollOffsets] = useState({})
  const [imageDimensions, setImageDimensions] = useState({})
  const [videoDimensions, setVideoDimensions] = useState({})
  const [fullscreenArtworkId, setFullscreenArtworkId] = useState(null)
  const scrollRef = useRef(null)
  const videoRefs = useRef(new Map())
  const activeWorkIndexRef = useRef(null)
  const currentPageIndexRef = useRef(0)
  const autoPageIndexesRef = useRef({})
  const autoScrollOffsetsRef = useRef({})
  const wheelGestureLockedRef = useRef(false)
  const wheelUnlockTimerRef = useRef(null)

  useEffect(() => {
    if (!manualBrowse) return undefined
    const handleFullscreenChange = () => {
      const fullscreenElement = document.fullscreenElement || document.webkitFullscreenElement
      setFullscreenArtworkId(fullscreenElement?.dataset?.artworkId ?? null)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
    }
  }, [manualBrowse])

  // Keep each original image or video element in its fixed frame viewport.
  // Tall media moves through the viewport in frame-height increments; no page
  // images, video copies, or crops are created.
  const paginatedCollection = useMemo(() => displayCollection.flatMap((work, index) => {
    const isImage = (work.mediaType || 'image') === 'image'
    const isJaycelVideo = work.mediaType === 'video' && work.artist === 'JAYCEL M. ATUN'
    const dimensions = isImage ? imageDimensions[work.image] : videoDimensions[work.id]
    const canPaginateImage = Boolean(
      !work.isCollectionCover && !work.isThankYou &&
      !work.sequenceId &&
      isImage && work.image &&
      dimensions?.width && dimensions?.height
    )
    const canPaginateVideo = Boolean(
      !work.isCollectionCover && !work.isThankYou &&
      !work.sequenceId && isJaycelVideo && work.mediaUrl &&
      dimensions?.width && dimensions?.height
    )
    if (!canPaginateImage && !canPaginateVideo) return [work]

    const { pageCount: totalPages, renderedHeight } = calculateArtworkPagination(
      dimensions.width,
      dimensions.height,
      FRAME_SCREEN_WIDTH,
      FRAME_SCREEN_HEIGHT,
    )
    if (totalPages <= 1) return [work]

    const artworkPage = {
      ...work,
      isFullFrameArtwork: true,
      ...(canPaginateImage ? { isAutoPaginatedImage: true } : { isAutoPaginatedVideo: true }),
      autoPageCount: totalPages,
      ...(canPaginateImage ? { autoImageHeight: renderedHeight } : { autoMediaHeight: renderedHeight }),
    }
    const followingPage = displayCollection[index + 1]
    const descriptionAlreadyHasPage = followingPage?.isDescriptionPage
    if (!work.description || descriptionAlreadyHasPage || work.id === FRANCHESKA_POSTER_ID) return [artworkPage]

    return [
      artworkPage,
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
  }), [displayCollection, imageDimensions, videoDimensions])

  // Show the artist portrait first, then cycle through the actual artwork previews.
  // Selecting the frame freezes that preview and reveals the full collection.
  useEffect(() => {
    setPreviewIndex(initialIndex)
    setPreviousPreviewIndex(null)
    setManualBrowse(false)
    setActiveWorkIndex(0)
    setAutoPageIndexes({})
    setAutoScrollOffsets({})
    autoPageIndexesRef.current = {}
    autoScrollOffsetsRef.current = {}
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
          if (panel.closest('.is-own-language-poem')) return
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

  const getCurrentScrollIndex = () => {
    const collectionViewport = scrollRef.current
    if (!collectionViewport || !collectionViewport.clientHeight) return currentPageIndexRef.current
    return Math.max(
      0,
      Math.min(
        paginatedCollection.length - 1,
        Math.round(collectionViewport.scrollTop / collectionViewport.clientHeight),
      ),
    )
  }

  const navigateToCollectionIndex = (requestedIndex) => {
    const collectionViewport = scrollRef.current
    if (!collectionViewport) return

    const targetIndex = Math.max(0, Math.min(paginatedCollection.length - 1, requestedIndex))
    const targetArticle = collectionViewport.querySelector(`[data-work-index="${targetIndex}"]`)
    if (!targetArticle) return

    currentPageIndexRef.current = targetIndex
    setActiveWorkIndex(targetIndex)
    collectionViewport.scrollTo({ top: targetArticle.offsetTop, behavior: 'smooth' })
  }

  const setAutoPageIndex = (work, requestedIndex) => {
    const nextPageIndex = Math.max(0, Math.min(work.autoPageCount - 1, requestedIndex))
    const currentPageIndex = autoPageIndexesRef.current[work.id] ?? 0
    if (nextPageIndex === currentPageIndex) return false

    const nextPageIndexes = { ...autoPageIndexesRef.current, [work.id]: nextPageIndex }
    autoPageIndexesRef.current = nextPageIndexes
    setAutoPageIndexes(nextPageIndexes)
    return true
  }

  const setAutoScrollOffset = (work, requestedOffset) => {
    const maxOffset = Math.max(0, work.autoImageHeight - FRAME_SCREEN_HEIGHT)
    const nextOffset = Math.max(0, Math.min(maxOffset, requestedOffset))
    const currentOffset = autoScrollOffsetsRef.current[work.id] ?? 0
    if (Math.abs(nextOffset - currentOffset) < 0.1) return currentOffset

    const nextOffsets = { ...autoScrollOffsetsRef.current, [work.id]: nextOffset }
    autoScrollOffsetsRef.current = nextOffsets
    setAutoScrollOffsets(nextOffsets)
    return nextOffset
  }

  const advanceCollection = (direction) => {
    const currentIndex = getCurrentScrollIndex()
    const currentWork = paginatedCollection[currentIndex]
    if (currentWork?.id === FRANCHESKA_POSTER_ID && currentWork.isAutoPaginatedImage) {
      const currentOffset = autoScrollOffsetsRef.current[currentWork.id] ?? 0
      const maxOffset = Math.max(0, currentWork.autoImageHeight - FRAME_SCREEN_HEIGHT)
      const nextOffset = Math.max(0, Math.min(maxOffset, currentOffset + direction * FRAME_SCREEN_HEIGHT))
      if (Math.abs(nextOffset - currentOffset) > 0.1) {
        setAutoScrollOffset(currentWork, nextOffset)
        return
      }
      navigateToCollectionIndex(currentIndex + direction)
      return
    }
    if (currentWork?.isAutoPaginatedImage || currentWork?.isAutoPaginatedVideo) {
      const currentPageIndex = autoPageIndexesRef.current[currentWork.id] ?? 0
      const nextPageIndex = currentPageIndex + direction
      if (nextPageIndex >= 0 && nextPageIndex < currentWork.autoPageCount) {
        setAutoPageIndex(currentWork, nextPageIndex)
        return
      }
    }

    navigateToCollectionIndex(currentIndex + direction)
  }

  useEffect(() => {
    if (!manualBrowse) return undefined

    const collectionViewport = scrollRef.current
    if (!collectionViewport) return undefined

    const handlePageWheel = (event) => {
      const currentIndex = getCurrentScrollIndex()
      const currentWork = paginatedCollection[currentIndex]
      if (currentWork?.id === 'student-06-janica-01' && event.target instanceof Element) {
        const poemPanel = event.target.closest('.is-own-language-poem .frame-manual-details')
        const canScrollPoem = poemPanel && (event.deltaY > 0
          ? poemPanel.scrollTop + poemPanel.clientHeight < poemPanel.scrollHeight - 1
          : poemPanel.scrollTop > 0)
        if (canScrollPoem) return
      }

      event.preventDefault()
      event.stopPropagation()
      if (Math.abs(event.deltaY) < 1) return

      if (currentWork?.id === FRANCHESKA_POSTER_ID && currentWork.isAutoPaginatedImage) {
        const modeScale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? collectionViewport.clientHeight : 1
        const delta = Math.max(-180, Math.min(180, event.deltaY * modeScale))
        const currentOffset = autoScrollOffsetsRef.current[currentWork.id] ?? 0
        const requestedOffset = currentOffset + delta
        const nextOffset = setAutoScrollOffset(currentWork, requestedOffset)
        // Only advance after the full poster has been seen, and land on its
        // explicit Artwork 1 description page rather than another artwork.
        if (Math.abs(nextOffset - currentOffset) < 0.1) {
          const followingWork = paginatedCollection[currentIndex + 1]
          if (delta > 0 && followingWork?.id === 'student-09-francheska-01-description') {
            if (wheelUnlockTimerRef.current) window.clearTimeout(wheelUnlockTimerRef.current)
            wheelGestureLockedRef.current = true
            wheelUnlockTimerRef.current = window.setTimeout(() => {
              wheelGestureLockedRef.current = false
            }, WHEEL_GESTURE_IDLE_MS)
            navigateToCollectionIndex(currentIndex + 1)
          }
          return
        }
        return
      }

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

      const direction = Math.sign(event.deltaY)
      advanceCollection(direction)
    }

    let touchStartY = null
    let touchLastY = null
    let touchWork = null
    let touchStartOffset = 0
    const handleTouchStart = (event) => {
      touchWork = paginatedCollection[getCurrentScrollIndex()]
      touchStartOffset = touchWork?.id === FRANCHESKA_POSTER_ID
        ? autoScrollOffsetsRef.current[touchWork.id] ?? 0
        : 0
      const touchY = event.touches?.[0]?.clientY
      const isVideoControlsTouch = touchWork?.isAutoPaginatedVideo &&
        event.target instanceof HTMLVideoElement &&
        Number.isFinite(touchY) &&
        event.target.getBoundingClientRect().bottom - touchY < 64
      touchStartY = (touchWork?.isAutoPaginatedImage || touchWork?.isAutoPaginatedVideo) && !isVideoControlsTouch
        ? touchY ?? null
        : null
      touchLastY = touchStartY
    }
    const handleTouchMove = (event) => {
      if (touchStartY === null) return
      if (event.cancelable) event.preventDefault()
      event.stopPropagation()
      const touchY = event.touches?.[0]?.clientY
      if (touchWork?.id === FRANCHESKA_POSTER_ID && Number.isFinite(touchY)) {
        const currentOffset = autoScrollOffsetsRef.current[touchWork.id] ?? 0
        setAutoScrollOffset(touchWork, currentOffset + touchLastY - touchY)
        touchLastY = touchY
      }
    }
    const handleTouchEnd = (event) => {
      if (touchStartY === null) return
      const endY = event.changedTouches?.[0]?.clientY
      const deltaY = touchStartY - endY
      touchStartY = null
      touchLastY = null
      if (touchWork?.id === FRANCHESKA_POSTER_ID) {
        const maxOffset = Math.max(0, touchWork.autoImageHeight - FRAME_SCREEN_HEIGHT)
        const currentOffset = autoScrollOffsetsRef.current[touchWork.id] ?? 0
        const startedAtBottom = touchStartOffset >= maxOffset - 1
        const remainsAtBottom = currentOffset >= maxOffset - 1
        if (
          deltaY > 0 && startedAtBottom && remainsAtBottom &&
          paginatedCollection[getCurrentScrollIndex() + 1]?.id === 'student-09-francheska-01-description'
        ) {
          navigateToCollectionIndex(getCurrentScrollIndex() + 1)
        }
        touchStartOffset = 0
        touchWork = null
        return
      }
      touchWork = null
      if (Number.isFinite(deltaY) && Math.abs(deltaY) >= 22) advanceCollection(Math.sign(deltaY))
    }
    const handleTouchCancel = () => {
      touchStartY = null
      touchLastY = null
      touchWork = null
      touchStartOffset = 0
    }

    collectionViewport.addEventListener('wheel', handlePageWheel, { passive: false })
    collectionViewport.addEventListener('touchstart', handleTouchStart, { passive: true })
    collectionViewport.addEventListener('touchmove', handleTouchMove, { passive: false })
    collectionViewport.addEventListener('touchend', handleTouchEnd, { passive: true })
    collectionViewport.addEventListener('touchcancel', handleTouchCancel, { passive: true })

    return () => {
      collectionViewport.removeEventListener('wheel', handlePageWheel)
      collectionViewport.removeEventListener('touchstart', handleTouchStart)
      collectionViewport.removeEventListener('touchmove', handleTouchMove)
      collectionViewport.removeEventListener('touchend', handleTouchEnd)
      collectionViewport.removeEventListener('touchcancel', handleTouchCancel)
      if (wheelUnlockTimerRef.current) window.clearTimeout(wheelUnlockTimerRef.current)
      wheelUnlockTimerRef.current = null
      wheelGestureLockedRef.current = false
    }
  }, [manualBrowse, paginatedCollection])

  const handleManualKey = (event) => {
    if (['ArrowDown', 'PageDown', 'Space', 'ArrowUp', 'PageUp'].includes(event.code)) {
      if (event.target instanceof Element) {
        const poemPanel = event.target.closest('.is-own-language-poem .frame-manual-details')
        if (poemPanel) {
          const direction = ['ArrowUp', 'PageUp'].includes(event.code) ? -1 : 1
          const canScrollPoem = direction > 0
            ? poemPanel.scrollTop + poemPanel.clientHeight < poemPanel.scrollHeight - 1
            : poemPanel.scrollTop > 0
          if (canScrollPoem) return
        }
      }
      event.preventDefault()
      const direction = ['ArrowUp', 'PageUp'].includes(event.code) ? -1 : 1
      advanceCollection(direction)
    }
  }

  const stopGalleryTouchHandling = (event) => {
    // Let the scroll container handle the swipe in either direction, and keep
    // the same gesture from being interpreted as a gallery camera gesture.
    event.stopPropagation()
  }

  if (collection.length === 0) return null

  const previewWork = previewCollection[previewIndex] ?? previewCollection[0] ?? collection[0]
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
              return (
              <article
                className={`frame-manual-work${work.isAutoPaginatedImage ? ' is-auto-paginated-image' : ''}${work.isAutoPaginatedVideo ? ' is-auto-paginated-video' : ''}${work.id === FRANCHESKA_POSTER_ID ? ' is-francheska-poster' : ''}${work.isReadingArtwork ? ' is-reading-topic' : ''}${work.id === 'student-06-janica-01' ? ' is-own-language-poem' : ''}${work.id === 'student-08-airine-05' ? ' is-airine-poem' : ''}${work.mediaType === 'video' ? ' is-video-topic' : ''}${work.isArtistProfile ? ' is-artist-profile' : ''}${work.isCollectionCover ? ' is-collection-cover' : ''}${work.isFullFrameArtwork ? ' is-full-frame-artwork' : ''}${work.isDescriptionPage ? ' is-description-page' : ''}${work.isThankYou ? ' is-thank-you' : ''}`}
                data-work-index={index}
                style={{
                  ...(work.isCollectionCover ? { '--frame-cover-image': `url("${work.image}")` } : {}),
                }}
                key={work.id ?? `${artwork.studentId}-${index}`}
              >
                {!work.isArtistProfile && !work.isDescriptionPage && (
                  <div
                    className="frame-manual-media"
                    data-artwork-id={work.id}
                    onPointerMove={(event) => {
                      const media = event.currentTarget
                      const bounds = media.getBoundingClientRect()
                      const tooltip = media.querySelector('.frame-art-hover-tooltip')
                      const tooltipWidth = tooltip?.offsetWidth ?? 200
                      const tooltipHeight = tooltip?.offsetHeight ?? 32
                      const cursorGap = 14
                      const x = Math.min(
                        Math.max(event.clientX - bounds.left + cursorGap, 0),
                        Math.max(0, bounds.width - tooltipWidth),
                      )
                      const y = Math.min(
                        Math.max(event.clientY - bounds.top + cursorGap, 0),
                        Math.max(0, bounds.height - tooltipHeight),
                      )
                      media.style.setProperty('--art-tooltip-x', `${x}px`)
                      media.style.setProperty('--art-tooltip-y', `${y}px`)
                    }}
                    onDoubleClick={(event) => {
                      if ((work.mediaType || 'image') !== 'image' && work.mediaType !== 'video') return
                      event.preventDefault()
                      event.stopPropagation()
                      toggleArtworkFullscreen(event.currentTarget)
                    }}
                  >
                    <ArtworkMedia
                      work={work}
                      studentName={artwork.studentName}
                      loading={work.sequenceId ? 'eager' : 'lazy'}
                      autoPlay={work.mediaType === 'video' && activeWorkIndex === index}
                      mobile={mobile}
                      autoPageIndex={autoPageIndexes[work.id] ?? 0}
                      autoScrollOffset={autoScrollOffsets[work.id] ?? 0}
                      onVideoMetadata={work.artist === 'JAYCEL M. ATUN' && work.mediaType === 'video'
                        ? (width, height) => {
                          setVideoDimensions((current) => {
                            const existing = current[work.id]
                            if (existing?.width === width && existing?.height === height) return current
                            return { ...current, [work.id]: { width, height } }
                          })
                        }
                        : undefined}
                      style={work.isAutoPaginatedVideo
                        ? {
                          objectPosition: `center ${Math.min(
                            100,
                            ((autoPageIndexes[work.id] ?? 0) * FRAME_SCREEN_HEIGHT) /
                              Math.max(1, work.autoMediaHeight - FRAME_SCREEN_HEIGHT) * 100,
                          )}%`,
                        }
                        : undefined}
                      style={work.isAutoPaginatedVideo
                        ? {
                          objectPosition: `center ${Math.min(
                            100,
                            ((autoPageIndexes[work.id] ?? 0) * FRAME_SCREEN_HEIGHT) /
                              Math.max(1, work.autoMediaHeight - FRAME_SCREEN_HEIGHT) * 100,
                          )}%`,
                        }
                        : undefined}
                      videoRef={(node) => {
                        if (node) videoRefs.current.set(work.id, node)
                        else videoRefs.current.delete(work.id)
                      }}
                    />
                    {((work.mediaType || 'image') === 'image' || work.mediaType === 'video') && (
                      <ArtworkViewControls
                        expanded={fullscreenArtworkId === work.id}
                        onToggle={toggleArtworkFullscreen}
                      />
                    )}
                  </div>
                )}
                {canShowCoverBio(work, artwork.artistProfile) && (
                  <p className="frame-manual-cover-bio">{work.coverBio}</p>
                )}
                {!work.isFullFrameArtwork && (
                <div
                  className="frame-manual-details"
                  tabIndex={work.id === 'student-06-janica-01' ? 0 : undefined}
                  aria-label={work.id === 'student-06-janica-01' ? 'Scroll through Janica Aldea’s poem' : undefined}
                >
                  <div className="frame-manual-details-content">
                    <p className="frame-manual-floor">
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
