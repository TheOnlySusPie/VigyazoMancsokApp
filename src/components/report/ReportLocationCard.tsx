import React from 'react'
import { Crosshair, MapPin } from 'lucide-react'
import { Card } from '../ui/Card'

interface ReportLocationCardProps {
  location: { latitude: number; longitude: number } | null
  onEdit: () => void
}

export function ReportLocationCard({ location, onEdit }: ReportLocationCardProps): React.JSX.Element {
  return (
    <Card className="report-card report-location-card" aria-labelledby="location-title">
      <div className="report-icon-tile report-icon-tile-small" aria-hidden="true">
        <Crosshair />
      </div>
      <div className="report-location-copy">
        <h2 id="location-title">GPS-hely rögzítve</h2>
        <p>
          {location ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}` : 'Helyzet lekérése...'}
        </p>
      </div>
      <button className="report-text-button" type="button" onClick={onEdit}>
        Módosít
      </button>
      <p className="report-location-meta">
        <MapPin aria-hidden="true" />
        Pontosság: automatikusan frissítve
      </p>
    </Card>
  )
}
