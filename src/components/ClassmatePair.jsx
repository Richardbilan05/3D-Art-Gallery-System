import { memo, useLayoutEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GALLERY_WALLS, GALLERY_DIMENSIONS, STAIR_LAYOUT } from '../data/galleryLayout'
import { studentFrames } from '../data/studentFrames'
import VRMAvatar from './VRMAvatar'

const GRID_MIN = -26
const GRID_MAX = 26
const GRID_SIZE = GRID_MAX - GRID_MIN + 1
const PAIR_CLEARANCE = 0.88
const WALK_SPEED = 1.25
const FORMATION_SPACING = 0.62
const CLASSMATE_AVATAR_SCALE = [1.08, 1.14, 1.08]
const FLOOR_ROOT_HEIGHTS = [0, GALLERY_DIMENSIONS.floorHeight]
const STAIR_CENTER_X = (STAIR_LAYOUT.minX + STAIR_LAYOUT.maxX) / 2
const STAIR_ENTRY_Z = STAIR_LAYOUT.minZ + STAIR_LAYOUT.approachLength - 0.2
const STAIR_EXIT_Z = STAIR_LAYOUT.minZ + STAIR_LAYOUT.approachLength + STAIR_LAYOUT.treadRun * STAIR_LAYOUT.steps + 0.35

function isWalkable(x, z, floor) {
  const rootY = FLOOR_ROOT_HEIGHTS[floor]
  const feetY = rootY + 0.15
  const headY = rootY + 1.95

  if (floor === 0) {
    const insideStairRun = x > STAIR_LAYOUT.minX + 0.55 && x < STAIR_LAYOUT.maxX - 0.55 &&
      z > STAIR_ENTRY_Z + 0.2 && z < STAIR_EXIT_Z - 0.4
    if (insideStairRun) return false
  } else {
    const insideUpperStairOpening = x > STAIR_LAYOUT.minX + 0.55 && x < STAIR_LAYOUT.maxX - 0.55 &&
      z > STAIR_LAYOUT.minZ + 0.4 && z < STAIR_EXIT_Z - 0.4
    if (insideUpperStairOpening) return false
  }

  return !GALLERY_WALLS.some((wall) => {
    if (feetY >= wall.maxY || headY <= wall.minY) return false
    const closestX = THREE.MathUtils.clamp(x, wall.minX, wall.maxX)
    const closestZ = THREE.MathUtils.clamp(z, wall.minZ, wall.maxZ)
    const dx = x - closestX
    const dz = z - closestZ
    return dx * dx + dz * dz < PAIR_CLEARANCE * PAIR_CLEARANCE
  })
}

function createFloorGrid(floor) {
  const walkable = new Uint8Array(GRID_SIZE * GRID_SIZE)
  for (let gz = 0; gz < GRID_SIZE; gz += 1) {
    for (let gx = 0; gx < GRID_SIZE; gx += 1) {
      const x = GRID_MIN + gx
      const z = GRID_MIN + gz
      walkable[gz * GRID_SIZE + gx] = isWalkable(x, z, floor) ? 1 : 0
    }
  }
  return walkable
}

const FLOOR_GRIDS = [createFloorGrid(0), createFloorGrid(1)]

function randomPairStart() {
  const candidates = []

  FLOOR_GRIDS.forEach((grid, floor) => {
    // Start the pair near the entrance, where first-person visitors can see
    // them, then let their route take them to artworks on either floor.
    if (floor !== 0) return

    for (let index = 0; index < grid.length; index += 1) {
      if (!grid[index]) continue
      const x = GRID_MIN + index % GRID_SIZE
      const z = GRID_MIN + Math.floor(index / GRID_SIZE)
      const distanceSquared = x * x + (z - 5) * (z - 5)
      if (distanceSquared < 36 || distanceSquared > 121) continue
      candidates.push({ x, y: FLOOR_ROOT_HEIGHTS[floor], z, floor })
    }
  })

  for (let index = candidates.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[candidates[index], candidates[swapIndex]] = [candidates[swapIndex], candidates[index]]
  }

  for (const center of candidates) {
    const visitedFrameIds = new Set()
    const firstVisit = randomAccessibleDestination(center, null, visitedFrameIds)
    if (firstVisit) return { center, firstVisit, visitedFrameIds }
  }

  return null
}

