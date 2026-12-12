import { useEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm'
import { loadMixamoAnimationSet } from '../utils/loadMixamoAnimation'

const AVATAR_URLS = {
  male: '/avatars/Male.vrm',
  female: '/avatars/Female.vrm',
  nfcMale: '/avatars/NFC%20male%20student.vrm',
  nfcFemale: '/avatars/NFC%20STUDENT%20GIRL.vrm',
  npc02: '/avatars/NPC%2002.vrm',
  npc03: '/avatars/NPC%2003.vrm',
  npc04: '/avatars/NPC%2004.vrm',
  npc05: '/avatars/npc%2005.vrm',
  npc06: '/avatars/NPC%2006.vrm',
}

const TALKING_ANIMATION_URLS = {
  nfcMale: '/animation/Talking.fbx',
  nfcFemale: '/animation/Talking%20NFC%20girl.fbx',
  npc02: '/animation/Talking.fbx',
  npc03: '/animation/Talking%20NFC%20girl.fbx',
  npc04: '/animation/Talking.fbx',
  npc05: '/animation/Talking.fbx',
  npc06: '/animation/Talking%20NFC%20girl.fbx',
}

const EXTRA_ANIMATION_URLS = {
  npc02: {
    pointing: '/animation/Pointing.fbx',
    angryPoint: '/animation/Angry%20Point.fbx',
    laughing: '/animation/Laughing.fbx',
  },
  npc03: {
    lookAround: '/animation/Look%20Around.fbx',
    looking: '/animation/Looking.fbx',
    pointing: '/animation/Pointing.fbx',
    laughing: '/animation/Laughing.fbx',
  },
  npc04: {
    lookAround: '/animation/Look%20Around.fbx',
    looking: '/animation/Looking.fbx',
    pointing: '/animation/Pointing.fbx',
  },
  npc05: {
    lookAround: '/animation/Look%20Around.fbx',
    looking: '/animation/Looking.fbx',
    pointing: '/animation/Pointing.fbx',
    laughing: '/animation/Laughing.fbx',
    clapping: '/animation/Clapping.fbx',
    rallying: '/animation/Rallying.fbx',
    reachingOut: '/animation/Reaching%20Out.fbx',
  },
  npc06: {
    lookAround: '/animation/Look%20Around.fbx',
    looking: '/animation/Looking.fbx',
    pointing: '/animation/Pointing.fbx',
    laughing: '/animation/Laughing.fbx',
    clapping: '/animation/Clapping.fbx',
    rallying: '/animation/Rallying.fbx',
    shovedReaction: '/animation/Shoved%20Reaction%20With%20Spin.fbx',
  },
}

const AVATAR_HEIGHT = 1.86
const ANIMATION_BLEND_SECONDS = 0.22
const ONE_SHOT_ANIMATIONS = new Set([
  'jump', 'angryPoint', 'pointing', 'clapping', 'rallying', 'reachingOut', 'shovedReaction',
])

const FALLBACK_COLORS = {
  male: { shirt: '#3d8de8', accent: '#8bc8ff', pants: '#26354d', hair: '#2b1b16' },
  female: { shirt: '#c65382', accent: '#f4a8c8', pants: '#5b304b', hair: '#3a211b' },
  nfcMale: { shirt: '#3d8de8', accent: '#8bc8ff', pants: '#26354d', hair: '#2b1b16' },
  nfcFemale: { shirt: '#c65382', accent: '#f4a8c8', pants: '#5b304b', hair: '#3a211b' },
}

function LoadingFallback({ avatarType }) {
  const colors = FALLBACK_COLORS[avatarType] ?? FALLBACK_COLORS.male

  return (
    <group>
      <mesh castShadow position={[0, 0.98, 0]}>
        <boxGeometry args={[0.52, 0.72, 0.34]} />
        <meshStandardMaterial color={colors.shirt} roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[0.38, 0.16, 0.3]} />
        <meshStandardMaterial color={colors.accent} roughness={0.72} />
      </mesh>
      <mesh castShadow position={[0, 1.62, 0]}>
        <sphereGeometry args={[0.25, 16, 12]} />
        <meshStandardMaterial color="#f1bd98" roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0, 1.73, -0.035]}>
        <sphereGeometry args={[0.255, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
        <meshStandardMaterial color={colors.hair} roughness={0.9} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.13, 0, 0]}>
          <mesh castShadow position={[0, 0.32, 0]}>
            <boxGeometry args={[0.19, 0.58, 0.2]} />
            <meshStandardMaterial color={colors.pants} roughness={0.82} />
          </mesh>
          <mesh castShadow position={[0, 0.07, 0.08]}>
            <boxGeometry args={[0.22, 0.14, 0.36]} />
            <meshStandardMaterial color="#171d2a" roughness={0.9} />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={side} castShadow position={[side * 0.34, 0.93, 0]}>
          <boxGeometry args={[0.16, 0.55, 0.17]} />
          <meshStandardMaterial color={colors.shirt} roughness={0.75} />
        </mesh>
      ))}
    </group>
  )
}

