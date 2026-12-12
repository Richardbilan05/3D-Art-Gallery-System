import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { randomAccessibleDestination, randomNpcStart } from './ClassmatePair'
import VRMAvatar from './VRMAvatar'

const NPC_WALK_SPEED = 0.96
const PAIR_SPACING = 0.78
const PAIR_SCALE = [1.12, 1.18, 1.12]
const SOLO_SCALE = [1.1, 1.16, 1.1]
const WALK_ANIMATION = ['walk', 'walk']
const ART_WATCHING_ANIMATION = ['idle', 'lookAround']
const TALK_ANIMATION = ['talk', 'talk']

function dampAngle(current, target, smoothing, delta) {
  const difference = THREE.MathUtils.euclideanModulo(target - current + Math.PI, Math.PI * 2) - Math.PI
  return current + difference * (1 - Math.exp(-smoothing * delta))
}

function moveAlongRoute(tour, center, delta) {
  const point = tour.route?.[tour.routeIndex]
  if (!point) return true

  const dx = point.x - center.x
  const dy = point.y - center.y
  const dz = point.z - center.z
  const distance = Math.hypot(dx, dy, dz)
  const travel = Math.min(distance, NPC_WALK_SPEED * delta)

  if (distance > 0.001) {
    center.x += dx / distance * travel
    center.y += dy / distance * travel
    center.z += dz / distance * travel
  }

  if (distance <= NPC_WALK_SPEED * delta + 0.012) {
    center.x = point.x
    center.y = point.y
    center.z = point.z
    tour.routeIndex += 1
    return tour.routeIndex >= tour.route.length
  }

  return false
}

function chooseNextVisit(tour, center) {
  const nextVisit = randomAccessibleDestination(
    { x: center.x, y: center.y, z: center.z, floor: tour.destination.floor },
    tour.lastFrameId,
    tour.visitedFrameIds
  )
  if (!nextVisit) return false

  tour.route = nextVisit.route
  tour.routeIndex = 1
  tour.destination = nextVisit.destination
  tour.lastFrameId = nextVisit.destination.frame.id
  tour.visitedFrameIds.add(nextVisit.destination.frame.id)
  tour.phase = 'walking'
  return true
}

