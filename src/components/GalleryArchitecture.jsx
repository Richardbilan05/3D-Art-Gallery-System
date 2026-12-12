import * as THREE from 'three'
import { memo, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { GALLERY_DIMENSIONS, GALLERY_WALLS, STAIR_LAYOUT } from '../data/galleryLayout'

const stoneMaterial = {
  color: '#ffffff',
  roughness: 0.3,
  metalness: 0,
  reflectivity: 0.24,
  clearcoat: 0.16,
  clearcoatRoughness: 0.32,
  bumpScale: 0.012,
}

const stairStoneMaterial = {
  ...stoneMaterial,
  color: '#8b5e3c',
  roughness: 0.62,
  reflectivity: 0.12,
  clearcoat: 0,
}

const ceilingMaterial = {
  color: '#c6c6c3',
  roughness: 0.92,
  emissive: '#292825',
  emissiveIntensity: 0.035,
  side: THREE.DoubleSide,
}

const MARBLE_WORLD_SIZE = GALLERY_DIMENSIONS.maxX - GALLERY_DIMENSIONS.minX
const stairOpeningWidth = STAIR_LAYOUT.maxX - STAIR_LAYOUT.minX
const westFloorWidth = STAIR_LAYOUT.minX - GALLERY_DIMENSIONS.minX
const eastFloorWidth = GALLERY_DIMENSIONS.maxX - STAIR_LAYOUT.maxX
const southFloorLength = STAIR_LAYOUT.minZ - GALLERY_DIMENSIONS.minZ
const northFloorLength = GALLERY_DIMENSIONS.maxZ - STAIR_LAYOUT.maxZ
const westFloorCenterX = (GALLERY_DIMENSIONS.minX + STAIR_LAYOUT.minX) / 2
const eastFloorCenterX = (STAIR_LAYOUT.maxX + GALLERY_DIMENSIONS.maxX) / 2
const southFloorCenterZ = (GALLERY_DIMENSIONS.minZ + STAIR_LAYOUT.minZ) / 2
const northFloorCenterZ = (STAIR_LAYOUT.maxZ + GALLERY_DIMENSIONS.maxZ) / 2
const CEILING_LIGHT_ON = new THREE.Color('#fff6e6')
const CEILING_LIGHT_OFF = new THREE.Color('#625f59')
const CEILING_EMISSIVE_ON = new THREE.Color('#fff1d9')
const CEILING_EMISSIVE_OFF = new THREE.Color('#000000')

function FloorTile({ marbleTexture, marbleHeightTexture, width, length, positionY, centerX, centerZ, lowPower = false }) {
  const geometry = useMemo(() => {
    const floor = new THREE.PlaneGeometry(width, length)
    const uv = floor.attributes.uv
    for (let index = 0; index < uv.count; index += 1) {
      const localU = uv.getX(index)
      const localV = uv.getY(index)
      const worldX = centerX - width / 2 + localU * width
      const worldZ = centerZ + length / 2 - localV * length
      uv.setXY(
        index,
        (worldX - GALLERY_DIMENSIONS.minX) / MARBLE_WORLD_SIZE,
        (worldZ - GALLERY_DIMENSIONS.minZ) / MARBLE_WORLD_SIZE
      )
    }
    uv.needsUpdate = true
    return floor
  }, [centerX, centerZ, length, width])

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[centerX, positionY, centerZ]}
      geometry={geometry}
      receiveShadow
    >
      {lowPower
        ? <meshBasicMaterial map={marbleTexture} color="#8b5e3c" side={THREE.DoubleSide} />
        : <meshPhysicalMaterial map={marbleTexture} bumpMap={marbleHeightTexture} side={THREE.DoubleSide} {...stoneMaterial} />}
    </mesh>
  )
}

function CeilingTile({ width, length, positionY, centerX, centerZ, lowPower = false }) {
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[centerX, positionY, centerZ]}>
      <planeGeometry args={[width, length]} />
      {lowPower
        ? <meshBasicMaterial color="#77756f" side={THREE.DoubleSide} />
        : <meshStandardMaterial {...ceilingMaterial} />}
    </mesh>
  )
}

