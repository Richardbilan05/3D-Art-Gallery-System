import { useState } from 'react'
import { resolveArtworkAssetUrl } from '../utils/artworkAssetUrl'
import './Login.css'

function AvatarOption({ avatarSrc, selected, index, label, onSelect }) {
  return (
    <div className={`avatar-option ${selected ? 'selected' : ''}`}>
      <div className="avatar-option-preview" aria-hidden="true">
        <img src={avatarSrc} alt="" draggable="false" />
      </div>
      <span className="avatar-option-index">{index}</span>
      <span className="avatar-option-copy">
        <strong>{label}</strong>
        <small>Custom VRoid character</small>
      </span>
      <span className="avatar-option-check" aria-hidden="true">&#10003;</span>
      <button
        type="button"
        className="avatar-option-select"
        onClick={onSelect}
        aria-label={`Choose ${label.toLowerCase()}`}
        aria-pressed={selected}
      />
    </div>
  )
}

function Login({ onLogin }) {
  const [displayName, setDisplayName] = useState('')
  const [avatarType, setAvatarType] = useState('male')

  const handleSubmit = (event) => {
    event.preventDefault()
    const name = displayName.trim()
    if (!name) return

    onLogin({
      id: Math.random().toString(36).slice(2, 11),
      displayName: name,
      avatarType,
    })
  }

  return (
    <div className="login-container">
      <header className="login-masthead">
        <a className="gallery-wordmark" href="#welcome" aria-label="Virtual Art Gallery home">
          <span className="wordmark-seal">
            <img src={resolveArtworkAssetUrl('/images/artworks/2B%20Logo.png')} alt="2B Broadcasting logo" />
          </span>
          <span className="wordmark-copy"><strong>VIRTUAL</strong><small>ART GALLERY</small></span>
        </a>
        <div className="masthead-note"><span className="masthead-dot" /> STUDENT EXHIBITION <span className="masthead-divider">/</span> 2026</div>
      </header>

      <main className="login-layout" id="welcome">
        <section className="login-panel" aria-labelledby="enter-title">
          <div className="panel-heading">
            <div className="section-kicker"><span>01</span> YOUR VISIT BEGINS HERE</div>
            <h1 id="enter-title">Step into the gallery</h1>
            <p>Choose your avatar and a name for your visit.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="displayName">DISPLAY NAME</label>
              <input
                type="text"
                id="displayName"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Enter your Name"
                maxLength={20}
                autoComplete="nickname"
                required
              />
              <small className="field-hint">This appears above your avatar in the gallery.</small>
            </div>

            <fieldset className="avatar-picker">
              <legend>CHOOSE YOUR AVATAR</legend>
              <div className="avatar-selection" role="group" aria-label="Choose a gallery avatar">
                <AvatarOption
                  avatarSrc="/images/login%20avatars/male%20login%20avatar%20.jpg"
                  selected={avatarType === 'male'}
                  index="01"
                  label="Male avatar"
                  onSelect={() => setAvatarType('male')}
                />
                <AvatarOption
                  avatarSrc="/images/login%20avatars/female%20login%20avatar.jpg"
                  selected={avatarType === 'female'}
                  index="02"
                  label="Female avatar"
                  onSelect={() => setAvatarType('female')}
                />
              </div>
            </fieldset>

            <button type="submit" className="enter-button">
              <span>Enter the exhibition</span><span className="enter-arrow" aria-hidden="true">&#8599;</span>
            </button>
            <p className="privacy-note"><span aria-hidden="true">&#10022;</span> Your avatar and name can be seen by other gallery visitors.</p>
          </form>

          <section className="explore-guide" aria-labelledby="explore-title">
            <h2 id="explore-title">How to explore</h2>
            <div className="control-guide-grid">
              <div className="control-guide-card">
                <h3>DESKTOP</h3>
                <ul>
                  <li><kbd>W A S D</kbd> or arrows <span>Move</span></li>
                  <li><kbd>SPACE</kbd> <span>Jump</span></li>
                  <li>Click the gallery, then move mouse <span>Look</span></li>
                  <li><kbd>R</kbd> View nearby artwork <kbd>ENTER</kbd> Send chat</li>
                </ul>
              </div>
              <div className="control-guide-card">
                <h3>PHONE / TABLET</h3>
                <ul>
                  <li>Virtual joystick <span>Move</span></li>
                  <li>Drag the view <span>Look</span></li>
                  <li>Tap an artwork <span>View collection</span></li>
                  <li>Use the jump and chat controls</li>
                </ul>
              </div>
            </div>
            <p className="guide-footnote">Switch between first and third person from inside the gallery.</p>
          </section>

          <div className="panel-footer"><span>VIRTUAL ART GALLERY</span><span>TAKE YOUR TIME <b>&middot;</b> LOOK CLOSER</span></div>
        </section>
      </main>
    </div>
  )
}

export default Login
