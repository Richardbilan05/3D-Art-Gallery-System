import { Canvas } from '@react-three/fiber'
import { PointerLockControls } from '@react-three/drei'
import { useState, useEffect, useRef, useCallback } from 'react'
import { io } from 'socket.io-client'
import GalleryRoom from './GalleryRoom'
import OtherPlayer from './OtherPlayer'
import VisitorCharacter from './VisitorCharacter'
import ChatUI from './ChatUI'
import MobileControls from './MobileControls'
import './Gallery.css'

// Use the deployed Socket.IO endpoint in production while keeping the local
// development server as the fallback.
const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001')

const detectTouchDevice = () => {
  if (typeof window === 'undefined') return false
  const touchPoints = navigator.maxTouchPoints || navigator.msMaxTouchPoints || 0
  const hasPointerMediaQuery = typeof window.matchMedia === 'function'
  const coarsePointer = hasPointerMediaQuery && window.matchMedia('(pointer: coarse)').matches
  // A touchscreen laptop can still have a fine mouse pointer. Keep the
  // desktop controls in that case; switch to the touch layout when the
  // primary pointer is coarse or the touch surface is tablet-sized.
  const compactTouchSurface = !hasPointerMediaQuery && touchPoints > 0 && Math.min(window.innerWidth, window.innerHeight) < 900
  return Boolean(coarsePointer || compactTouchSurface)
}

