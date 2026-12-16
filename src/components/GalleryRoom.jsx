import { useRef, useEffect, useLayoutEffect } from 'react'
import { memo, useState } from 'react'
import { useFrame, useThree, useLoader } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'
import { galleryFrames } from '../data/studentFrames'
import { resolveArtworkAssetUrl } from '../utils/artworkAssetUrl'
import { GALLERY_WALLS, GALLERY_DIMENSIONS, STAIR_LAYOUT } from '../data/galleryLayout'
import GalleryArchitecture from './GalleryArchitecture'
import ArtworkFrameExperience from './ArtworkFrameExperience'

// Collision footprints for the visible wall boxes. Keeping these in the same
// coordinate system as the meshes prevents the camera from entering walls or
// exposing the unfinished rooms behind them.
const PLAYER_RADIUS = 0.45
const GALLERY_COLLIDERS = GALLERY_WALLS
const ARTWORK_STANDOFF_DISTANCE = 1.05
const ARTWORK_COLLISION_ZONES = galleryFrames.map((frame) => {
  const rotationY = frame.rotation[1]
  return {
    x: frame.position[0],
    y: frame.position[1],
    z: frame.position[2],
    normalX: Math.sin(rotationY),
    normalZ: Math.cos(rotationY),
    rightX: Math.cos(rotationY),
    rightZ: -Math.sin(rotationY),
  }
})

function collidesWithWall(x, z, eyeHeight) {
  const feetY = eyeHeight - 1.65
  const headY = eyeHeight + 0.15

  return GALLERY_COLLIDERS.some((wall) => {
    if (feetY >= wall.maxY || headY <= wall.minY) return false
    const closestX = THREE.MathUtils.clamp(x, wall.minX, wall.maxX)
    const closestZ = THREE.MathUtils.clamp(z, wall.minZ, wall.maxZ)
    const dx = x - closestX
    const dz = z - closestZ
    return dx * dx + dz * dz < PLAYER_RADIUS * PLAYER_RADIUS
  })
}

function collidesWithArtwork(x, z, eyeHeight, previousX, previousZ) {
  const feetY = eyeHeight - 1.65
  const headY = eyeHeight + 0.15
  const artworkBottom = ARTWORK_FRAME_HEIGHT / 2 + 0.38

  return ARTWORK_COLLISION_ZONES.some((frame) => {
    const frameTop = frame.y + ARTWORK_FRAME_HEIGHT / 2
    const frameBottom = frame.y - artworkBottom
    if (feetY >= frameTop || headY <= frameBottom) return false

    const dx = x - frame.x
    const dz = z - frame.z
    const lateralDistance = dx * frame.rightX + dz * frame.rightZ
    if (Math.abs(lateralDistance) > ARTWORK_FRAME_WIDTH / 2 + PLAYER_RADIUS) return false

    const frontDistance = dx * frame.normalX + dz * frame.normalZ
    if (frontDistance < 0 || frontDistance >= ARTWORK_STANDOFF_DISTANCE) return false

    const previousDx = previousX - frame.x
    const previousDz = previousZ - frame.z
    const previousDistance = previousDx * frame.normalX + previousDz * frame.normalZ
    const previousLateral = previousDx * frame.rightX + previousDz * frame.rightZ
    const enteringStandOff = previousDistance >= ARTWORK_STANDOFF_DISTANCE
    const movingCloser = frontDistance < previousDistance - 1e-4
    const enteringFrameWidth = Math.abs(previousLateral) > ARTWORK_FRAME_WIDTH / 2 + PLAYER_RADIUS

    return enteringStandOff || movingCloser || enteringFrameWidth
  })
}

function collidesWithGallery(x, z, eyeHeight, previousX, previousZ) {
  return collidesWithWall(x, z, eyeHeight) ||
    collidesWithArtwork(x, z, eyeHeight, previousX, previousZ)
}

const ARTWORK_INTERACTION_DISTANCE = 3.6
const ARTWORK_FRONT_DOT = 0.08
const ARTWORK_VIEW_MARGIN = 1.22
const THIRD_PERSON_FRAME_CLEARANCE = 2
const WALKABLE_HEIGHT_SMOOTHING = 32
// Raise the visitor's viewpoint slightly so the large exhibition pieces read
// comfortably before the proximity interaction opens their collection.
const CAMERA_EYE_HEIGHT_OFFSET = 0.45
const ARTWORK_FRAME_WIDTH = 6
const ARTWORK_FRAME_HEIGHT = 4.62
const ARTWORK_IMAGE_WIDTH = 5.35
const ARTWORK_IMAGE_HEIGHT = 4.1
const PICTURE_LIGHT_HEIGHT = ARTWORK_FRAME_HEIGHT / 2 + 0.18
const ARTWORK_TEXTURE_SOURCES = [...new Set(galleryFrames.map((frame) => frame.image).filter(Boolean))]
const STUDIO_LOGO_TEXTURE_SOURCE = resolveArtworkAssetUrl('/images/artworks/2B%20Logo.png')
const ALL_GALLERY_TEXTURE_SOURCES = [...new Set([...ARTWORK_TEXTURE_SOURCES, STUDIO_LOGO_TEXTURE_SOURCE])]
const MOBILE_ARTWORK_TEXTURE_TARGET = 10
const MOBILE_ARTWORK_TEXTURE_CACHE_LIMIT = 12
const MOBILE_ARTWORK_TEXTURE_SCAN_SECONDS = 0.65
const MOBILE_ARTWORK_TEXTURE_MAX_DIMENSION = 1024
const ARTWORK_EXIT_MOVEMENT_KEYS = new Set([
  'KeyW', 'KeyA', 'KeyS', 'KeyD',
  'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
])

function PictureLight({ galleryLightTargetRef, enabled = true, height = PICTURE_LIGHT_HEIGHT }) {
  const lightRef = useRef(null)
  const targetRef = useRef(null)
  const materialRef = useRef(null)
  const levelRef = useRef(1)

  useLayoutEffect(() => {
    if (!enabled || !lightRef.current || !targetRef.current) return undefined
    lightRef.current.target = targetRef.current
  }, [enabled])

  useFrame((_, delta) => {
    if (Math.abs(galleryLightTargetRef.current - levelRef.current) < 0.001) return
    levelRef.current = THREE.MathUtils.damp(levelRef.current, galleryLightTargetRef.current, 4, delta)
    const level = levelRef.current
    if (materialRef.current) materialRef.current.emissiveIntensity = 2.1 - 1.15 * level
    if (lightRef.current) {
      lightRef.current.intensity = 6.8 - 3.2 * level
      lightRef.current.distance = 7.2 - 1.2 * level
      lightRef.current.angle = 0.82 - 0.04 * level
    }
  })

  return (
    <group>
      <mesh position={[0, height + 0.04, 0.08]}>
        <boxGeometry args={[0.08, 0.08, 0.24]} />
        <meshStandardMaterial color="#282a2d" metalness={0.5} roughness={0.42} />
      </mesh>
      <mesh position={[0, height, 0.24]}>
        <boxGeometry args={[1.4, 0.055, 0.12]} />
        <meshStandardMaterial color="#303236" metalness={0.48} roughness={0.4} />
      </mesh>
      <mesh position={[0, height - 0.035, 0.24]}>
        <boxGeometry args={[1.26, 0.018, 0.08]} />
        <meshStandardMaterial
          color="#fff0d2"
          emissive="#fff0d2"
          emissiveIntensity={0.95}
          ref={materialRef}
        />
      </mesh>
      <object3D ref={targetRef} position={[0, -0.1, 0.05]} />
      {enabled && (
        <spotLight
          ref={lightRef}
          position={[0, height, 0.42]}
          color="#fff0d2"
          intensity={3.6}
          distance={6}
          angle={0.78}
          penumbra={0.96}
          decay={2}
        />
      )}
    </group>
  )
}

