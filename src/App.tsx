import React, { useEffect, useState } from 'react'
import { ReloadPrompt } from './components/ReloadPrompt'
import { MapView } from './components/ui/MapView'
import { ReportPage } from './components/report/ReportPage'
import { ClipboardList, Map, PawPrint, Settings, UserRound } from 'lucide-react'

type Page = 'map' | 'report' | 'settings' | 'profile'

export function App(): React.JSX.Element {
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null)
  const [locationError, setLocationError] = useState<string | null>(null)
  const [locationRequest, setLocationRequest] = useState(0)
  const [activePage, setActivePage] = useState<Page>('map')

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError('A böngésző nem támogatja a helymeghatározást.')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
        setLocationError(null)
      },
      (error) => {
        setLocationError(error.message || 'Nem sikerült lekérni a helyzetet.')
      },
      { enableHighAccuracy: false, timeout: 30000, maximumAge: 300000 },
    )
  }, [locationRequest])

  return (
    <div className="map-app">
      <main className="map-main">
        {activePage === 'map' && userLocation ? (
          <MapView userLocation={userLocation} />
        ) : activePage === 'map' ? (
          <div className="map-loading" role="status">
            <PawPrint aria-hidden="true" />
            <strong>Helyzet lekérése...</strong>
            {locationError && (
              <>
                <span>{locationError}</span>
                <button
                  type="button"
                  onClick={() => {
                    setLocationError(null)
                    setLocationRequest((request) => request + 1)
                  }}
                >
                  Újrapróbálás
                </button>
              </>
            )}
          </div>
        ) : activePage === 'report' ? (
          <ReportPage userLocation={userLocation} onSubmitted={() => setActivePage('map')} />
        ) : (
          <section className="app-page" aria-labelledby="placeholder-title">
            <div className="app-page-card">
              <p className="app-page-eyebrow">Vigyázó Mancsok</p>
              <h1 id="placeholder-title">
                {activePage === 'settings' ? 'Beállítások' : 'Profil'}
              </h1>
              <p className="app-page-intro">Ez az oldal hamarosan elkészül.</p>
            </div>
          </section>
        )}
      </main>

      <nav className="map-bottom-nav" aria-label="Fő navigáció">
        <button
          className={`map-nav-item ${activePage === 'map' ? 'is-active' : ''}`}
          type="button"
          onClick={() => setActivePage('map')}
          aria-current={activePage === 'map' ? 'page' : undefined}
        >
          <Map aria-hidden="true" />
          <span>Térkép</span>
        </button>
        <button
          className={`map-nav-item ${activePage === 'report' ? 'is-active' : ''}`}
          type="button"
          onClick={() => {
            setActivePage('report')
          }}
          aria-current={activePage === 'report' ? 'page' : undefined}
        >
          <ClipboardList aria-hidden="true" />
          <span>Bejelentés</span>
        </button>
        <button
          className={`map-nav-item ${activePage === 'settings' ? 'is-active' : ''}`}
          type="button"
          onClick={() => setActivePage('settings')}
          aria-current={activePage === 'settings' ? 'page' : undefined}
        >
          <Settings aria-hidden="true" />
          <span>Beállítások</span>
        </button>
        <button
          className={`map-nav-item ${activePage === 'profile' ? 'is-active' : ''}`}
          type="button"
          onClick={() => setActivePage('profile')}
          aria-current={activePage === 'profile' ? 'page' : undefined}
        >
          <UserRound aria-hidden="true" />
          <span>Profil</span>
        </button>
      </nav>

      {/* PWA Update / Offline Toast */}
      <ReloadPrompt />
    </div>
  )
}

export default App