export function randomNpcStart(excludedPositions = [], excludedFrameIds = []) {
  const candidates = []

  FLOOR_GRIDS.forEach((grid, floor) => {
    for (let index = 0; index < grid.length; index += 1) {
      if (!grid[index]) continue
      const candidate = {
        x: GRID_MIN + index % GRID_SIZE,
        y: FLOOR_ROOT_HEIGHTS[floor],
        z: GRID_MIN + Math.floor(index / GRID_SIZE),
        floor,
      }
      if (excludedPositions.some((position) =>
        Math.hypot(candidate.x - position.x, candidate.y - position.y, candidate.z - position.z) < 7
      )) continue
      candidates.push(candidate)
    }
  })

  for (let index = candidates.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[candidates[index], candidates[swapIndex]] = [candidates[swapIndex], candidates[index]]
  }

  for (const center of candidates) {
    const visitedFrameIds = new Set(excludedFrameIds)
    const firstVisit = randomAccessibleDestination(center, null, visitedFrameIds)
    if (firstVisit) return { center, firstVisit, visitedFrameIds }
  }

  return randomPairStart()
}

function closestWalkableCell(grid, x, z) {
  const targetX = THREE.MathUtils.clamp(Math.round(x) - GRID_MIN, 0, GRID_SIZE - 1)
  const targetZ = THREE.MathUtils.clamp(Math.round(z) - GRID_MIN, 0, GRID_SIZE - 1)
  let closestIndex = -1
  let closestDistance = Infinity

  for (let gz = 0; gz < GRID_SIZE; gz += 1) {
    for (let gx = 0; gx < GRID_SIZE; gx += 1) {
      const index = gz * GRID_SIZE + gx
      if (!grid[index]) continue
      const dx = gx - targetX
      const dz = gz - targetZ
      const distance = dx * dx + dz * dz
      if (distance < closestDistance) {
        closestDistance = distance
        closestIndex = index
      }
    }
  }

  return closestIndex
}

function floorPath(start, goal, floor) {
  const grid = FLOOR_GRIDS[floor]
  const startIndex = closestWalkableCell(grid, start.x, start.z)
  const goalIndex = closestWalkableCell(grid, goal.x, goal.z)
  if (startIndex < 0 || goalIndex < 0) return null

  const previous = new Int32Array(grid.length)
  previous.fill(-1)
  const queue = new Int32Array(grid.length)
  let queueRead = 0
  let queueWrite = 0
  previous[startIndex] = startIndex
  queue[queueWrite++] = startIndex

  while (queueRead < queueWrite && previous[goalIndex] === -1) {
    const current = queue[queueRead++]
    const gx = current % GRID_SIZE
    const gz = Math.floor(current / GRID_SIZE)
    const visit = (next) => {
      if (next < 0 || !grid[next] || previous[next] !== -1) return
      previous[next] = current
      queue[queueWrite++] = next
    }

    if (gx > 0) visit(current - 1)
    if (gx < GRID_SIZE - 1) visit(current + 1)
    if (gz > 0) visit(current - GRID_SIZE)
    if (gz < GRID_SIZE - 1) visit(current + GRID_SIZE)
  }

  if (previous[goalIndex] === -1) return null

  const indexes = []
  for (let index = goalIndex; index !== startIndex; index = previous[index]) indexes.push(index)
  indexes.reverse()

  const rootY = FLOOR_ROOT_HEIGHTS[floor]
  return [
    { x: start.x, y: rootY, z: start.z },
    ...indexes.map((index) => ({
      x: GRID_MIN + index % GRID_SIZE,
      y: rootY,
      z: GRID_MIN + Math.floor(index / GRID_SIZE),
    })),
  ]
}