function GalleryWall({ wall, lowPower = false }) {
  const width = wall.maxX - wall.minX
  const height = wall.maxY - wall.minY
  const depth = wall.maxZ - wall.minZ

  if (wall.kind === 'guardrail') {
    return (
      <group name={`gallery-${wall.id}`} position={[(wall.minX + wall.maxX) / 2, (wall.minY + wall.maxY) / 2, (wall.minZ + wall.maxZ) / 2]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[width, height, depth]} />
          {lowPower
            ? <meshBasicMaterial color="#d8d5cf" transparent opacity={0.42} />
            : <meshStandardMaterial color="#d8d5cf" metalness={0.12} roughness={0.46} transparent opacity={0.42} />}
        </mesh>
        <mesh position={[0, height / 2 - 0.045, 0]} castShadow>
          <boxGeometry args={[width + 0.08, 0.09, 0.14]} />
          {lowPower
            ? <meshBasicMaterial color="#777773" />
            : <meshStandardMaterial color="#777773" metalness={0.28} roughness={0.42} />}
        </mesh>
      </group>
    )
  }

  return (
    <mesh
      name={`gallery-wall-${wall.id}`}
      position={[(wall.minX + wall.maxX) / 2, (wall.minY + wall.maxY) / 2, (wall.minZ + wall.maxZ) / 2]}
      receiveShadow
      castShadow
    >
      <boxGeometry args={[width, height, depth]} />
      {lowPower
        ? <meshBasicMaterial color="#a9a49b" />
        : <meshStandardMaterial color="#f2eee7" roughness={0.88} />}
    </mesh>
  )
}

function CeilingLights({ y, prefix, lightTargetRef, enabled = true, lowPower = false }) {
  const rows = [-21, -7, 7, 21]
  const materialsRef = useRef([])
  const pointLightsRef = useRef([])
  const levelRef = useRef(enabled ? 1 : 0)
  const fixtures = rows.flatMap((x, rowIndex) => rows.map((z, columnIndex) => ({
    x,
    z,
    index: rowIndex * rows.length + columnIndex,
    hasPointLight: (rowIndex + columnIndex) % 4 === 0,
  })))

  useFrame((_, delta) => {
    if (!lightTargetRef) return
    if (Math.abs(lightTargetRef.current - levelRef.current) < 0.001) return
    levelRef.current = THREE.MathUtils.damp(levelRef.current, lightTargetRef.current, 4, delta)
    const level = levelRef.current
    for (const material of materialsRef.current) {
      if (!material) continue
      material.color.copy(CEILING_LIGHT_OFF).lerp(CEILING_LIGHT_ON, level)
      material.emissive.copy(CEILING_EMISSIVE_OFF).lerp(CEILING_EMISSIVE_ON, level)
      material.emissiveIntensity = 0.52 * level
    }
    for (const light of pointLightsRef.current) {
      if (light) light.intensity = 0.8 * level
    }
  })

  return fixtures.map(({ x, z, index, hasPointLight }) => (
    <group key={`${prefix}-${x}-${z}`} position={[x, y, z]}>
      <mesh>
        <boxGeometry args={[8, 0.045, 0.14]} />
        <meshStandardMaterial
          ref={(node) => { materialsRef.current[index] = node }}
          color={enabled ? '#fff6e6' : '#625f59'}
          emissive={enabled ? '#fff1d9' : '#000000'}
          emissiveIntensity={enabled ? 0.52 : 0}
        />
      </mesh>
      {hasPointLight && !lowPower && (
        <pointLight
          ref={(node) => { pointLightsRef.current[index] = node }}
          position={[0, -0.2, 0]}
          color="#fff3df"
          intensity={enabled ? 0.8 : 0}
          distance={19}
          decay={1.45}
        />
      )}
    </group>
  ))
}