function GalleryLightSwitch({ switchRef, galleryLightTargetRef, onClick }) {
  const leverRef = useRef(null)
  const indicatorMaterialRef = useRef(null)
  const levelRef = useRef(1)
  const onColor = useRef(new THREE.Color('#f5c66b'))
  const offColor = useRef(new THREE.Color('#77736b'))
  const onEmissive = useRef(new THREE.Color('#f5b94e'))
  const offEmissive = useRef(new THREE.Color('#000000'))

  useFrame((_, delta) => {
    if (Math.abs(galleryLightTargetRef.current - levelRef.current) < 0.001) return
    levelRef.current = THREE.MathUtils.damp(levelRef.current, galleryLightTargetRef.current, 8, delta)
    const level = levelRef.current
    if (leverRef.current) {
      leverRef.current.position.y = -0.065 + 0.13 * level
      leverRef.current.rotation.z = 0.28 - 0.56 * level
    }
    if (indicatorMaterialRef.current) {
      indicatorMaterialRef.current.color.copy(offColor.current).lerp(onColor.current, level)
      indicatorMaterialRef.current.emissive.copy(offEmissive.current).lerp(onEmissive.current, level)
      indicatorMaterialRef.current.emissiveIntensity = 0.45 * level
    }
  })

  return (
    <group
      ref={switchRef}
      name="gallery-area-light-switch"
      position={[13.6, 1.65, 8.2]}
      rotation={[0, -Math.PI / 2, 0]}
      onClick={onClick}
    >
      <mesh position={[0, 0, 0.03]} castShadow>
        <boxGeometry args={[0.34, 0.48, 0.08]} />
        <meshStandardMaterial color="#e6e0d5" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0, 0.085]} castShadow>
        <boxGeometry args={[0.12, 0.26, 0.045]} />
        <meshStandardMaterial color="#393a39" roughness={0.46} metalness={0.12} />
      </mesh>
      <mesh
        ref={leverRef}
        position={[0, 0.065, 0.13]}
        rotation={[0, 0, -0.28]}
        castShadow
      >
        <boxGeometry args={[0.075, 0.16, 0.055]} />
        <meshStandardMaterial color="#f3eee4" roughness={0.42} />
      </mesh>
      <mesh position={[0, -0.17, 0.079]}>
        <sphereGeometry args={[0.026, 12, 12]} />
        <meshStandardMaterial
          ref={indicatorMaterialRef}
          color="#f5c66b"
          emissive="#f5b94e"
          emissiveIntensity={0.45}
        />
      </mesh>
    </group>
  )
}

function ArtworkSurface({ texture, galleryLightTargetRef, lowPower = false, preserveAspectRatio = false }) {
  const materialRef = useRef(null)
  const levelRef = useRef(1)
  const sourceWidth = texture?.image?.width || ARTWORK_IMAGE_WIDTH
  const sourceHeight = texture?.image?.height || ARTWORK_IMAGE_HEIGHT
  const sourceAspect = sourceWidth / sourceHeight
  const displayAspect = ARTWORK_IMAGE_WIDTH / ARTWORK_IMAGE_HEIGHT
  const imageWidth = preserveAspectRatio && sourceAspect < displayAspect
    ? ARTWORK_IMAGE_HEIGHT * sourceAspect
    : ARTWORK_IMAGE_WIDTH
  const imageHeight = preserveAspectRatio ? imageWidth / sourceAspect : ARTWORK_IMAGE_HEIGHT

  useFrame((_, delta) => {
    if (Math.abs(galleryLightTargetRef.current - levelRef.current) < 0.001) return
    levelRef.current = THREE.MathUtils.damp(levelRef.current, galleryLightTargetRef.current, 4, delta)
    if (materialRef.current) materialRef.current.emissiveIntensity = 0.52 - 0.28 * levelRef.current
  })

  if (!texture) return null

  return (
    <mesh position={[0, 0.035, 0.012]}>
      <planeGeometry args={[imageWidth, imageHeight]} />
      {lowPower
        ? <meshBasicMaterial map={texture} toneMapped={false} />
        : <meshStandardMaterial
            ref={materialRef}
            map={texture}
            emissiveMap={texture}
            emissive="#fff8e9"
            emissiveIntensity={0.24}
            roughness={0.72}
            metalness={0}
          />}
    </mesh>
  )
}

function VideoPosterSurface({ mediaUrl, galleryLightTargetRef, lowPower = false, mobilePreviewPlayback = false }) {
  const [texture, setTexture] = useState(null)

  useEffect(() => {
    const video = document.createElement('video')
    video.crossOrigin = 'anonymous'
    video.muted = true
    video.playsInline = true
    video.autoplay = lowPower && mobilePreviewPlayback
    video.preload = video.autoplay ? 'auto' : 'metadata'
    video.src = mediaUrl

    let disposed = false
    let captured = false
    let posterTexture = null

    const captureFrame = () => {
      if (captured || video.seeking || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !video.videoWidth || !video.videoHeight) return
      captured = true
      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const context = canvas.getContext('2d')
      if (!context) return
      context.drawImage(video, 0, 0, canvas.width, canvas.height)
      posterTexture = new THREE.CanvasTexture(canvas)
      posterTexture.colorSpace = THREE.SRGBColorSpace
      posterTexture.needsUpdate = true
      if (disposed) posterTexture.dispose()
      else setTexture(posterTexture)
      video.pause()
    }

    const seekToPoster = () => {
      try {
        if (Number.isFinite(video.duration) && video.duration > 0) video.currentTime = Math.min(1, video.duration / 4)
      } catch {
        captureFrame()
      }
      // Muted inline playback prompts Safari on iOS to decode this specific
      // preview; it is paused as soon as the frame has been copied.
      if (video.autoplay) video.play().catch(() => {})
    }

    video.addEventListener('loadeddata', captureFrame)
    video.addEventListener('canplay', captureFrame)
    video.addEventListener('seeked', captureFrame)
    video.addEventListener('loadedmetadata', seekToPoster)
    video.load()

    return () => {
      disposed = true
      video.pause()
      video.removeEventListener('loadeddata', captureFrame)
      video.removeEventListener('canplay', captureFrame)
      video.removeEventListener('seeked', captureFrame)
      video.removeEventListener('loadedmetadata', seekToPoster)
      video.removeAttribute('src')
      video.load()
      posterTexture?.dispose()
    }
  }, [lowPower, mediaUrl, mobilePreviewPlayback])

  return <ArtworkSurface texture={texture} galleryLightTargetRef={galleryLightTargetRef} lowPower={lowPower} />
}