function stairRootHeight(z) {
  const firstStepZ = STAIR_LAYOUT.minZ + STAIR_LAYOUT.approachLength
  if (z < firstStepZ) return FLOOR_ROOT_HEIGHTS[0]
  const stepIndex = THREE.MathUtils.clamp(Math.floor((z - firstStepZ) / STAIR_LAYOUT.treadRun) + 1, 1, STAIR_LAYOUT.steps)
  return Math.min(GALLERY_DIMENSIONS.floorHeight, stepIndex * STAIR_LAYOUT.rise)
}

function stairPath(upward) {
  const points = [{ x: STAIR_CENTER_X, y: FLOOR_ROOT_HEIGHTS[0], z: STAIR_ENTRY_Z }]
  for (let z = STAIR_LAYOUT.minZ + STAIR_LAYOUT.approachLength; z <= STAIR_EXIT_Z; z += 0.35) {
    points.push({ x: STAIR_CENTER_X, y: stairRootHeight(z), z })
  }
  points.push({ x: STAIR_CENTER_X, y: FLOOR_ROOT_HEIGHTS[1], z: STAIR_EXIT_Z })
  return upward ? points : points.reverse()
}

function appendPath(target, addition) {
  if (!addition) return false
  for (const point of addition) {
    const previous = target[target.length - 1]
    if (!previous || Math.hypot(point.x - previous.x, point.y - previous.y, point.z - previous.z) > 0.02) {
      target.push(point)
    }
  }
  return true
}

function routeBetween(start, destination) {
  const route = []
  const targetFloor = destination.floor
  const startFloor = start.floor
  if (startFloor === targetFloor) {
    if (!appendPath(route, floorPath(start, destination, targetFloor))) return null
    return route
  }

  const goingUp = startFloor === 0
  const lowerEntry = { x: STAIR_CENTER_X, z: STAIR_ENTRY_Z }
  const upperExit = { x: STAIR_CENTER_X, z: STAIR_EXIT_Z }
  const firstPath = goingUp
    ? floorPath(start, lowerEntry, 0)
    : floorPath(start, upperExit, 1)
  if (!appendPath(route, firstPath)) return null
  appendPath(route, stairPath(goingUp))

  const secondStart = goingUp
    ? { ...upperExit, y: FLOOR_ROOT_HEIGHTS[1] }
    : { ...lowerEntry, y: FLOOR_ROOT_HEIGHTS[0] }
  const lastPath = floorPath(secondStart, destination, targetFloor)
  if (!appendPath(route, lastPath)) return null
  return route
}

function frameViewingPosition(frame) {
  const rotationY = frame.rotation[1]
  const normalX = Math.sin(rotationY)
  const normalZ = Math.cos(rotationY)
  const frameRightX = Math.cos(rotationY)
  const frameRightZ = -Math.sin(rotationY)
  const floor = frame.floor === 'upper' ? 1 : 0
  const distance = 3.3

  return {
    frame,
    floor,
    x: frame.position[0] + normalX * distance,
    y: FLOOR_ROOT_HEIGHTS[floor],
    z: frame.position[2] + normalZ * distance,
    frameRightX,
    frameRightZ,
  }
}

export function randomAccessibleDestination(start, previousFrameId, visitedFrameIds) {
  let candidateFrames = studentFrames.filter((frame) => frame.id !== previousFrameId && !visitedFrameIds.has(frame.id))
  if (candidateFrames.length === 0) {
    visitedFrameIds.clear()
    candidateFrames = studentFrames.filter((frame) => frame.id !== previousFrameId)
  }
  const candidates = candidateFrames
    .map((frame) => frameViewingPosition(frame))
    .sort(() => Math.random() - 0.5)

  for (const candidate of candidates) {
    const route = routeBetween(start, candidate)
    if (route?.length > 1) return { route, destination: { ...candidate, ...route[route.length - 1] } }
  }

  return null
}

function dampAngle(current, target, smoothing, delta) {
  const difference = THREE.MathUtils.euclideanModulo(target - current + Math.PI, Math.PI * 2) - Math.PI
  return current + difference * (1 - Math.exp(-smoothing * delta))
}