function Gallery({ user, onLogout }) {
  const [players, setPlayers] = useState({})
  const [chatMessages, setChatMessages] = useState([])
  const [myPosition, setMyPosition] = useState([0, 1.8, 5])
  const [myCharacterState, setMyCharacterState] = useState({
    rotationY: 0,
    isMoving: false,
    isJumping: false,
  })
  const [isTouchDevice, setIsTouchDevice] = useState(detectTouchDevice)
  const [thirdPerson, setThirdPerson] = useState(false)
  const [galleryLightsOn, setGalleryLightsOn] = useState(true)
  const [sceneReady, setSceneReady] = useState(false)
  const [nearbyLightSwitch, setNearbyLightSwitch] = useState(false)
  const [activeArtworkId, setActiveArtworkId] = useState(null)
  const inputRef = useRef({
    moveX: 0,
    moveY: 0,
    lookDeltaX: 0,
    lookDeltaY: 0,
    jumpRequested: false,
    tapX: 0,
    tapY: 0,
    tapRequested: false,
  })
  const pendingLocalMessagesRef = useRef(new Map())

  const handleArtworkCandidate = useCallback((artworkId) => {
    setActiveArtworkId(artworkId)
  }, [])

  const toggleGalleryLights = useCallback(() => {
    setGalleryLightsOn((lightsOn) => !lightsOn)
  }, [])

  const handleSceneReady = useCallback(() => {
    setSceneReady(true)
  }, [])

  const latestLocalChatMessage = [...chatMessages]
    .reverse()
    .find((message) => message.playerId === user.id || message.playerId === socket.id)

  useEffect(() => {
    if (activeArtworkId && document.pointerLockElement) {
      document.exitPointerLock?.()
    }
  }, [activeArtworkId])

  useEffect(() => {
    const updateDeviceMode = () => setIsTouchDevice(detectTouchDevice())
    const pointerQuery = window.matchMedia?.('(pointer: coarse)')

    window.addEventListener('resize', updateDeviceMode)
    window.addEventListener('orientationchange', updateDeviceMode)
    pointerQuery?.addEventListener?.('change', updateDeviceMode)
    // Safari versions that predate MediaQueryList.addEventListener.
    pointerQuery?.addListener?.(updateDeviceMode)

    return () => {
      window.removeEventListener('resize', updateDeviceMode)
      window.removeEventListener('orientationchange', updateDeviceMode)
      pointerQuery?.removeEventListener?.('change', updateDeviceMode)
      pointerQuery?.removeListener?.(updateDeviceMode)
    }
  }, [])

  useEffect(() => {
    const joinGallery = () => {
      socket.emit('join', user)
    }
    const handlePlayers = (playersData) => {
      setPlayers(playersData)
    }
    const handlePlayerJoined = (player) => {
      setPlayers(prev => ({ ...prev, [player.id]: player }))
    }
    const handlePlayerMoved = ({ id, position, rotationY, isMoving, isJumping }) => {
      setPlayers(prev => ({
        ...prev,
        [id]: prev[id]
          ? { ...prev[id], position, rotationY, isMoving, isJumping }
          : prev[id]
      }))
    }
    const handlePlayerLeft = (playerId) => {
      setPlayers(prev => {
        const newPlayers = { ...prev }
        delete newPlayers[playerId]
        return newPlayers
      })
    }
    const handleChatMessage = ({ playerId, message, playerName }) => {
      if (playerId === socket.id) {
        const pendingCount = pendingLocalMessagesRef.current.get(message) ?? 0
        if (pendingCount > 0) {
          if (pendingCount === 1) pendingLocalMessagesRef.current.delete(message)
          else pendingLocalMessagesRef.current.set(message, pendingCount - 1)
          return
        }
      }

      setChatMessages(prev => [...prev, { playerId, message, playerName, timestamp: Date.now() }])
      setTimeout(() => {
        setChatMessages(prev => prev.filter(msg => Date.now() - msg.timestamp < 5000))
      }, 5000)
    }

    socket.on('connect', joinGallery)
    socket.on('players', handlePlayers)
    socket.on('playerJoined', handlePlayerJoined)
    socket.on('playerMoved', handlePlayerMoved)
    socket.on('playerLeft', handlePlayerLeft)
    socket.on('chatMessage', handleChatMessage)

    if (socket.connected) {
      joinGallery()
    } else {
      socket.connect()
    }

    return () => {
      socket.emit('leave')
      socket.off('connect', joinGallery)
      socket.off('players', handlePlayers)
      socket.off('playerJoined', handlePlayerJoined)
      socket.off('playerMoved', handlePlayerMoved)
      socket.off('playerLeft', handlePlayerLeft)
      socket.off('chatMessage', handleChatMessage)
      socket.disconnect()
    }
  }, [user])

  const handleSendMessage = (message) => {
    const trimmedMessage = message.trim()
    if (trimmedMessage) {
      const pendingCount = pendingLocalMessagesRef.current.get(trimmedMessage) ?? 0
      pendingLocalMessagesRef.current.set(trimmedMessage, pendingCount + 1)

      const timestamp = Date.now()
      setChatMessages(prev => [
        ...prev,
        {
          playerId: socket.id || user.id,
          message: trimmedMessage,
          playerName: user.displayName,
          timestamp,
        },
      ])
      setTimeout(() => {
        setChatMessages(prev => prev.filter(msg => Date.now() - msg.timestamp < 5000))
        const remaining = pendingLocalMessagesRef.current.get(trimmedMessage) ?? 0
        if (remaining <= 1) pendingLocalMessagesRef.current.delete(trimmedMessage)
        else pendingLocalMessagesRef.current.set(trimmedMessage, remaining - 1)
      }, 5000)

      socket.emit('chatMessage', trimmedMessage)
    }
  }

  const handleMove = (position, characterState = {}) => {
    setMyPosition(position)
    setMyCharacterState(characterState)
    socket.emit('move', { position, ...characterState })
  }

  return (
    <div className={`gallery-container${activeArtworkId ? ' frame-collection-open' : ''}`}>
      <button className="logout-button" onClick={onLogout}>Exit Gallery</button>
      <button
        type="button"
        className="third-person-button"
        aria-pressed={thirdPerson}
        onClick={() => setThirdPerson((current) => !current)}
      >
        {thirdPerson ? '1st Person' : '3rd Person'}
      </button>

      <Canvas shadows camera={{ position: [0, 1.8, 5], fov: 75 }}>
        {/* Soft global fill stays on so the galleries never go black. */}
        <ambientLight intensity={galleryLightsOn ? 0.68 : 0.24} color="#fffaf2" />
        <hemisphereLight args={['#fffdf8', '#d8d0c3', galleryLightsOn ? 0.28 : 0.1]} />
        <pointLight position={[0, 4, 0]} intensity={galleryLightsOn ? 0.65 : 0} color="#fffaf2" />
        <pointLight position={[15, 3, 0]} intensity={galleryLightsOn ? 0.52 : 0} color="#fff7ed" />
        <pointLight position={[-15, 3, 0]} intensity={galleryLightsOn ? 0.52 : 0} color="#fff7ed" />
        <pointLight position={[0, 3, 15]} intensity={galleryLightsOn ? 0.52 : 0} color="#fff7ed" />
        <pointLight position={[0, 3, -15]} intensity={galleryLightsOn ? 0.52 : 0} color="#fff7ed" />
        
        <GalleryRoom
          onPositionChange={handleMove}
          inputRef={inputRef}
          touchEnabled={isTouchDevice}
          thirdPerson={thirdPerson}
          galleryLightsOn={galleryLightsOn}
          activeArtworkId={activeArtworkId}
          onToggleGalleryLights={toggleGalleryLights}
          onLightSwitchCandidate={setNearbyLightSwitch}
          onArtworkCandidate={handleArtworkCandidate}
          onReady={handleSceneReady}
        />

        {thirdPerson && (
          <VisitorCharacter
            isLocal
            player={{
              id: user.id,
              displayName: user.displayName,
              avatarType: user.avatarType,
              position: myPosition,
              ...myCharacterState,
            }}
            chatMessage={latestLocalChatMessage}
          />
        )}
        
        {Object.entries(players).map(([id, player]) => (
          id !== socket.id && (
            <OtherPlayer
              key={id}
              player={player}
              chatMessage={[...chatMessages].reverse().find((message) => message.playerId === id)}
            />
          )
        ))}
        
        {!isTouchDevice && !activeArtworkId && (
          <PointerLockControls selector=".gallery-container canvas" />
        )}
      </Canvas>

      {isTouchDevice && <MobileControls inputRef={inputRef} />}

      {nearbyLightSwitch && !activeArtworkId && (
        <div className="artwork-interaction-prompt light-switch-prompt" role="status">
          {isTouchDevice
            ? `Tap the switch to turn area lights ${galleryLightsOn ? 'off' : 'on'}`
            : `Press R to turn area lights ${galleryLightsOn ? 'off' : 'on'}`}
        </div>
      )}

      <ChatUI messages={chatMessages} onSendMessage={handleSendMessage} mobile={isTouchDevice} />

      {!sceneReady && (
        <div className="gallery-loading-screen" role="status" aria-live="polite">
          <div className="gallery-loading-card">
            <div className="gallery-loading-spinner" aria-hidden="true" />
            <div className="gallery-loading-title">Opening Gallery</div>
            <div className="gallery-loading-subtitle">Preparing the artwork and exhibition rooms...</div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Gallery
