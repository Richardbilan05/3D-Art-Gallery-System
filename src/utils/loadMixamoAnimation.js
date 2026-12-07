import * as THREE from 'three'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import { mixamoVRMRigMap } from './mixamoVRMRigMap'

const animationFiles = [
  { name: 'idle', url: '/animation/Idle.fbx' },
  { name: 'walk', url: '/animation/Walking.fbx' },
  { name: 'run', url: '/animation/Slow%20Run.fbx' },
  { name: 'jump', url: '/animation/Jump.fbx' },
]

const optionalAnimationSources = new Map()

// FBX rigs and clips are parsed once, then retargeted independently per VRM.
let animationSourcesPromise

function loadAnimationSources() {
  if (!animationSourcesPromise) {
    const loader = new FBXLoader()
    animationSourcesPromise = Promise.all(animationFiles.map(async ({ name, url }) => {
      const asset = await loader.loadAsync(url)
      asset.updateMatrixWorld(true)
      const clip = THREE.AnimationClip.findByName(asset.animations, 'mixamo.com') ??
        asset.animations.find((candidate) => candidate.tracks.length > 0)

      if (!clip || !asset.getObjectByName('mixamorigHips')) {
        throw new Error(`The ${name} FBX must contain a Mixamo humanoid rig and animation clip.`)
      }

      return { name, asset, clip }
    })).catch((error) => {
      animationSourcesPromise = null
      throw error
    })
  }

  return animationSourcesPromise
}

function loadOptionalAnimationSource(url) {
  if (!optionalAnimationSources.has(url)) {
    const loader = new FBXLoader()
    const sourcePromise = loader.loadAsync(url).then((asset) => {
      asset.updateMatrixWorld(true)
      const clip = THREE.AnimationClip.findByName(asset.animations, 'mixamo.com') ??
        asset.animations.find((candidate) => candidate.tracks.length > 0)

      if (!clip || !asset.getObjectByName('mixamorigHips')) {
        throw new Error(`The animation at ${url} must contain a Mixamo humanoid rig and animation clip.`)
      }

      return { asset, clip }
    }).catch((error) => {
      optionalAnimationSources.delete(url)
      throw error
    })
    optionalAnimationSources.set(url, sourcePromise)
  }

  return optionalAnimationSources.get(url)
}

function retargetClip({ name, asset, clip }, vrm) {
  const convertedTracks = []
  const isVrm0 = vrm.meta?.metaVersion === '0'
  const restRotationInverse = new THREE.Quaternion()
  const parentRestWorldRotation = new THREE.Quaternion()
  const convertedRotation = new THREE.Quaternion()

  clip.tracks.forEach((track) => {
    const [mixamoBoneName, propertyName] = track.name.split('.')
    const vrmBoneName = mixamoVRMRigMap[mixamoBoneName]
    const vrmNode = vrmBoneName ? vrm.humanoid.getNormalizedBoneNode(vrmBoneName) : null
    const mixamoNode = asset.getObjectByName(mixamoBoneName)

    if (!vrmNode || !mixamoNode || !propertyName) return

    const targetTrack = `${vrmNode.name}.${propertyName}`
    mixamoNode.getWorldQuaternion(restRotationInverse).invert()
    mixamoNode.parent?.getWorldQuaternion(parentRestWorldRotation)

    if (track instanceof THREE.QuaternionKeyframeTrack) {
      const values = Array.from(track.values)
      for (let offset = 0; offset < values.length; offset += 4) {
        convertedRotation.fromArray(values, offset)
          .premultiply(parentRestWorldRotation)
          .multiply(restRotationInverse)

        values[offset] = isVrm0 ? -convertedRotation.x : convertedRotation.x
        values[offset + 1] = convertedRotation.y
        values[offset + 2] = isVrm0 ? -convertedRotation.z : convertedRotation.z
        values[offset + 3] = convertedRotation.w
      }
      convertedTracks.push(new THREE.QuaternionKeyframeTrack(targetTrack, track.times, values))
    }
  })

  return new THREE.AnimationClip(name, clip.duration, convertedTracks)
}

export async function loadMixamoAnimationSet(vrm, {
  talkingAnimationUrl,
  extraAnimationUrls = {},
  includeRunJump = true,
} = {}) {
  const sources = await loadAnimationSources()
  const coreSources = includeRunJump
    ? sources
    : sources.filter((source) => source.name === 'idle' || source.name === 'walk')
  const clips = Object.fromEntries(coreSources.map((source) => [source.name, retargetClip(source, vrm)]))

  if (talkingAnimationUrl) {
    try {
      const talkingSource = await loadOptionalAnimationSource(talkingAnimationUrl)
      const talkingClip = retargetClip({ ...talkingSource, name: 'talk' }, vrm)
      if (talkingClip.tracks.length > 0) clips.talk = talkingClip
      else console.warn(`The talking animation at ${talkingAnimationUrl} has no tracks compatible with this VRM.`)
    } catch (error) {
      // Keep the customized avatar usable if its optional conversation clip
      // cannot be loaded or retargeted.
      console.warn(`Could not load the optional talking animation at ${talkingAnimationUrl}.`, error)
    }
  }

  for (const [name, url] of Object.entries(extraAnimationUrls)) {
    try {
      const source = await loadOptionalAnimationSource(url)
      const animationClip = retargetClip({ ...source, name }, vrm)
      if (animationClip.tracks.length > 0) clips[name] = animationClip
      else console.warn(`The animation at ${url} has no tracks compatible with this VRM.`)
    } catch (error) {
      console.warn(`Could not load the optional ${name} animation at ${url}.`, error)
    }
  }

  return clips
}