function StudioLogoFrame({ texture, galleryLightTargetRef, lowPower = false }) {
  const frameWidth = 3.7
  const frameHeight = 4.9
  const logoAreaWidth = 3.36
  const logoAreaHeight = 4.48
  const imageWidth = texture?.image?.width || logoAreaWidth
  const imageHeight = texture?.image?.height || logoAreaHeight
  const imageAspect = imageWidth / imageHeight
  const areaAspect = logoAreaWidth / logoAreaHeight
  const logoWidth = imageAspect > areaAspect ? logoAreaWidth : logoAreaHeight * imageAspect
  const logoHeight = logoWidth / imageAspect

  return (
    <group name="studio-logo-frame" position={[-4, 2.8, 0.52]}>
      <PictureLight galleryLightTargetRef={galleryLightTargetRef} enabled={!lowPower} height={frameHeight / 2 - 0.02} />
      <mesh position={[0, 0, -0.12]} castShadow>
        <boxGeometry args={[frameWidth, frameHeight, 0.16]} />
        {lowPower
          ? <meshBasicMaterial color="#242528" />
          : <meshStandardMaterial color="#242528" roughness={0.5} metalness={0.14} />}
      </mesh>
      <mesh position={[0, 0, -0.025]}>
        <planeGeometry args={[frameWidth - 0.26, frameHeight - 0.26]} />
        {lowPower
          ? <meshBasicMaterial color="#eee9df" />
          : <meshStandardMaterial color="#eee9df" roughness={0.8} />}
      </mesh>
      <mesh position={[0, 0, 0.018]}>
        <planeGeometry args={[logoWidth, logoHeight]} />
        {lowPower
          ? <meshBasicMaterial map={texture} toneMapped={false} />
          : <meshStandardMaterial
              map={texture}
              emissiveMap={texture}
              emissive="#fff8e9"
              emissiveIntensity={0.24}
              roughness={0.72}
              metalness={0}
            />}
      </mesh>
    </group>
  )
}

// Eye height for the actual stair meshes. The player position stores eye
// height, while the visible avatar is placed 1.8 units below it.
function getStairEyeHeight(worldZ) {
  if (worldZ < STAIR_LAYOUT.minZ + STAIR_LAYOUT.approachLength) return 1.8
  // Each tread rises by 0.5m and ends exactly at the upper-floor elevation.
  // The top landing starts after the final 0.7m tread run.
  if (worldZ < STAIR_LAYOUT.minZ + STAIR_LAYOUT.approachLength + STAIR_LAYOUT.treadRun * STAIR_LAYOUT.steps) {
    const stepIndex = THREE.MathUtils.clamp(
      Math.floor((worldZ - (STAIR_LAYOUT.minZ + STAIR_LAYOUT.approachLength)) / STAIR_LAYOUT.treadRun),
      0,
      STAIR_LAYOUT.steps - 1
    )
    return 1.8 + (stepIndex + 1) * STAIR_LAYOUT.rise
  }
  return GALLERY_DIMENSIONS.floorHeight + 1.8
}

function isEditableTarget(target) {
  return typeof HTMLElement !== 'undefined' && target instanceof HTMLElement && (
    target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
  )
}

function keepCameraUpright(camera) {
  camera.up.set(0, 1, 0)
  camera.rotation.order = 'YXZ'

  // Preserve the viewing direction while discarding any accumulated roll.
  // This keeps both the avatar and the frame-mounted HTML upright when the
  // visitor switches between first- and third-person views.
  const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize()
  const yaw = Math.atan2(-forward.x, -forward.z)
  const pitch = Math.asin(THREE.MathUtils.clamp(forward.y, -1, 1))
  camera.rotation.set(
    THREE.MathUtils.clamp(pitch, -Math.PI / 2 + 0.05, Math.PI / 2 - 0.05),
    yaw,
    0,
    'YXZ'
  )
  camera.updateMatrixWorld()
}

function keepViewInsideGallery(origin, direction, desiredDistance, scratch) {
  const ray = scratch.ray.set(origin, direction)
  let safeDistance = desiredDistance

  for (const wall of GALLERY_COLLIDERS) {
    if (origin.y < wall.minY || origin.y > wall.maxY) continue
    scratch.wallBounds.min.set(wall.minX, wall.minY, wall.minZ)
    scratch.wallBounds.max.set(wall.maxX, wall.maxY, wall.maxZ)
    const hit = ray.intersectBox(scratch.wallBounds, scratch.wallHit)
    if (!hit) continue

    const hitDistance = origin.distanceTo(hit)
    // Ignore the mounting wall immediately behind the frame, but keep the
    // camera on the room side of any wall further along the viewing ray.
    if (hitDistance > 0.55 && hitDistance < safeDistance) {
      safeDistance = Math.max(1.8, hitDistance - 0.42)
    }
  }

  return safeDistance
}

function configureArtworkTexture(texture, { maxAnisotropy = 1, mobile = false } = {}) {
  if (mobile) {
    const image = texture.image
    const width = image?.naturalWidth || image?.videoWidth || image?.width
    const height = image?.naturalHeight || image?.videoHeight || image?.height
    const longestSide = Math.max(width || 0, height || 0)

    if (longestSide > MOBILE_ARTWORK_TEXTURE_MAX_DIMENSION) {
      const scale = MOBILE_ARTWORK_TEXTURE_MAX_DIMENSION / longestSide
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(width * scale))
      canvas.height = Math.max(1, Math.round(height * scale))
      const context = canvas.getContext('2d')
      if (context) {
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        texture.image = canvas
      }
    }
  }

  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = mobile ? 1 : maxAnisotropy
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = mobile ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter
  texture.generateMipmaps = !mobile
  texture.needsUpdate = true
}

function DesktopArtworkTextureLoader({ renderScene }) {
  const textures = useLoader(THREE.TextureLoader, ALL_GALLERY_TEXTURE_SOURCES)
  const { gl } = useThree()
  const textureIndexBySource = new Map(ALL_GALLERY_TEXTURE_SOURCES.map((source, index) => [source, index]))
  const texturesBySource = new Map(ARTWORK_TEXTURE_SOURCES.map((source) => [
    source,
    textures[textureIndexBySource.get(source)],
  ]))
  const studioLogoTexture = textures[textureIndexBySource.get(STUDIO_LOGO_TEXTURE_SOURCE)]

  useLayoutEffect(() => {
    const maxAnisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
    textures.forEach((texture) => configureArtworkTexture(texture, { maxAnisotropy }))
  }, [gl, textures])

  return renderScene(texturesBySource, studioLogoTexture)
}

