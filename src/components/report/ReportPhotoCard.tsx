import React from 'react'
import { Camera, RotateCcw } from 'lucide-react'
import { Card } from '../ui/Card'

interface ReportPhotoCardProps {
  image: string | null
  onImageChange: (image: string | null) => void
}

export function ReportPhotoCard({ image, onImageChange }: ReportPhotoCardProps): React.JSX.Element {
  const inputRef = React.useRef<HTMLInputElement>(null)

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') onImageChange(reader.result)
    }
    reader.onerror = () => onImageChange(null)
    reader.readAsDataURL(file)
  }

  return (
    <Card className="report-card report-photo-card" aria-labelledby="photo-title">
      <div className="report-photo-heading">
        <div className="report-icon-tile" aria-hidden="true">
          <Camera />
        </div>
        <div>
          <h2 id="photo-title">Fénykép hozzáadása</h2>
          <p>Készíts éles képet, az állatról</p>
        </div>
      </div>
      {image ? (
        <img className="report-photo-preview" src={image} alt="A bejelentéshez kiválasztott állatfotó" />
      ) : null}
      <input
        ref={inputRef}
        className="report-visually-hidden"
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleImageChange}
      />
      <button className="report-primary-button" type="button" onClick={() => inputRef.current?.click()}>
        {image ? <RotateCcw aria-hidden="true" /> : <Camera aria-hidden="true" />}
        {image ? 'Új fotó készítése' : 'Fotózás'}
      </button>
    </Card>
  )
}
