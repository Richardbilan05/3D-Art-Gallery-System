import { Component, useEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard, RoundedBox, Text } from '@react-three/drei'
import * as THREE from 'three'
import VRMAvatar from './VRMAvatar'

const CHARACTER_EYE_HEIGHT = 1.8
const VISITOR_AVATAR_SCALE = [1.08, 1.14, 1.08]
const CHAT_BUBBLE_TTL_MS = 3_000

function truncateChatMessage(message, maxChars = 28) {
  const text = String(message ?? '').trim().replace(/\s+/g, ' ')
  if (text.length <= maxChars) return text

  const shortened = text
    .slice(0, maxChars - 3)
    .replace(/\s+\S*$/, '')
    .trim()

  return `${shortened || text.slice(0, maxChars - 3)}...`
}

function dampAngle(current, target, smoothing, delta) {
  const difference = THREE.MathUtils.euclideanModulo(target - current + Math.PI, Math.PI * 2) - Math.PI
  return current + difference * (1 - Math.exp(-smoothing * delta))
}

function CharacterFallback() {
  return (
    <group>
      <mesh castShadow position={[0, 0.98, 0]}>
        <capsuleGeometry args={[0.24, 0.48, 4, 8]} />
        <meshStandardMaterial color="#477da8" roughness={0.82} />
      </mesh>
      <mesh castShadow position={[0, 1.62, 0]}>
        <sphereGeometry args={[0.23, 12, 10]} />
        <meshStandardMaterial color="#d2a183" roughness={0.85} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} castShadow position={[side * 0.13, 0.34, 0]}>
          <capsuleGeometry args={[0.095, 0.42, 3, 6]} />
          <meshStandardMaterial color="#26354d" roughness={0.9} />
        </mesh>
      ))}
    </group>
  )
}

class AvatarErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.error('The VRM avatar could not render; using the gallery fallback character.', error)
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}

function VisitorCharacter({ player, chatMessage, isLocal = false, visible = true }) {
  const groupRef = useRef()
  const positionInitialized = useRef(false)
  const lastTargetPosition = useRef(new THREE.Vector3())
  const hasLastTargetPosition = useRef(false)
  const relocationBlendRemaining = useRef(0)
  const [isChatBubbleVisible, setIsChatBubbleVisible] = useState(false)
  const chatBubbleText = chatMessage ? truncateChatMessage(chatMessage.message) : ''

  useEffect(() => {
    if (!chatMessage) {
      setIsChatBubbleVisible(false)
      return undefined
    }

    setIsChatBubbleVisible(true)
    const timeoutId = window.setTimeout(() => setIsChatBubbleVisible(false), CHAT_BUBBLE_TTL_MS)
    return () => window.clearTimeout(timeoutId)
  }, [chatMessage?.playerId, chatMessage?.timestamp, chatMessage?.message])

  useFrame((_, delta) => {
    if (!groupRef.current) return

    const [x = 0, eyeY = CHARACTER_EYE_HEIGHT, z = 0] = player?.position ?? []
    const targetY = eyeY - CHARACTER_EYE_HEIGHT
    if (hasLastTargetPosition.current) {
      const dx = x - lastTargetPosition.current.x
      const dy = targetY - lastTargetPosition.current.y
      const dz = z - lastTargetPosition.current.z
      // Large position corrections (such as a respawn) get a longer glide;
      // ordinary movement stays tightly synced to the player's controls.
      if (isLocal && dx * dx + dy * dy + dz * dz > 4) {
        relocationBlendRemaining.current = 0.45
      }
    }
    lastTargetPosition.current.set(x, targetY, z)
    hasLastTargetPosition.current = true

    if (!positionInitialized.current) {
      groupRef.current.position.set(x, targetY, z)
      positionInitialized.current = true
    } else {
      const relocating = relocationBlendRemaining.current > 0
      const positionSmoothing = isLocal ? (relocating ? 8 : 30) : 12
      groupRef.current.position.x = THREE.MathUtils.damp(groupRef.current.position.x, x, positionSmoothing, delta)
      groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, targetY, positionSmoothing, delta)
      groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, z, positionSmoothing, delta)
    }

    const targetRotation = Number.isFinite(player?.rotationY) ? player.rotationY : groupRef.current.rotation.y
    const rotationSmoothing = isLocal && relocationBlendRemaining.current > 0 ? 8 : 14
    groupRef.current.rotation.y = dampAngle(groupRef.current.rotation.y, targetRotation, rotationSmoothing, delta)
    relocationBlendRemaining.current = Math.max(0, relocationBlendRemaining.current - delta)

  })

  return (
    <group
      ref={groupRef}
      visible={visible}
      name={isLocal ? 'local-visitor-character' : `visitor-${player?.id ?? 'unknown'}`}
    >
      <group scale={VISITOR_AVATAR_SCALE}>
        <AvatarErrorBoundary fallback={<CharacterFallback />}>
          <VRMAvatar
            avatarType={player?.avatarType}
            active={visible}
            isMoving={Boolean(player?.isMoving)}
            isJumping={Boolean(player?.isJumping)}
          />
        </AvatarErrorBoundary>
      </group>

      <Billboard position={[0, 2.16, 0]} follow>
        <Text
          fontSize={0.15}
          color="white"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000"
        >
          {player?.displayName ?? ''}
        </Text>
      </Billboard>

      {chatMessage && isChatBubbleVisible && (
        <Billboard position={[0, 2.49, 0]} follow>
          <RoundedBox args={[1.8, 0.3, 0.04]} radius={0.055} smoothness={4} position={[0, 0, -0.02]}>
            <meshBasicMaterial color="white" transparent opacity={0.94} side={THREE.DoubleSide} />
          </RoundedBox>
          <Text
            position={[0, 0, 0.02]}
            fontSize={0.105}
            color="black"
            anchorX="center"
            anchorY="middle"
            maxWidth={1.58}
            whiteSpace="nowrap"
            textAlign="center"
          >
            {chatBubbleText}
          </Text>
        </Billboard>
      )}
    </group>
  )
}

export default VisitorCharacter
