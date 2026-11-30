import React, { useState } from 'react'
import { Cat, Dog, PawPrint, ShieldCheck, Send } from 'lucide-react'
import { ReportChoiceGroup } from './ReportChoiceGroup'
import { ReportLocationCard } from './ReportLocationCard'
import { ReportPhotoCard } from './ReportPhotoCard'
import { createAnimalReport } from '../../services/reportService'

type PetType = 'dog' | 'cat' | 'other'
type PetStatus = 'healthy' | 'injured' | 'danger'

interface ReportPageProps {
  userLocation: { latitude: number; longitude: number } | null
  onSubmitted: () => void
}

export function ReportPage({ userLocation, onSubmitted }: ReportPageProps): React.JSX.Element {
  const [location, setLocation] = useState(userLocation)
  const [photo, setPhoto] = useState<string | null>(null)
  const [petType, setPetType] = useState<PetType>('dog')
  const [status, setStatus] = useState<PetStatus>('healthy')
  const [description, setDescription] = useState('')
  const [isSubmitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const handleSubmit = async (event: React.SubmitEvent) => {
    event.preventDefault()

    if (!location) {
      setSubmitError('A helymeghatározás szükséges a bejelentéshez.')
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      await createAnimalReport({
        petType,
        status,
        description,
        photoUrl: photo,
        location,
      })

      onSubmitted()
    } catch (error) {
      console.error('Nem sikerült menteni a bejelentést:', error)
      const code = typeof error === 'object' && error !== null && 'code' in error ? error.code : null
      if (code === 'auth/operation-not-allowed') {
        setSubmitError('A névtelen bejelentkezés nincs engedélyezve a Firebase projektben.')
      } else if (code === 'auth/configuration-not-found') {
        setSubmitError('A Firebase Authentication nincs beállítva. Ellenőrizd a Firebase projektet és engedélyezd a névtelen bejelentkezést.')
      } else if (code === 'auth/unauthorized-domain') {
        setSubmitError('Ez a domain nincs engedélyezve a Firebase hitelesítésben.')
      } else if (code === 'auth/invalid-api-key' || code === 'auth/api-key-not-valid') {
        setSubmitError('Érvénytelen Firebase API-kulcs. Ellenőrizd az alkalmazás beállításait.')
      } else if (code === 'permission-denied') {
        setSubmitError('A Firestore biztonsági szabályai nem engedélyezik a bejelentés mentését.')
      } else {
        setSubmitError('A bejelentést nem sikerült elküldeni. Próbáld újra.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="report-page" aria-labelledby="report-title">
      <header className="report-header">
        <p className="report-brand">VIGYÁZÓ MANCSOK</p>
        <h1 id="report-title">Új bejelentés</h1>
        <p>Segíts egy fényképpel és pontos hellyel</p>
      </header>

      <form
        className="report-content"
        onSubmit={handleSubmit}
      >
        <ReportPhotoCard image={photo} onImageChange={setPhoto} />
        <ReportLocationCard
          location={location}
          onEdit={() => {
            if (!navigator.geolocation) return
            navigator.geolocation.getCurrentPosition(({ coords }) => {
              setLocation({ latitude: coords.latitude, longitude: coords.longitude })
            })
          }}
        />

        <ReportChoiceGroup
          title="MILYEN ÁLLATOT LÁTTÁL?"
          name="pet-type"
          value={petType}
          onChange={setPetType}
          choices={[
            { value: 'dog', label: 'Kutya', icon: <Dog aria-hidden="true" /> },
            { value: 'cat', label: 'Macska', icon: <Cat aria-hidden="true" /> },
            { value: 'other', label: 'Egyéb', icon: <PawPrint aria-hidden="true" /> },
          ]}
        />

        <ReportChoiceGroup
          title="ÁLLAPOT ÉS SÜRGŐSSÉG"
          name="status"
          value={status}
          onChange={setStatus}
          tone="status"
          choices={[
            { value: 'healthy', label: 'Jól van' },
            { value: 'injured', label: 'Sérült' },
            { value: 'danger', label: 'Veszélyben' },
          ]}
        />

        <label className="report-description">
          <span>RÖVID LEÍRÁS</span>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={2}
            placeholder="Barátságos, barna nyakörv van rajta..."
          />
        </label>

        <p className="report-privacy">
          <ShieldCheck aria-hidden="true" />
          A pontos helyet csak az állat mentésében részt vevők kapják meg.
        </p>

        {submitError && (
          <p className="report-error" role="alert">
            {submitError}
          </p>
        )}

        <button className="report-submit-button" type="submit" disabled={isSubmitting}>
          <Send aria-hidden="true" />
          {isSubmitting ? 'Küldés...' : 'Bejelentés beküldése'}
        </button>
      </form>
    </section>
  )
}