function GroupTour({ planRef, avatarTypes = ['npc02', 'npc03'], loadDelay = 6500, lively = false }) {
  const firstRef = useRef(null)
  const secondRef = useRef(null)
  const centerRef = useRef(new THREE.Vector3())
  const tourRef = useRef({ phase: 'initializing' })
  const [modes, setModesState] = useState(WALK_ANIMATION)
  const [avatarsReady, setAvatarsReady] = useState(false)
  const pairTargetsRef = useRef([new THREE.Vector3(), new THREE.Vector3()])

  useEffect(() => {
    const timer = window.setTimeout(() => setAvatarsReady(true), loadDelay)
    return () => window.clearTimeout(timer)
  }, [loadDelay])

  useLayoutEffect(() => {
    if (!firstRef.current || !secondRef.current) return undefined

    const start = randomNpcStart(planRef.current.positions, planRef.current.frameIds)
    if (!start?.firstVisit) return undefined

    const { center, firstVisit, visitedFrameIds } = start
    planRef.current.positions.push(center)
    planRef.current.frameIds.push(firstVisit.destination.frame.id)
    centerRef.current.set(center.x, center.y, center.z)
    const point = firstVisit.route[1]
    const direction = point
      ? new THREE.Vector2(point.x - center.x, point.z - center.z).normalize()
      : new THREE.Vector2(0, 1)
    const sideX = direction.y
    const sideZ = -direction.x
    firstRef.current.position.set(
      center.x - sideX * PAIR_SPACING / 2,
      center.y,
      center.z - sideZ * PAIR_SPACING / 2
    )
    secondRef.current.position.set(
      center.x + sideX * PAIR_SPACING / 2,
      center.y,
      center.z + sideZ * PAIR_SPACING / 2
    )
    tourRef.current = {
      phase: 'walking',
      route: firstVisit.route,
      routeIndex: 1,
      destination: firstVisit.destination,
      lastFrameId: firstVisit.destination.frame.id,
      visitedFrameIds,
      wait: 0,
      gestureTimer: 0,
      gestureActive: false,
    }
    visitedFrameIds.add(firstVisit.destination.frame.id)

    return () => {
      tourRef.current.route = null
    }
  }, [])

  useFrame((_, frameDelta) => {
    const first = firstRef.current
    const second = secondRef.current
    const tour = tourRef.current
    if (!first || !second || tour.phase === 'initializing' || !tour.destination) return
    const delta = Math.min(frameDelta, 0.05)
    const center = centerRef.current

    if (tour.phase === 'walking') {
      const finished = moveAlongRoute(tour, center, delta)
      if (finished) {
        tour.phase = 'observing'
        tour.wait = 50 + Math.random() * 15
        tour.gestureTimer = 0
        tour.gestureActive = false
        setModes(lively ? ['lookAround', 'looking'] : ART_WATCHING_ANIMATION)
        return
      }
      const next = tour.route?.[Math.min(tour.routeIndex, tour.route.length - 1)] ?? tour.destination
      const dx = next.x - center.x
      const dz = next.z - center.z
      const length = Math.hypot(dx, dz) || 1
      const sideX = dz / length
      const sideZ = -dx / length
      first.position.x = THREE.MathUtils.damp(first.position.x, center.x - sideX * PAIR_SPACING / 2, 12, delta)
      first.position.y = THREE.MathUtils.damp(first.position.y, center.y, 12, delta)
      first.position.z = THREE.MathUtils.damp(first.position.z, center.z - sideZ * PAIR_SPACING / 2, 12, delta)
      second.position.x = THREE.MathUtils.damp(second.position.x, center.x + sideX * PAIR_SPACING / 2, 12, delta)
      second.position.y = THREE.MathUtils.damp(second.position.y, center.y, 12, delta)
      second.position.z = THREE.MathUtils.damp(second.position.z, center.z + sideZ * PAIR_SPACING / 2, 12, delta)
      const heading = Math.atan2(dx, dz)
      first.rotation.y = dampAngle(first.rotation.y, heading, 8, delta)
      second.rotation.y = dampAngle(second.rotation.y, heading, 8, delta)

      return
    }

    const destination = tour.destination
    const frame = destination.frame
    const blend = 1 - Math.exp(-4 * delta)
    const [firstTargetVector, secondTargetVector] = pairTargetsRef.current
    firstTargetVector.set(
      center.x - destination.frameRightX * PAIR_SPACING / 2,
      center.y,
      center.z - destination.frameRightZ * PAIR_SPACING / 2
    )
    secondTargetVector.set(
      center.x + destination.frameRightX * PAIR_SPACING / 2,
      center.y,
      center.z + destination.frameRightZ * PAIR_SPACING / 2
    )
    first.position.lerp(firstTargetVector, blend)
    second.position.lerp(secondTargetVector, blend)

    const faceX = frame.position[0] - center.x
    const faceZ = frame.position[2] - center.z
    const towardArt = Math.atan2(faceX, faceZ)

    if (tour.phase === 'observing') {
      first.rotation.y = dampAngle(first.rotation.y, towardArt, 4, delta)
      second.rotation.y = dampAngle(second.rotation.y, towardArt, 4, delta)
      tour.wait -= delta
      tour.gestureTimer -= delta

      if (tour.gestureTimer <= 0) {
        if (lively && tour.gestureActive) {
          setModes(['lookAround', 'looking'])
          tour.gestureActive = false
          tour.gestureTimer = 6 + Math.random() * 5
        } else if (lively && Math.random() < 0.28) {
          const gesture = Math.random() < 0.5 ? 'clapping' : 'rallying'
          setModes(Math.random() < 0.5 ? [gesture, 'looking'] : ['lookAround', gesture])
          tour.gestureActive = true
          tour.gestureTimer = gesture === 'rallying' ? 6.4 : 1.5
        } else {
          setModes(lively
            ? (Math.random() > 0.5 ? ['lookAround', 'looking'] : ['looking', 'lookAround'])
            : (Math.random() > 0.5 ? ['idle', 'looking'] : ART_WATCHING_ANIMATION))
          tour.gestureTimer = 7 + Math.random() * 6
        }
      }
      if (tour.wait <= 0) {
        tour.phase = 'talking'
        tour.wait = 15 + Math.random() * 8
        tour.gestureTimer = 2.5 + Math.random() * 2
        tour.gestureActive = false
        setModes(TALK_ANIMATION)
      }
      return
    }

    const firstHeading = Math.atan2(second.position.x - first.position.x, second.position.z - first.position.z)
    const secondHeading = Math.atan2(first.position.x - second.position.x, first.position.z - second.position.z)
    first.rotation.y = dampAngle(first.rotation.y, firstHeading, 4, delta)
    second.rotation.y = dampAngle(second.rotation.y, secondHeading, 4, delta)
    tour.wait -= delta
    tour.gestureTimer -= delta

    if (tour.gestureTimer <= 0) {
      if (lively) {
        const choice = Math.random()
        if (choice < 0.1) {
          setModes(['reachingOut', 'shovedReaction'])
          tour.gestureTimer = 4.6
        } else if (choice < 0.23) {
          setModes(['rallying', 'talk'])
          tour.gestureTimer = 6.4
        } else if (choice < 0.4) {
          setModes(['clapping', 'talk'])
          tour.gestureTimer = 1.5
        } else if (choice < 0.58) {
          setModes(['pointing', 'talk'])
          tour.gestureTimer = 3.2
        } else {
          const speaker = Math.random() < 0.5 ? 0 : 1
          setModes(speaker === 0 ? ['laughing', 'talk'] : ['talk', 'laughing'])
          tour.gestureTimer = 4
        }
      } else {
        const speaker = Math.random() < 0.5 ? 0 : 1
        const choice = Math.random()
        const gesture = speaker === 0 && choice < 0.14
          ? 'angryPoint'
          : choice < 0.34
            ? 'laughing'
            : 'pointing'
        setModes(speaker === 0 ? [gesture, 'talk'] : ['talk', gesture])
        tour.gestureTimer = 2.8 + Math.random() * 2.4
      }
    }

    if (tour.wait <= 0) {
      if (chooseNextVisit(tour, center)) setModes(WALK_ANIMATION)
      else tour.wait = 3
    }
  })

  function setModes(nextModes) {
    setModesState((current) => current[0] === nextModes[0] && current[1] === nextModes[1]
      ? current
      : nextModes)
  }

  return (
    <>
      <group ref={firstRef} scale={PAIR_SCALE}>
        {avatarsReady && (
          <VRMAvatar
            avatarType={avatarTypes[0]}
            showLoadingFallback={false}
            isMoving={modes[0] === 'walk'}
            isWalking={modes[0] === 'walk'}
            isTalking={modes[0] === 'talk'}
            animationState={modes[0]}
          />
        )}
      </group>
      <group ref={secondRef} scale={PAIR_SCALE}>
        {avatarsReady && (
          <VRMAvatar
            avatarType={avatarTypes[1]}
            showLoadingFallback={false}
            isMoving={modes[1] === 'walk'}
            isWalking={modes[1] === 'walk'}
            isTalking={modes[1] === 'talk'}
            animationState={modes[1]}
          />
        )}
      </group>
    </>
  )
}