function GalleryFillLights({ targetRef, lowPower = false }) {
  const keyLightRef = useRef(null)
  useFrame((_, delta) => {
    if (keyLightRef.current && Math.abs(keyLightRef.current.intensity - 1.1 * targetRef.current) > 0.001) {
      keyLightRef.current.intensity = THREE.MathUtils.damp(
        keyLightRef.current.intensity,
        1.1 * targetRef.current,
        4,
        delta
      )
    }
  })

  if (lowPower) return null

  return (
    <>
      <pointLight ref={keyLightRef} position={[0, 5.4, 0]} color="#fff6e8" intensity={1.1} distance={70} decay={1.6} />
      <pointLight position={[0, 10.8, 0]} color="#fff6e8" intensity={0.72} distance={70} decay={1.6} />
    </>
  )
}

function Staircase({ marbleTexture, marbleHeightTexture, lowPower = false }) {
  const geometry = useMemo(() => {
    const width = STAIR_LAYOUT.maxX - STAIR_LAYOUT.minX
    const centerX = (STAIR_LAYOUT.minX + STAIR_LAYOUT.maxX) / 2
    const positions = []
    const normals = []
    const uvs = []

    const appendBox = (boxWidth, boxHeight, boxDepth, x, y, z) => {
      const indexedBox = new THREE.BoxGeometry(boxWidth, boxHeight, boxDepth)
      const box = indexedBox.toNonIndexed()
      indexedBox.dispose()
      box.translate(x, y, z)

      const boxPositions = box.attributes.position
      const boxNormals = box.attributes.normal
      for (let vertex = 0; vertex < boxPositions.count; vertex += 1) {
        const localX = boxPositions.getX(vertex)
        const localY = boxPositions.getY(vertex)
        const localZ = boxPositions.getZ(vertex)
        positions.push(localX, localY, localZ)
        normals.push(boxNormals.getX(vertex), boxNormals.getY(vertex), boxNormals.getZ(vertex))
        uvs.push(
          (centerX + localX - GALLERY_DIMENSIONS.minX) / MARBLE_WORLD_SIZE,
          (STAIR_LAYOUT.minZ + localZ - GALLERY_DIMENSIONS.minZ) / MARBLE_WORLD_SIZE
        )
      }
      box.dispose()
    }

    for (let index = 0; index < STAIR_LAYOUT.steps; index += 1) {
      const stepStart = STAIR_LAYOUT.approachLength + index * STAIR_LAYOUT.treadRun
      const stepTop = (index + 1) * STAIR_LAYOUT.rise

      // Keep only the thin horizontal stone tread; leave the riser open.
      appendBox(width, 0.12, STAIR_LAYOUT.treadRun, 0, stepTop - 0.06, stepStart + STAIR_LAYOUT.treadRun / 2)
    }

    const runLength = STAIR_LAYOUT.steps * STAIR_LAYOUT.treadRun
    appendBox(
      width,
      0.2,
      STAIR_LAYOUT.landingLength,
      0,
      GALLERY_DIMENSIONS.floorHeight - 0.1,
      STAIR_LAYOUT.approachLength + runLength + STAIR_LAYOUT.landingLength / 2
    )

    const stair = new THREE.BufferGeometry()
    stair.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    stair.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
    stair.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    stair.computeBoundingSphere()
    return stair
  }, [])

  return (
    <mesh
      name="single-gallery-staircase"
      geometry={geometry}
      position={[(STAIR_LAYOUT.minX + STAIR_LAYOUT.maxX) / 2, 0, STAIR_LAYOUT.minZ]}
      receiveShadow
      castShadow
    >
      {lowPower
        ? <meshBasicMaterial map={marbleTexture} color="#c9c4bb" side={THREE.DoubleSide} />
        : <meshPhysicalMaterial map={marbleTexture} bumpMap={marbleHeightTexture} side={THREE.DoubleSide} {...stairStoneMaterial} />}
    </mesh>
  )
}