function MobileArtworkTextureLoader({ renderScene }) {
  const { camera, gl } = useThree()
  const [texturesBySource, setTexturesBySource] = useState(() => new Map())
  const texturesRef = useRef(new Map())
  const loadingRef = useRef(new Set())
  const failedUntilRef = useRef(new Map())
  const activeLoadsRef = useRef(0)
  const lastScanRef = useRef(0)
  const mountedRef = useRef(true)
  const previousPublishedTexturesRef = useRef(new Map())

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      texturesRef.current.forEach(({ texture }) => texture.dispose())
      texturesRef.current.clear()
    }
  }, [])

  useEffect(() => {
    previousPublishedTexturesRef.current.forEach((texture, source) => {
      if (texturesBySource.get(source) !== texture) texture.dispose()
    })
    previousPublishedTexturesRef.current = texturesBySource
  }, [texturesBySource])

  useFrame((_, delta) => {
    lastScanRef.current += delta
    if (lastScanRef.current < MOBILE_ARTWORK_TEXTURE_SCAN_SECONDS) return
    lastScanRef.current = 0

    const cameraPosition = camera.position
    const nearestFrames = galleryFrames
      .filter((frame) => frame.image)
      .map((frame) => {
        const dx = frame.position[0] - cameraPosition.x
        const dy = frame.position[1] - cameraPosition.y
        const dz = frame.position[2] - cameraPosition.z
        return { source: frame.image, distanceSquared: dx * dx + dy * dy + dz * dz }
      })
      .sort((left, right) => left.distanceSquared - right.distanceSquared)
      .slice(0, MOBILE_ARTWORK_TEXTURE_TARGET)

    const desiredSources = new Set([
      STUDIO_LOGO_TEXTURE_SOURCE,
      ...nearestFrames.map(({ source }) => source),
    ])
    const now = Date.now()
    texturesRef.current.forEach((entry, source) => {
      if (desiredSources.has(source)) entry.lastUsed = now
    })

    while (texturesRef.current.size >= MOBILE_ARTWORK_TEXTURE_CACHE_LIMIT) {
      let oldestSource = null
      let oldestUse = Infinity
      texturesRef.current.forEach((entry, source) => {
        if (!desiredSources.has(source) && entry.lastUsed < oldestUse) {
          oldestSource = source
          oldestUse = entry.lastUsed
        }
      })
      if (!oldestSource) break
      texturesRef.current.delete(oldestSource)
      const nextTextures = new Map(Array.from(texturesRef.current, ([source, entry]) => [source, entry.texture]))
      setTexturesBySource(nextTextures)
    }

    const pendingSources = [...desiredSources]
      .filter((source) => (
        !texturesRef.current.has(source) &&
        !loadingRef.current.has(source) &&
        (failedUntilRef.current.get(source) || 0) <= now
      ))
    const availableLoads = Math.max(0, 2 - activeLoadsRef.current)

    pendingSources.slice(0, availableLoads).forEach((source) => {
      loadingRef.current.add(source)
      activeLoadsRef.current += 1

      const loader = new THREE.TextureLoader()
      loader.setCrossOrigin('anonymous')
      loader.loadAsync(source)
        .then((texture) => {
          if (!mountedRef.current) {
            texture.dispose()
            return
          }

          configureArtworkTexture(texture, {
            maxAnisotropy: Math.min(4, gl.capabilities.getMaxAnisotropy()),
            mobile: true,
          })
          texturesRef.current.set(source, { texture, lastUsed: Date.now() })
          const nextTextures = new Map(Array.from(texturesRef.current, ([key, entry]) => [key, entry.texture]))
          setTexturesBySource(nextTextures)
        })
        .catch(() => {
          // One unavailable artwork should leave its frame blank rather than
          // prevent the entire gallery from opening on a mobile connection.
          failedUntilRef.current.set(source, Date.now() + 15_000)
        })
        .finally(() => {
          loadingRef.current.delete(source)
          activeLoadsRef.current = Math.max(0, activeLoadsRef.current - 1)
        })
    })
  })

  return renderScene(texturesBySource, texturesBySource.get(STUDIO_LOGO_TEXTURE_SOURCE))
}

function GalleryRoom(props) {
  const renderScene = (artworkTexturesBySource, studioLogoTexture) => (
    <GalleryRoomScene
      {...props}
      artworkTexturesBySource={artworkTexturesBySource}
      studioLogoTexture={studioLogoTexture}
    />
  )

  return props.lowPower
    ? <MobileArtworkTextureLoader renderScene={renderScene} />
    : <DesktopArtworkTextureLoader renderScene={renderScene} />
}