function createActionBundle(vrm, clips) {
  const mixer = new THREE.AnimationMixer(vrm.scene)
  const actionClips = { ...clips }
  const actions = Object.fromEntries(Object.entries(actionClips).map(([name, clip]) => {
    const action = mixer.clipAction(clip)
    if (name === 'run') action.timeScale = 1
    if (name === 'walk') action.timeScale = 0.9
    if (ONE_SHOT_ANIMATIONS.has(name)) {
      action.setLoop(THREE.LoopOnce, 1)
      action.clampWhenFinished = true
    } else {
      action.setLoop(THREE.LoopRepeat, Infinity)
    }
    return [name, action]
  }))

  return { vrm, mixer, actions, activeAction: null, activeName: null }
}

function transitionAction(bundle, nextName) {
  if (!bundle || bundle.activeName === nextName) return
  const nextAction = bundle.actions[nextName]
  if (!nextAction) return

  const previousAction = bundle.activeAction
  nextAction.reset()
  nextAction.enabled = true
  nextAction.play()
  if (previousAction) {
    nextAction.crossFadeFrom(previousAction, ANIMATION_BLEND_SECONDS, false)
  } else {
    nextAction.fadeIn(ANIMATION_BLEND_SECONDS)
  }

  bundle.activeAction = nextAction
  bundle.activeName = nextName
}

