import { useState, useRef, useEffect } from 'react'
import './ChatUI.css'

function ChatUI({ messages, onSendMessage, mobile = false }) {
  const [input, setInput] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const chatMessagesRef = useRef(null)
  const shouldStickToBottomRef = useRef(true)

  useEffect(() => {
    const container = chatMessagesRef.current
    if (shouldStickToBottomRef.current && container) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' })
    }
  }, [messages])

  const handleMessagesScroll = (event) => {
    const container = event.currentTarget
    const distanceToBottom = container.scrollHeight - container.scrollTop - container.clientHeight
    shouldStickToBottomRef.current = distanceToBottom < 40
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (input.trim()) {
      onSendMessage(input)
      setInput('')
    }
  }

  return (
    <>
      {mobile && (
        <button
          type="button"
          className={`mobile-chat-toggle ${isOpen ? 'mobile-chat-toggle-hidden' : ''}`}
          aria-label="Open chat"
          aria-expanded={isOpen}
          onClick={() => {
            setIsCollapsed(false)
            setIsOpen(true)
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5.5A3.5 3.5 0 0 1 8.5 2h7A3.5 3.5 0 0 1 19 5.5v5A3.5 3.5 0 0 1 15.5 14H11l-4.2 3v-3.3A3.5 3.5 0 0 1 5 10.5v-5Z" />
            <path d="M9 7.5h6M9 10.5h4" />
          </svg>
        </button>
      )}

      <div
        className={`chat-ui ${mobile ? 'chat-ui-mobile' : ''} ${mobile && !isOpen ? 'mobile-closed' : 'mobile-open'}${isCollapsed ? ' chat-ui-collapsed' : ''}`}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <div className="chat-header">
          <span>Gallery chat</span>
          <div className="chat-header-actions">
            <button
              type="button"
              className={`chat-collapse-button${isCollapsed ? ' is-collapsed' : ''}`}
              aria-label={isCollapsed ? 'Expand chat' : 'Minimize chat'}
              aria-expanded={!isCollapsed}
              title={isCollapsed ? 'Expand chat' : 'Minimize chat'}
              onClick={() => setIsCollapsed((collapsed) => !collapsed)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            {mobile && (
              <button
                type="button"
                className="chat-close-button"
                aria-label="Close chat"
                onClick={() => setIsOpen(false)}
              >
                X
              </button>
            )}
          </div>
        </div>
      <div ref={chatMessagesRef} className="chat-messages" onScroll={handleMessagesScroll}>
        {messages.length === 0 && (
          <div className="chat-placeholder">
            Press Enter to send a message
          </div>
        )}
        {messages.map((msg, index) => (
          <div key={index} className="chat-message">
            <span className="message-sender">{msg.playerName}:</span>
            <span className="message-text">{msg.message}</span>
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="chat-input">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          maxLength={100}
        />
        <button type="submit">Send</button>
      </form>
      </div>
    </>
  )
}

export default ChatUI