function GalleryRoomScene({
  onPositionChange,
  inputRef,
  touchEnabled = false,
  lowPower = false,
  artworkTexturesBySource,
  studioLogoTexture,
  thirdPerson = false,
  controlsPaused = false,
  galleryLightTargetRef,
  activeArtworkId = null,
  onToggleGalleryLights,
  onLightSwitchCandidate,
  onArtworkCandidate,
  onReady,
}) {
  const { camera, gl } = useThree()
  const marbleTexture = useLoader(THREE.TextureLoader, '/images/marble-floor.svg')
  const marbleHeightTexture = useLoader(THREE.TextureLoader, '/images/marble-floor-height.svg')

  useLayoutEffect(() => {
    for (const [texture, colorSpace] of [
      [marbleTexture, THREE.SRGBColorSpace],
      [marbleHeightTexture, THREE.NoColorSpace],
    ]) {
      texture.colorSpace = colorSpace
      texture.wrapS = THREE.ClampToEdgeWrapping
      texture.wrapT = THREE.ClampToEdgeWrapping
      texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
      texture.magFilter = THREE.LinearFilter
      texture.minFilter = THREE.LinearMipmapLinearFilter
      texture.generateMipmaps = true
      texture.needsUpdate = true
    }
  }, [marbleHeightTexture, marbleTexture])

  useEffect(() => {
    onReady?.()
  }, [onReady])
  const moveForward = useRef(false)
  const moveBackward = useRef(false)
  const moveLeft = useRef(false)
  const moveRight = useRef(false)
  const lastPosition = useRef([0, 0, 0])
  const playerPositionRef = useRef(null)
  const thirdPersonRef = useRef(thirdPerson)
  const lastCharacterState = useRef({ isMoving: false, isJumping: false, rotationY: 0 })
  const characterRotation = useRef(0)
  const isJumping = useRef(false)
  const jumpVelocity = useRef(0)
  const artworkRefs = useRef(new Map())
  const activeArtworkIdRef = useRef(activeArtworkId)
  const dismissedArtworkIdRef = useRef(null)
  activeArtworkIdRef.current = dismissedArtworkIdRef.current === activeArtworkId
    ? null
    : activeArtworkId
  const lightSwitchRef = useRef(null)
  const nearbyArtworkRef = useRef(null)
  const artworkScanElapsed = useRef(1)
  const nearbyLightSwitchRef = useRef(false)
  const lightSwitchWorldPosition = useRef(new THREE.Vector3())
  const controlsPausedRef = useRef(controlsPaused)
  const interactionRaycaster = useRef(new THREE.Raycaster())
  const movementVectors = useRef({
    forward: new THREE.Vector3(),
    right: new THREE.Vector3(),
    up: new THREE.Vector3(0, 1, 0),
    direction: new THREE.Vector3(),
  })
  const interactionVectors = useRef({
    interactionOrigin: new THREE.Vector3(),
    artworkPosition: new THREE.Vector3(),
    toArtwork: new THREE.Vector3(),
    artworkNormal: new THREE.Vector3(),
    toCamera: new THREE.Vector3(),
    cameraForward: new THREE.Vector3(),
    artworkQuaternion: new THREE.Quaternion(),
  })
  const artworkViewVectors = useRef({
    framePosition: new THREE.Vector3(),
    frameSize: new THREE.Vector3(),
    frameNormal: new THREE.Vector3(),
    frameRight: new THREE.Vector3(),
    frameQuaternion: new THREE.Quaternion(),
    cameraForward: new THREE.Vector3(),
    cameraSide: new THREE.Vector3(),
    desiredCameraPosition: new THREE.Vector3(),
    frameBounds: new THREE.Box3(),
    wallBounds: new THREE.Box3(),
    wallHit: new THREE.Vector3(),
    ray: new THREE.Ray(),
    currentCameraQuaternion: new THREE.Quaternion(),
    targetCameraQuaternion: new THREE.Quaternion(),
    preFocusCameraQuaternion: new THREE.Quaternion(),
    cachedArtworkId: null,
    cachedAspect: 0,
    cachedThirdPerson: null,
    fitDistance: 0,
    frameWidth: 0,
  })
  const framingArtworkRef = useRef(false)
  const artworkFocusActiveRef = useRef(false)

  useEffect(() => {
    controlsPausedRef.current = controlsPaused
  }, [controlsPaused])

  useEffect(() => {
    thirdPersonRef.current = thirdPerson
    keepCameraUpright(camera)
    if (!thirdPerson && playerPositionRef.current) {
      camera.position.set(
        playerPositionRef.current.x,
        playerPositionRef.current.y + CAMERA_EYE_HEIGHT_OFFSET,
        playerPositionRef.current.z
      )
    }
  }, [camera, thirdPerson])

  const isArtworkInteractable = (artwork) => {
    const artworkGroup = artworkRefs.current.get(artwork.id)
    if (!artworkGroup) return false

    const {
      interactionOrigin,
      artworkPosition,
      toArtwork,
      artworkNormal,
      toCamera,
      artworkQuaternion,
    } = interactionVectors.current

    if (playerPositionRef.current) {
      interactionOrigin.copy(playerPositionRef.current)
    } else {
      interactionOrigin.copy(camera.position)
    }

    artworkGroup.getWorldPosition(artworkPosition)
    toArtwork.subVectors(artworkPosition, interactionOrigin)
    const distance = toArtwork.length()
    if (distance > ARTWORK_INTERACTION_DISTANCE || distance < 0.01) return false

    artworkNormal.set(0, 0, 1).applyQuaternion(artworkGroup.getWorldQuaternion(artworkQuaternion)).normalize()
    toCamera.subVectors(interactionOrigin, artworkPosition).normalize()
    // Accept visitors anywhere in front of the display. The camera will turn
    // toward the piece, so they do not need to arrive already looking at it.
    if (artworkNormal.dot(toCamera) < ARTWORK_FRONT_DOT) return false

    // Do not require a direct camera or raycast line-of-sight here. An angled
    // approach can be visually corrected by the framing camera; the front-side
    // and proximity checks above keep the selection on the intended wall.
    return true
  }

  const findNearestArtwork = () => {
    // Proximity must follow the visitor, not the camera. During automatic
    // framing the camera moves independently; using it here would make the
    // target flicker in and out of range and cause a repeated camera bump.
    const interactionOrigin = playerPositionRef.current ?? camera.position
    const dismissedArtworkId = dismissedArtworkIdRef.current
    if (dismissedArtworkId) {
      const dismissedArtwork = artworkRefs.current.get(dismissedArtworkId)
      if (!dismissedArtwork) {
        dismissedArtworkIdRef.current = null
      } else {
        dismissedArtwork.getWorldPosition(interactionVectors.current.artworkPosition)
        if (interactionOrigin.distanceTo(interactionVectors.current.artworkPosition) > ARTWORK_INTERACTION_DISTANCE + 0.8) {
          dismissedArtworkIdRef.current = null
        }
      }
    }
    const suppressedArtworkId = dismissedArtworkIdRef.current
    if (activeArtworkId && activeArtworkId !== suppressedArtworkId) {
      const currentArtwork = galleryFrames.find((artwork) => artwork.id === activeArtworkId)
      if (currentArtwork && isArtworkInteractable(currentArtwork)) return currentArtwork
    }
    const candidates = galleryFrames
      .filter((artwork) => artwork.id !== suppressedArtworkId && isArtworkInteractable(artwork))
      .sort((first, second) => {
        const firstGroup = artworkRefs.current.get(first.id)
        const secondGroup = artworkRefs.current.get(second.id)
        const firstDistance = firstGroup?.position.distanceTo(interactionOrigin) ?? Infinity
        const secondDistance = secondGroup?.position.distanceTo(interactionOrigin) ?? Infinity
        return firstDistance - secondDistance
      })
    return candidates[0] ?? null
  }

  const isLightSwitchFromTap = (clientX, clientY) => {
    const bounds = gl.domElement.getBoundingClientRect()
    if (!bounds.width || !bounds.height || !lightSwitchRef.current) return false

    const pointer = new THREE.Vector2(
      ((clientX - bounds.left) / bounds.width) * 2 - 1,
      -((clientY - bounds.top) / bounds.height) * 2 + 1
    )
    const raycaster = interactionRaycaster.current
    raycaster.setFromCamera(pointer, camera)
    raycaster.far = Infinity
    return raycaster.intersectObject(lightSwitchRef.current, true).length > 0
  }

  const handleLightSwitchClick = (event) => {
    event.stopPropagation()
    if (!controlsPausedRef.current && nearbyLightSwitchRef.current) {
      onToggleGalleryLights?.()
    }
  }

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (controlsPausedRef.current) return
      if (isEditableTarget(event.target)) return
      const isFrameScrollTarget = typeof HTMLElement !== 'undefined' &&
        event.target instanceof HTMLElement &&
        event.target.closest('[data-frame-collection-scroll="true"]')
      if (isFrameScrollTarget && !ARTWORK_EXIT_MOVEMENT_KEYS.has(event.code)) return

      if (ARTWORK_EXIT_MOVEMENT_KEYS.has(event.code) && !event.repeat) {
        const focusedArtworkId = activeArtworkIdRef.current
        const leavingArtworkView = Boolean(
          focusedArtworkId || framingArtworkRef.current || artworkFocusActiveRef.current
        )

        if (focusedArtworkId) {
          dismissedArtworkIdRef.current = focusedArtworkId
          activeArtworkIdRef.current = null
          nearbyArtworkRef.current = null
          onArtworkCandidate?.(null)
        }

        if (leavingArtworkView) {
          // Stop the camera from steering the visitor while its position eases
          // back behind the character. Keep the current heading under user control.
          artworkFocusActiveRef.current = false
          artworkViewVectors.current.cachedArtworkId = null
        }
      }

      if (event.code === 'KeyR') {
        if (event.repeat) return
        if (nearbyLightSwitchRef.current) {
          event.preventDefault()
          onToggleGalleryLights?.()
        }
        return
      }

      switch (event.code) {
        case 'KeyW':
        case 'ArrowUp': moveForward.current = true; event.preventDefault(); break
        case 'KeyS':
        case 'ArrowDown': moveBackward.current = true; event.preventDefault(); break
        case 'KeyA':
        case 'ArrowLeft': moveLeft.current = true; event.preventDefault(); break
        case 'KeyD':
        case 'ArrowRight': moveRight.current = true; event.preventDefault(); break
        case 'Space': 
          event.preventDefault()
          if (!isJumping.current) {
            isJumping.current = true
            jumpVelocity.current = 8
          }
          break
      }
    }

    const handleKeyUp = (event) => {
      switch (event.code) {
        case 'KeyW':
        case 'ArrowUp': moveForward.current = false; break
        case 'KeyS':
        case 'ArrowDown': moveBackward.current = false; break
        case 'KeyA':
        case 'ArrowLeft': moveLeft.current = false; break
        case 'KeyD':
        case 'ArrowRight': moveRight.current = false; break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('keyup', handleKeyUp)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('keyup', handleKeyUp)
    }
  }, [gl, onArtworkCandidate, onToggleGalleryLights, touchEnabled])

  useFrame((state, delta) => {
    // Keep the walk/run pace comfortable and give collision resolution a
    // smaller per-frame step, especially when the visitor is near a wall.
    const speed = 4.0
    if (!playerPositionRef.current) {
      playerPositionRef.current = camera.position.clone()
    }
    const playerPosition = playerPositionRef.current

    if (controlsPausedRef.current) {
      moveForward.current = false
      moveBackward.current = false
      moveLeft.current = false
      moveRight.current = false
      isJumping.current = false
      jumpVelocity.current = 0
      if (inputRef?.current) {
        inputRef.current.moveX = 0
        inputRef.current.moveY = 0
        inputRef.current.lookDeltaX = 0
        inputRef.current.lookDeltaY = 0
        inputRef.current.jumpRequested = false
      }
      return
    }

    if (inputRef?.current?.cameraInput) {
      inputRef.current.cameraInput = false
      if (!activeArtworkIdRef.current && framingArtworkRef.current) {
        artworkFocusActiveRef.current = false
      }
    }

    if (inputRef?.current?.tapRequested) {
      const { tapX, tapY } = inputRef.current
      inputRef.current.tapRequested = false
      if (nearbyLightSwitchRef.current && isLightSwitchFromTap(tapX, tapY)) {
        onToggleGalleryLights?.()
      }
    }

    artworkScanElapsed.current += delta
    if (artworkScanElapsed.current >= 0.12) {
      artworkScanElapsed.current = 0
      const nearbyArtwork = findNearestArtwork()
      const nearbyArtworkId = nearbyArtwork?.id ?? null
      if (nearbyArtworkRef.current !== nearbyArtworkId) {
        nearbyArtworkRef.current = nearbyArtworkId
        onArtworkCandidate?.(nearbyArtworkId)
      }
    }

    const interactionOrigin = thirdPersonRef.current ? playerPosition : camera.position
    const switchDistance = lightSwitchRef.current
      ? lightSwitchRef.current.getWorldPosition(lightSwitchWorldPosition.current).distanceTo(interactionOrigin)
      : Infinity
    const isNearLightSwitch = switchDistance <= 2.3
    if (nearbyLightSwitchRef.current !== isNearLightSwitch) {
      nearbyLightSwitchRef.current = isNearLightSwitch
      onLightSwitchCandidate?.(isNearLightSwitch)
    }

    // Touch dragging and desktop pointer lock share one upright yaw/pitch
    // camera. Never carry roll between first- and third-person modes.
    camera.rotation.order = 'YXZ'
    camera.rotation.x = THREE.MathUtils.clamp(
      camera.rotation.x,
      -Math.PI / 2 + 0.05,
      Math.PI / 2 - 0.05
    )
    camera.rotation.z = 0

    if (touchEnabled && inputRef?.current) {
      const { lookDeltaX = 0, lookDeltaY = 0 } = inputRef.current
      if (lookDeltaX || lookDeltaY) {
        if (!activeArtworkIdRef.current && framingArtworkRef.current) {
          artworkFocusActiveRef.current = false
        }
        camera.rotation.y -= lookDeltaX * 0.003
        camera.rotation.x -= lookDeltaY * 0.003
        camera.rotation.x = THREE.MathUtils.clamp(
          camera.rotation.x,
          -Math.PI / 2 + 0.05,
          Math.PI / 2 - 0.05
        )
        inputRef.current.lookDeltaX = 0
        inputRef.current.lookDeltaY = 0
      }

      if (inputRef.current.jumpRequested) {
        if (!isJumping.current) {
          isJumping.current = true
          jumpVelocity.current = 8
        }
        inputRef.current.jumpRequested = false
      }
    }

    // Get camera's forward and right vectors
    const { forward, right, up, direction: moveDir } = movementVectors.current
    camera.getWorldDirection(forward)
    forward.y = 0
    forward.normalize()
    right.crossVectors(forward, up)
    
    // Calculate movement direction based on camera orientation
    moveDir.set(0, 0, 0)
    
    if (moveForward.current) moveDir.add(forward)
    if (moveBackward.current) moveDir.sub(forward)
    if (moveLeft.current) moveDir.sub(right)
    if (moveRight.current) moveDir.add(right)

    if (touchEnabled && inputRef?.current) {
      const { moveX = 0, moveY = 0 } = inputRef.current
      moveDir.addScaledVector(right, moveX)
      // A joystick pushed upward has a negative Y value, so invert it for
      // the camera's forward direction.
      moveDir.addScaledVector(forward, -moveY)
    }
    
    const isMoving = moveDir.lengthSq() > 0.0001
    if (!activeArtworkIdRef.current && framingArtworkRef.current && isMoving) {
      artworkFocusActiveRef.current = false
    }
    if (isMoving) {
      moveDir.normalize()
      characterRotation.current = Math.atan2(moveDir.x, moveDir.z)
    }
    
    // Apply movement with collision detection
    const moveAmount = moveDir.multiplyScalar(speed * delta)
    const newX = playerPosition.x + moveAmount.x
    const newZ = playerPosition.z + moveAmount.z
    const isInStairwell = newX > STAIR_LAYOUT.minX && newX < STAIR_LAYOUT.maxX &&
      newZ > STAIR_LAYOUT.minZ && newZ < STAIR_LAYOUT.maxZ
    
    // Wall collision is resolved once below from the same AABBs used by the
    // visible scene. Keeping one resolver avoids stale doorway checks creating
    // invisible barriers in the middle of the passage.
    
    // Handle stairs and second floor height
    // Follow the same expanded landing and stair footprint used by the scene.
    if (isInStairwell) {
      const stairGroundY = getStairEyeHeight(newZ)
      
      // Apply jump physics on stairs
      if (isJumping.current) {
        jumpVelocity.current -= 20 * delta // Gravity
        playerPosition.y += jumpVelocity.current * delta
        
        // Check if landed on stairs
        if (playerPosition.y <= stairGroundY) {
          playerPosition.y = stairGroundY
          isJumping.current = false
          jumpVelocity.current = 0
        }
      } else {
        // Settle quickly onto each tread instead of snapping by a full step;
        // this removes the visible bounce while keeping the avatar supported.
        playerPosition.y = THREE.MathUtils.damp(
          playerPosition.y,
          stairGroundY,
          WALKABLE_HEIGHT_SMOOTHING,
          delta
        )
      }
    }
    
    // The former z=3..13 auxiliary hallway was duplicate geometry and blocked
    // the real route, so it has no collision volume anymore.
    // Second floor (full structure at y=4, check if player is high enough and NOT on staircase)
    // Also prevent walking through floor opening above staircase
    if (playerPosition.y > GALLERY_DIMENSIONS.floorHeight && !isInStairwell) {
      // Apply jump physics on second floor
      if (isJumping.current) {
        jumpVelocity.current -= 20 * delta // Gravity
        playerPosition.y += jumpVelocity.current * delta
        
        // Check if landed on second floor
        if (playerPosition.y <= GALLERY_DIMENSIONS.floorHeight + 1.8) {
          playerPosition.y = GALLERY_DIMENSIONS.floorHeight + 1.8
          isJumping.current = false
          jumpVelocity.current = 0
        }
      } else {
        playerPosition.y = THREE.MathUtils.damp(
          playerPosition.y,
          GALLERY_DIMENSIONS.floorHeight + 1.8,
          WALKABLE_HEIGHT_SMOOTHING,
          delta
        )
      }
      
      // Prevent walking through floor opening above staircase on second floor
      if (isInStairwell) {
        moveAmount.z = 0
        moveAmount.x = 0
      }
      
    }
    // Ground floor (not on staircase and not on second floor)
    if (playerPosition.y <= GALLERY_DIMENSIONS.floorHeight && !isInStairwell) {
      // Apply jump physics
      if (isJumping.current) {
        jumpVelocity.current -= 20 * delta // Gravity
        playerPosition.y += jumpVelocity.current * delta
        
        // Check if landed
        if (playerPosition.y <= 1.8) {
          playerPosition.y = 1.8
          isJumping.current = false
          jumpVelocity.current = 0
        }
      } else {
        playerPosition.y = THREE.MathUtils.damp(
          playerPosition.y,
          1.8,
          WALKABLE_HEIGHT_SMOOTHING,
          delta
        )
      }
    }
    
    // Resolve the final movement against the same wall footprints used by the
    // scene. Substeps prevent tunnelling through a wall at high frame times,
    // while testing each axis separately keeps doorway corners navigable.
    let resolvedX = playerPosition.x
    let resolvedZ = playerPosition.z

    if (Math.abs(moveAmount.x) > 1e-5 || Math.abs(moveAmount.z) > 1e-5) {
      const substeps = Math.max(1, Math.ceil(Math.max(Math.abs(moveAmount.x), Math.abs(moveAmount.z)) / (PLAYER_RADIUS * 0.5)))
      const stepX = moveAmount.x / substeps
      const stepZ = moveAmount.z / substeps

      for (let step = 0; step < substeps; step += 1) {
        const candidateX = resolvedX + stepX
        if (!collidesWithGallery(candidateX, resolvedZ, playerPosition.y, resolvedX, resolvedZ)) resolvedX = candidateX

        const candidateZ = resolvedZ + stepZ
        if (!collidesWithGallery(resolvedX, candidateZ, playerPosition.y, resolvedX, resolvedZ)) resolvedZ = candidateZ
      }
    }

    playerPosition.x = resolvedX
    playerPosition.z = resolvedZ

    const dismissedActiveArtwork = activeArtworkId === dismissedArtworkIdRef.current
    const activeArtwork = activeArtworkId && !dismissedActiveArtwork
      ? artworkRefs.current.get(activeArtworkId)
      : null
    if (activeArtwork) {
      const view = artworkViewVectors.current
      const aspect = Math.max(camera.aspect || gl.domElement.clientWidth / Math.max(gl.domElement.clientHeight, 1), 0.1)
      const frameChanged = view.cachedArtworkId !== activeArtworkId ||
        Math.abs(view.cachedAspect - aspect) > 0.01 ||
        view.cachedThirdPerson !== thirdPersonRef.current
      if (frameChanged) {
        view.frameBounds.setFromObject(activeArtwork)
        view.frameBounds.getCenter(view.framePosition)
        view.frameBounds.getSize(view.frameSize)
        activeArtwork.getWorldQuaternion(view.frameQuaternion)
        view.frameNormal.set(0, 0, 1).applyQuaternion(view.frameQuaternion).normalize()
        view.frameRight.set(1, 0, 0).applyQuaternion(view.frameQuaternion).normalize()

        // Fit the measured world bounds inside both camera frusta. The extra
        // margin keeps the outside border visible on narrow mobile screens.
        const verticalFov = THREE.MathUtils.degToRad(camera.fov)
        const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * aspect)
        const halfWidth = Math.hypot(view.frameSize.x, view.frameSize.z) / 2
        const halfHeight = view.frameSize.y / 2
        const distanceForWidth = halfWidth / Math.tan(horizontalFov / 2)
        const distanceForHeight = halfHeight / Math.tan(verticalFov / 2)
        const requiredDistance = Math.max(distanceForWidth, distanceForHeight)
        view.fitDistance = Math.max(2.4, requiredDistance * ARTWORK_VIEW_MARGIN + 0.25) +
          (thirdPersonRef.current ? THIRD_PERSON_FRAME_CLEARANCE : 0)
        view.fitDistance = keepViewInsideGallery(
          view.framePosition,
          view.frameNormal,
          view.fitDistance,
          view
        )
        view.frameWidth = Math.hypot(view.frameSize.x, view.frameSize.z)
        view.cachedArtworkId = activeArtworkId
        view.cachedAspect = aspect
        view.cachedThirdPerson = thirdPersonRef.current
      }

      if (!artworkFocusActiveRef.current) {
        view.preFocusCameraQuaternion.copy(camera.quaternion)
        artworkFocusActiveRef.current = true
      }

      // Keep smoothly aligned with the complete artwork while it is active.
      view.desiredCameraPosition.copy(view.framePosition)
        .addScaledVector(view.frameNormal, view.fitDistance)
      view.desiredCameraPosition.y = playerPosition.y + CAMERA_EYE_HEIGHT_OFFSET + (thirdPersonRef.current ? 0.7 : 0)
      if (thirdPersonRef.current) {
        // Shift the third-person camera well clear of the avatar's head while
        // keeping its look target centered on the frame.
        const shoulderOffset = Math.max(2.5, view.frameWidth * 0.55)
        view.desiredCameraPosition.addScaledVector(view.frameRight, shoulderOffset)
      }
      const cameraBlend = 1 - Math.exp(-8 * delta)
      view.currentCameraQuaternion.copy(camera.quaternion)
      camera.position.lerp(view.desiredCameraPosition, cameraBlend)
      camera.lookAt(view.framePosition)
      view.targetCameraQuaternion.copy(camera.quaternion)
      camera.quaternion.copy(view.currentCameraQuaternion).slerp(view.targetCameraQuaternion, cameraBlend)
      framingArtworkRef.current = true
    } else if (thirdPersonRef.current) {
      // In third-person mode the camera follows behind the same player position
      // used for collision and multiplayer sync.
      const view = artworkViewVectors.current
      const cameraForward = view.cameraForward
      if (artworkFocusActiveRef.current) {
        cameraForward.set(0, 0, -1).applyQuaternion(view.preFocusCameraQuaternion)
      } else {
        camera.getWorldDirection(cameraForward)
      }
      cameraForward.y = 0
      if (cameraForward.lengthSq() < 0.0001) cameraForward.set(0, 0, -1)
      cameraForward.normalize()
      const followDistance = 4.5
      const desiredPosition = view.desiredCameraPosition.set(
        playerPosition.x - cameraForward.x * followDistance,
        playerPosition.y + 0.7 + CAMERA_EYE_HEIGHT_OFFSET,
        playerPosition.z - cameraForward.z * followDistance
      )
      if (framingArtworkRef.current) {
        const returnBlend = 1 - Math.exp(-7 * delta)
        camera.position.lerp(desiredPosition, returnBlend)
        const restoreViewDirection = artworkFocusActiveRef.current
        if (restoreViewDirection) {
          camera.quaternion.slerp(view.preFocusCameraQuaternion, returnBlend)
        }
        if (
          camera.position.distanceTo(desiredPosition) < 0.04 &&
          (!restoreViewDirection || camera.quaternion.angleTo(view.preFocusCameraQuaternion) < 0.01)
        ) {
          camera.position.copy(desiredPosition)
          if (restoreViewDirection) camera.quaternion.copy(view.preFocusCameraQuaternion)
          framingArtworkRef.current = false
          artworkFocusActiveRef.current = false
          view.cachedArtworkId = null
        }
      } else {
        camera.position.copy(desiredPosition)
      }
    } else {
      const view = artworkViewVectors.current
      const desiredPosition = view.desiredCameraPosition.set(
        playerPosition.x,
        playerPosition.y + CAMERA_EYE_HEIGHT_OFFSET,
        playerPosition.z
      )
      if (framingArtworkRef.current) {
        const returnBlend = 1 - Math.exp(-7 * delta)
        camera.position.lerp(desiredPosition, returnBlend)
        const restoreViewDirection = artworkFocusActiveRef.current
        if (restoreViewDirection) {
          camera.quaternion.slerp(view.preFocusCameraQuaternion, returnBlend)
        }
        if (
          camera.position.distanceTo(desiredPosition) < 0.04 &&
          (!restoreViewDirection || camera.quaternion.angleTo(view.preFocusCameraQuaternion) < 0.01)
        ) {
          camera.position.copy(desiredPosition)
          if (restoreViewDirection) camera.quaternion.copy(view.preFocusCameraQuaternion)
          framingArtworkRef.current = false
          artworkFocusActiveRef.current = false
          view.cachedArtworkId = null
        }
      } else {
        camera.position.copy(desiredPosition)
      }
    }

    // Emit position change if moved significantly
    const currentPosition = [playerPosition.x, playerPosition.y, playerPosition.z]
    const deltaX = currentPosition[0] - lastPosition.current[0]
    const deltaY = currentPosition[1] - lastPosition.current[1]
    const deltaZ = currentPosition[2] - lastPosition.current[2]
    const movedEnoughToSync = deltaX * deltaX + deltaY * deltaY + deltaZ * deltaZ > 0.18 * 0.18
    
    const characterState = {
      rotationY: characterRotation.current,
      isMoving,
      isJumping: isJumping.current,
    }
    const stateChanged = characterState.isMoving !== lastCharacterState.current.isMoving ||
      characterState.isJumping !== lastCharacterState.current.isJumping ||
      Math.abs(characterState.rotationY - lastCharacterState.current.rotationY) > 0.08

    if ((movedEnoughToSync || stateChanged) && onPositionChange) {
      lastPosition.current = currentPosition
      lastCharacterState.current = characterState
      onPositionChange(currentPosition, characterState)
    }
  })

  return (
    <group>
      <GalleryArchitecture
        marbleTexture={marbleTexture}
        marbleHeightTexture={marbleHeightTexture}
        galleryLightTargetRef={galleryLightTargetRef}
        lowPower={lowPower}
      />
      <GalleryLightSwitch
        switchRef={lightSwitchRef}
        galleryLightTargetRef={galleryLightTargetRef}
        onClick={handleLightSwitchClick}
      />
      <StudioLogoFrame
        texture={studioLogoTexture}
        galleryLightTargetRef={galleryLightTargetRef}
        lowPower={lowPower}
      />
      {galleryFrames.map((frame, artworkIndex) => (
        <group
          key={frame.id}
          ref={(node) => {
            if (node) artworkRefs.current.set(frame.id, node)
            else artworkRefs.current.delete(frame.id)
          }}
          position={frame.position}
          rotation={frame.rotation}
        >
          <PictureLight
            galleryLightTargetRef={galleryLightTargetRef}
            enabled={!lowPower && artworkIndex % 5 === 0}
          />
          <mesh position={[0, 0, -0.12]} castShadow>
            <boxGeometry args={[ARTWORK_FRAME_WIDTH, ARTWORK_FRAME_HEIGHT, 0.16]} />
            {lowPower
              ? <meshBasicMaterial color="#242528" />
              : <meshStandardMaterial color="#242528" roughness={0.5} metalness={0.14} />}
          </mesh>
          <mesh position={[0, 0, -0.025]}>
            <planeGeometry args={[ARTWORK_FRAME_WIDTH - 0.26, ARTWORK_FRAME_HEIGHT - 0.26]} />
            {lowPower
              ? <meshBasicMaterial color="#eee9df" />
              : <meshStandardMaterial color="#eee9df" roughness={0.8} />}
          </mesh>
          {frame.image ? (
            <ArtworkSurface
              texture={artworkTexturesBySource.get(frame.image)}
              galleryLightTargetRef={galleryLightTargetRef}
              lowPower={lowPower}
              preserveAspectRatio={frame.preserveAspectRatio}
            />
          ) : frame.collection?.find((work) => work.mediaType === 'video' && work.mediaUrl) ? (
            <VideoPosterSurface
              mediaUrl={frame.collection.find((work) => work.mediaType === 'video' && work.mediaUrl).mediaUrl}
              galleryLightTargetRef={galleryLightTargetRef}
              lowPower={lowPower}
              mobilePreviewPlayback={frame.id === 'artwork-frame-2b-video'}
            />
          ) : null}
          {frame.displayLabel && (
            <Text
              position={[
                0,
                -ARTWORK_FRAME_HEIGHT / 2 - (frame.id === 'artwork-frame-2b-video' ? 0.34 : 0.16),
                0.045,
              ]}
              fontSize={frame.id === 'artwork-frame-2b-video'
                ? 0.3
                : Math.min(thirdPerson ? 0.5 : 0.38, 9.6 / frame.displayLabel.length)}
              maxWidth={ARTWORK_FRAME_WIDTH - 0.3}
              lineHeight={1}
              textAlign="center"
              anchorX="center"
              anchorY="middle"
              color="#373633"
            >
              {frame.preserveDisplayLabelCase
                ? frame.displayLabel
                : frame.displayLabel.toLocaleUpperCase('en')}
            </Text>
          )}
          {activeArtworkId === frame.id && (
            <ArtworkFrameExperience artwork={frame} thirdPerson={thirdPerson} mobile={touchEnabled} />
          )}
        </group>
      ))}
    </group>
  )
}

export default memo(GalleryRoom)