function VRMAvatar({
  avatarType = 'male',
  showLoadingFallback = true,
  active = true,
  isMoving = false,
  isJumping = false,
  isWalking = false,
  isTalking = false,
  animationState = null,
  skipWhenDistant = false,
}) {
  const [avatarBundle, setAvatarBundle] = useState(null)
  const bundleRef = useRef(null)
  const animationPositionRef = useRef(new THREE.Vector3())
  const safeAvatarType = AVATAR_URLS[avatarType] ? avatarType : 'male'
  const talkingAnimationUrl = TALKING_ANIMATION_URLS[safeAvatarType]
  const extraAnimationUrls = EXTRA_ANIMATION_URLS[safeAvatarType]

  useEffect(() => {
    let cancelled = false
    let loadedVrm = null
    let createdBundle = null

    setAvatarBundle(null)

    const load = async () => {
      try {
        const loader = new GLTFLoader()
        loader.register((parser) => new VRMLoaderPlugin(parser))
        const gltf = await loader.loadAsync(AVATAR_URLS[safeAvatarType])

        const vrm = gltf.userData.vrm
        if (!vrm) throw new Error(`No VRM humanoid was found in ${AVATAR_URLS[safeAvatarType]}`)
        if (cancelled) {
          VRMUtils.deepDispose(vrm.scene)
          return
        }
        loadedVrm = vrm

        VRMUtils.rotateVRM0(vrm)
        VRMUtils.removeUnnecessaryVertices(gltf.scene)
        VRMUtils.combineSkeletons(gltf.scene)
        VRMUtils.combineMorphs(vrm)

        const unscaledBounds = new THREE.Box3().setFromObject(vrm.scene)
        const unscaledHeight = Math.max(unscaledBounds.getSize(new THREE.Vector3()).y, 0.01)
        vrm.scene.scale.setScalar(AVATAR_HEIGHT / unscaledHeight)
        const scaledBounds = new THREE.Box3().setFromObject(vrm.scene)
        const modelCenter = scaledBounds.getCenter(new THREE.Vector3())
        vrm.scene.position.x -= modelCenter.x
        vrm.scene.position.z -= modelCenter.z
        vrm.scene.position.y -= scaledBounds.min.y
        vrm.scene.updateMatrixWorld(true)

        vrm.scene.traverse((object) => {
          if (object.isMesh) object.castShadow = true
        })

        let retargetedClips = {}
        try {
          retargetedClips = await loadMixamoAnimationSet(vrm, {
            talkingAnimationUrl,
            extraAnimationUrls,
            includeRunJump: !safeAvatarType.startsWith('npc'),
          })
        } catch (error) {
          // Keep the custom VRM visible if an animation file is temporarily
          // unavailable; animation assets should never replace it with a
          // generic placeholder character.
          console.warn(`Could not load animations for the ${safeAvatarType} VRM avatar.`, error)
        }
        if (cancelled) return

        const bundle = createActionBundle(vrm, retargetedClips)
        createdBundle = bundle
        bundleRef.current = bundle
        setAvatarBundle(bundle)
      } catch (error) {
        console.error(`Could not load the ${safeAvatarType} VRM avatar.`, error)
        if (loadedVrm) {
          VRMUtils.deepDispose(loadedVrm.scene)
          loadedVrm = null
        }
      }
    }

    load()
    return () => {
      cancelled = true
      const bundle = bundleRef.current
      if (createdBundle && bundle === createdBundle) {
        bundle.mixer.stopAllAction()
        bundleRef.current = null
      }
      if (loadedVrm) {
        VRMUtils.deepDispose(loadedVrm.scene)
        loadedVrm = null
      }
    }
  }, [safeAvatarType, talkingAnimationUrl])

  useEffect(() => {
    if (!avatarBundle) return
    const nextName = isWalking && avatarBundle.actions.walk
      ? 'walk'
      : animationState && avatarBundle.actions[animationState]
        ? animationState
        : isTalking && avatarBundle.actions.talk
          ? 'talk'
          : isJumping
            ? 'jump'
            : isMoving
              ? (isWalking ? 'walk' : 'run')
              : 'idle'
    transitionAction(avatarBundle, nextName)
  }, [avatarBundle, animationState, isJumping, isMoving, isTalking, isWalking])

  useFrame((state, frameDelta) => {
    const bundle = bundleRef.current
    if (!bundle || !active) return
    if (skipWhenDistant) {
      bundle.vrm.scene.getWorldPosition(animationPositionRef.current)
      if (animationPositionRef.current.distanceToSquared(state.camera.position) > 42 * 42) return
    }
    try {
      const delta = Math.min(frameDelta, 0.05)
      bundle.mixer.update(delta)
      bundle.vrm.update(delta)
    } catch (error) {
      // A bad animation track should not take down the entire R3F canvas.
      console.error('VRM animation update failed; keeping the gallery active.', error)
      bundle.mixer.stopAllAction()
      bundleRef.current = null
    }
  })

  if (!avatarBundle) {
    return showLoadingFallback ? <LoadingFallback avatarType={safeAvatarType} /> : null
  }
  return <primitive object={avatarBundle.vrm.scene} dispose={null} />
}

export default VRMAvatar