function GalleryArchitecture({ marbleTexture, marbleHeightTexture, galleryLightTargetRef, lowPower = false }) {
  return (
    <group name="expanded-gallery-architecture">
      {/* One continuous ground floor eliminates the open edges from the old layout. */}
      <FloorTile marbleTexture={marbleTexture} marbleHeightTexture={marbleHeightTexture} width={56} length={56} positionY={0} centerX={0} centerZ={0} lowPower={lowPower} />

      {/* Upper floor follows the same footprint, with one accurately sized stair opening. */}
      <FloorTile marbleTexture={marbleTexture} marbleHeightTexture={marbleHeightTexture} width={westFloorWidth} length={56} positionY={GALLERY_DIMENSIONS.floorHeight} centerX={westFloorCenterX} centerZ={0} lowPower={lowPower} />
      <FloorTile marbleTexture={marbleTexture} marbleHeightTexture={marbleHeightTexture} width={eastFloorWidth} length={56} positionY={GALLERY_DIMENSIONS.floorHeight} centerX={eastFloorCenterX} centerZ={0} lowPower={lowPower} />
      <FloorTile marbleTexture={marbleTexture} marbleHeightTexture={marbleHeightTexture} width={stairOpeningWidth} length={southFloorLength} positionY={GALLERY_DIMENSIONS.floorHeight} centerX={(STAIR_LAYOUT.minX + STAIR_LAYOUT.maxX) / 2} centerZ={southFloorCenterZ} lowPower={lowPower} />
      <FloorTile marbleTexture={marbleTexture} marbleHeightTexture={marbleHeightTexture} width={stairOpeningWidth} length={northFloorLength} positionY={GALLERY_DIMENSIONS.floorHeight} centerX={(STAIR_LAYOUT.minX + STAIR_LAYOUT.maxX) / 2} centerZ={northFloorCenterZ} lowPower={lowPower} />

      {/* Continuous warm ivory ceilings; only the ground-floor stairwell stays open. */}
      <CeilingTile width={westFloorWidth} length={56} positionY={GALLERY_DIMENSIONS.groundCeiling} centerX={westFloorCenterX} centerZ={0} lowPower={lowPower} />
      <CeilingTile width={eastFloorWidth} length={56} positionY={GALLERY_DIMENSIONS.groundCeiling} centerX={eastFloorCenterX} centerZ={0} lowPower={lowPower} />
      <CeilingTile width={stairOpeningWidth} length={southFloorLength} positionY={GALLERY_DIMENSIONS.groundCeiling} centerX={(STAIR_LAYOUT.minX + STAIR_LAYOUT.maxX) / 2} centerZ={southFloorCenterZ} lowPower={lowPower} />
      <CeilingTile width={stairOpeningWidth} length={northFloorLength} positionY={GALLERY_DIMENSIONS.groundCeiling} centerX={(STAIR_LAYOUT.minX + STAIR_LAYOUT.maxX) / 2} centerZ={northFloorCenterZ} lowPower={lowPower} />
      <CeilingTile width={56} length={56} positionY={GALLERY_DIMENSIONS.upperCeiling} centerX={0} centerZ={0} lowPower={lowPower} />

      <CeilingLights y={GALLERY_DIMENSIONS.groundCeiling - 0.08} prefix="ground-linear-light" lightTargetRef={galleryLightTargetRef} lowPower={lowPower} />
      <CeilingLights y={GALLERY_DIMENSIONS.upperCeiling - 0.08} prefix="upper-linear-light" lowPower={lowPower} />

      {/* Perimeter, room dividers, and collision use the same wall footprint list. */}
      {GALLERY_WALLS.map((wall) => <GalleryWall key={wall.id} wall={wall} lowPower={lowPower} />)}

      <GalleryFillLights targetRef={galleryLightTargetRef} lowPower={lowPower} />
      <Staircase marbleTexture={marbleTexture} marbleHeightTexture={marbleHeightTexture} lowPower={lowPower} />
    </group>
  )
}

export default memo(GalleryArchitecture)
