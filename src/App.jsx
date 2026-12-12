import { Component, lazy, Suspense, useState } from 'react'
import Login from './components/Login'

const Gallery = lazy(() => import('./components/Gallery'))

class GalleryLoadBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return (
        <main className="app-load-message" role="alert">
          <h1>The gallery could not be opened.</h1>
          <p>Refresh the page and try again.</p>
        </main>
      )
    }

    return this.props.children
  }
}

function App() {
  const [user, setUser] = useState(null)

  const handleLogin = (userData) => {
    setUser(userData)
  }

  return (
    <div>
      {user ? (
        <GalleryLoadBoundary>
          <Suspense fallback={<main className="app-load-message">Opening the gallery…</main>}>
            <Gallery user={user} onLogout={() => setUser(null)} />
          </Suspense>
        </GalleryLoadBoundary>
      ) : <Login onLogin={handleLogin} />}
    </div>
  )
}

export default App
