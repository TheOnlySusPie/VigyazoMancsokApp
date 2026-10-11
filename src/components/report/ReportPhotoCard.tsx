import React from 'react'
import { Camera, RotateCcw } from 'lucide-react'
import { Card } from '../ui/Card'

const MAX_IMAGE_SIZE = 800

// A Firestore dokumentumok 1 MB-osak lehetnek, ezért a képet kicsinyítjük és tömörítjük.
function resizeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      const scale = Math.min(1, MAX_IMAGE_SIZE / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      const context = canvas.getContext('2d')
      if (!context) {
        reject(new Error('A kép feldolgozása nem sikerült.'))
        return
      }
      context.drawImage(img, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.7))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('A kép betöltése nem sikerült.'))
    }
    img.src = url
  })
}

interface ReportPhotoCardProps {
  image: string | null
  onImageChange: (image: string | null) => void
}

export function ReportPhotoCard({ image, onImageChange }: ReportPhotoCardProps): React.JSX.Element {
  const inputRef = React.useRef<HTMLInputElement>(null)

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    resizeImage(file).then(onImageChange).catch(() => onImageChange(null))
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