function ClassmatePair() {
  const maleRef = useRef(null)
  const femaleRef = useRef(null)
  const centerRef = useRef(new THREE.Vector3())
  const tourRef = useRef({
    phase: 'initializing',
    route: null,
    routeIndex: 0,
    destination: null,
    wait: 0,
    lastFrameId: null,
    visitedFrameIds: new Set(),
  })
  const [animationMode, setAnimationMode] = useState('walk')

  useLayoutEffect(() => {
    if (!maleRef.current || !femaleRef.current) return undefined

    const start = randomPairStart()
    const center = start?.center ?? { x: 2.5, y: FLOOR_ROOT_HEIGHTS[0], z: 4, floor: 0 }
    centerRef.current.set(center.x, center.y, center.z)
    const nextPoint = start?.firstVisit.route[1]
    const initialDirection = nextPoint
      ? new THREE.Vector2(nextPoint.x - center.x, nextPoint.z - center.z).normalize()
      : new THREE.Vector2(Math.sin(Math.random() * Math.PI * 2), Math.cos(Math.random() * Math.PI * 2))
    const sideX = initialDirection.y
    const sideZ = -initialDirection.x
    maleRef.current.position.set(
      center.x - sideX * FORMATION_SPACING / 2,
      center.y,
      center.z - sideZ * FORMATION_SPACING / 2
    )
    femaleRef.current.position.set(
      center.x + sideX * FORMATION_SPACING / 2,
      center.y,
      center.z + sideZ * FORMATION_SPACING / 2
    )

    if (start?.firstVisit) {
      const { firstVisit, visitedFrameIds } = start
      tourRef.current.visitedFrameIds = visitedFrameIds
      tourRef.current.route = firstVisit.route
      tourRef.current.routeIndex = 1
      tourRef.current.destination = firstVisit.destination
      tourRef.current.lastFrameId = firstVisit.destination.frame.id
      tourRef.current.visitedFrameIds.add(firstVisit.destination.frame.id)
      tourRef.current.phase = 'walking'
    }

    return () => {
      tourRef.current.route = null
    }
  }, [])

  useFrame((_, delta) => {
    const male = maleRef.current
    const female = femaleRef.current
    const tour = tourRef.current
    const destination = tour.destination
    if (!male || !female || !destination || tour.phase === 'initializing') return

    if (tour.phase === 'walking') {
      const point = tour.route?.[tour.routeIndex]
      if (!point) {
        tour.phase = 'gathering'
        return
      }

      const dx = point.x - centerRef.current.x
      const dy = point.y - centerRef.current.y
      const dz = point.z - centerRef.current.z
      const distance = Math.hypot(dx, dy, dz)
      let directionX = dx
      let directionZ = dz
      if (distance > 0.001) {
        directionX /= distance
        directionZ /= distance
        const travel = Math.min(distance, WALK_SPEED * delta)
        centerRef.current.x += directionX * travel
        centerRef.current.y += dy / distance * travel
        centerRef.current.z += directionZ * travel
      }
      if (distance <= WALK_SPEED * delta + 0.015) {
        centerRef.current.set(point.x, point.y, point.z)
        tour.routeIndex += 1
        if (tour.routeIndex >= tour.route.length) {
          tour.phase = 'gathering'
        }
      }

      const directionLength = Math.hypot(directionX, directionZ) || 1
      const sideX = directionZ / directionLength
      const sideZ = -directionX / directionLength
      const maleTargetX = centerRef.current.x - sideX * FORMATION_SPACING / 2
      const maleTargetZ = centerRef.current.z - sideZ * FORMATION_SPACING / 2
      const femaleTargetX = centerRef.current.x + sideX * FORMATION_SPACING / 2
      const femaleTargetZ = centerRef.current.z + sideZ * FORMATION_SPACING / 2

      male.position.x = THREE.MathUtils.damp(male.position.x, maleTargetX, 12, delta)
      male.position.y = THREE.MathUtils.damp(male.position.y, centerRef.current.y, 12, delta)
      male.position.z = THREE.MathUtils.damp(male.position.z, maleTargetZ, 12, delta)
      female.position.x = THREE.MathUtils.damp(female.position.x, femaleTargetX, 12, delta)
      female.position.y = THREE.MathUtils.damp(female.position.y, centerRef.current.y, 12, delta)
      female.position.z = THREE.MathUtils.damp(female.position.z, femaleTargetZ, 12, delta)
      const heading = Math.atan2(directionX, directionZ)
      male.rotation.y = dampAngle(male.rotation.y, heading, 8, delta)
      female.rotation.y = dampAngle(female.rotation.y, heading, 8, delta)
      return
    }

    const maleTarget = {
      x: centerRef.current.x - destination.frameRightX * 0.68,
      y: centerRef.current.y,
      z: centerRef.current.z - destination.frameRightZ * 0.68,
    }
    const femaleTarget = {
      x: centerRef.current.x + destination.frameRightX * 0.68,
      y: centerRef.current.y,
      z: centerRef.current.z + destination.frameRightZ * 0.68,
    }
    const maleHeading = Math.atan2(femaleTarget.x - male.position.x, femaleTarget.z - male.position.z)
    const femaleHeading = Math.atan2(maleTarget.x - female.position.x, maleTarget.z - female.position.z)

    male.position.x = THREE.MathUtils.damp(male.position.x, maleTarget.x, 4, delta)
    male.position.y = THREE.MathUtils.damp(male.position.y, maleTarget.y, 4, delta)
    male.position.z = THREE.MathUtils.damp(male.position.z, maleTarget.z, 4, delta)
    female.position.x = THREE.MathUtils.damp(female.position.x, femaleTarget.x, 4, delta)
    female.position.y = THREE.MathUtils.damp(female.position.y, femaleTarget.y, 4, delta)
    female.position.z = THREE.MathUtils.damp(female.position.z, femaleTarget.z, 4, delta)
    male.rotation.y = dampAngle(male.rotation.y, maleHeading, 4, delta)
    female.rotation.y = dampAngle(female.rotation.y, femaleHeading, 4, delta)

    if (tour.phase === 'gathering') {
      const maleGap = Math.hypot(male.position.x - maleTarget.x, male.position.y - maleTarget.y, male.position.z - maleTarget.z)
      const femaleGap = Math.hypot(female.position.x - femaleTarget.x, female.position.y - femaleTarget.y, female.position.z - femaleTarget.z)
      const gathered = maleGap < 0.08 && femaleGap < 0.08
      if (gathered) {
        tour.phase = 'talking'
        tour.wait = 5 + Math.random() * 4
        setAnimationMode('talk')
      }
      return
    }

    if (tour.phase === 'talking') {
      tour.wait -= delta
      if (tour.wait <= 0) {
        const nextVisit = randomAccessibleDestination(
          { x: centerRef.current.x, y: centerRef.current.y, z: centerRef.current.z, floor: destination.floor },
          tour.lastFrameId,
          tour.visitedFrameIds
        )
        if (!nextVisit) {
          tour.wait = 2
          return
        }
        tour.route = nextVisit.route
        tour.routeIndex = 1
        tour.destination = nextVisit.destination
        tour.lastFrameId = nextVisit.destination.frame.id
        tour.visitedFrameIds.add(nextVisit.destination.frame.id)
        tour.phase = 'walking'
        setAnimationMode('walk')
      }
    }
  })

  return (
    <>
      <group ref={maleRef} scale={CLASSMATE_AVATAR_SCALE}>
        <VRMAvatar
          avatarType="nfcMale"
          showLoadingFallback={false}
          isMoving={animationMode === 'walk'}
          isWalking={animationMode === 'walk'}
          isTalking={animationMode === 'talk'}
        />
      </group>
      <group ref={femaleRef} scale={CLASSMATE_AVATAR_SCALE}>
        <VRMAvatar
          avatarType="nfcFemale"
          showLoadingFallback={false}
          isMoving={animationMode === 'walk'}
          isWalking={animationMode === 'walk'}
          isTalking={animationMode === 'talk'}
        />
      </group>
    </>
  )
}

export default memo(ClassmatePair)
