import React, { useState } from 'react'
import { Cat, Dog, PawPrint, ShieldCheck, Send } from 'lucide-react'
import { ReportChoiceGroup } from './ReportChoiceGroup'
import { ReportLocationCard } from './ReportLocationCard'
import { ReportPhotoCard } from './ReportPhotoCard'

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

  return (
    <section className="report-page" aria-labelledby="report-title">
      <header className="report-header">
        <p className="report-brand">VIGYÁZÓ MANCSOK</p>
        <h1 id="report-title">Új bejelentés</h1>
        <p>Segíts egy fényképpel és pontos hellyel</p>
      </header>

      <form
        className="report-content"
        onSubmit={(event) => {
          event.preventDefault()
          onSubmitted()
        }}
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

        <button className="report-submit-button" type="submit">
          <Send aria-hidden="true" />
          Bejelentés beküldése
        </button>
      </form>
    </section>
  )
}