function SoloTour({ planRef }) {
  const rootRef = useRef(null)
  const centerRef = useRef(new THREE.Vector3())
  const tourRef = useRef({ phase: 'initializing' })
  const [mode, setMode] = useState('walk')
  const [avatarReady, setAvatarReady] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setAvatarReady(true), 13000)
    return () => window.clearTimeout(timer)
  }, [])

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return undefined

    const start = randomNpcStart(planRef.current.positions, planRef.current.frameIds)
    if (!start?.firstVisit) return undefined

    const { center, firstVisit, visitedFrameIds } = start
    planRef.current.positions.push(center)
    planRef.current.frameIds.push(firstVisit.destination.frame.id)
    centerRef.current.set(center.x, center.y, center.z)
    root.position.copy(centerRef.current)
    const nextPoint = firstVisit.route[1]
    if (nextPoint) root.rotation.y = Math.atan2(nextPoint.x - center.x, nextPoint.z - center.z)
    tourRef.current = {
      phase: 'walking',
      route: firstVisit.route,
      routeIndex: 1,
      destination: firstVisit.destination,
      lastFrameId: firstVisit.destination.frame.id,
      visitedFrameIds,
      wait: 0,
      gestureTimer: 0,
    }
    visitedFrameIds.add(firstVisit.destination.frame.id)

    return () => {
      tourRef.current.route = null
    }
  }, [])

  useFrame((_, frameDelta) => {
    const root = rootRef.current
    const tour = tourRef.current
    if (!root || tour.phase === 'initializing' || !tour.destination) return
    const delta = Math.min(frameDelta, 0.05)
    const center = centerRef.current

    if (tour.phase === 'walking') {
      const finished = moveAlongRoute(tour, center, delta)
      root.position.x = THREE.MathUtils.damp(root.position.x, center.x, 12, delta)
      root.position.y = THREE.MathUtils.damp(root.position.y, center.y, 12, delta)
      root.position.z = THREE.MathUtils.damp(root.position.z, center.z, 12, delta)
      const next = tour.route?.[Math.min(tour.routeIndex, tour.route.length - 1)] ?? tour.destination
      root.rotation.y = dampAngle(root.rotation.y, Math.atan2(next.x - center.x, next.z - center.z), 7, delta)

      if (finished) {
        tour.phase = 'observing'
        tour.wait = 43 + Math.random() * 17
        tour.gestureTimer = 0
        setMode(Math.random() > 0.5 ? 'lookAround' : 'looking')
        return
      }
      return
    }

    const destination = tour.destination
    const frame = destination.frame
    const faceArt = Math.atan2(frame.position[0] - center.x, frame.position[2] - center.z)
    root.rotation.y = dampAngle(root.rotation.y, faceArt, 4, delta)
    tour.wait -= delta
    tour.gestureTimer -= delta

    if (tour.gestureTimer <= 0) {
      const choices = ['looking', 'lookAround', 'pointing', 'looking']
      setMode(choices[Math.floor(Math.random() * choices.length)])
      tour.gestureTimer = 5 + Math.random() * 7
    }

    if (tour.wait <= 0) {
      if (chooseNextVisit(tour, center)) setMode('walk')
      else tour.wait = 3
    }
  })

  return (
    <group ref={rootRef} scale={SOLO_SCALE}>
      {avatarReady && (
        <VRMAvatar
          avatarType="npc04"
          showLoadingFallback={false}
          isMoving={mode === 'walk'}
          isWalking={mode === 'walk'}
          isTalking={mode === 'talk'}
          animationState={mode}
        />
      )}
    </group>
  )
}

function GalleryNPCs() {
  const planRef = useRef({ positions: [], frameIds: [] })

  return (
    <>
      <GroupTour planRef={planRef} />
      <SoloTour planRef={planRef} />
      <GroupTour
        planRef={planRef}
        avatarTypes={['npc05', 'npc06']}
        loadDelay={22000}
        lively
      />
    </>
  )
}

export default memo(GalleryNPCs)
