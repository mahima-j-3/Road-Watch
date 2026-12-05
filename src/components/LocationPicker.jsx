
import React, { useEffect, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap
} from 'react-leaflet'

import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const markerIcon = L.divIcon({
  className: 'roadwatch-marker',
  html: '<div class="marker-dot"></div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12]
})

// Detect clicks on the map
function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(event) {
      onLocationSelect([
        event.latlng.lat,
        event.latlng.lng
      ])
    }
  })

  return null
}

// Move the map when GPS or a new pin is selected
function MapCenter({ position }) {
  const map = useMap()

  useEffect(() => {
    if (position) {
      map.flyTo(position, 16)
    }
  }, [position, map])

  return null
}

export default function LocationPicker({
  coordinates,
  onLocationChange
}) {
  const [gpsMessage, setGpsMessage] = useState('')

  const defaultPosition = [20.5937, 78.9629]

  function getCurrentLocation() {
    if (!navigator.geolocation) {
      setGpsMessage(
        'Geolocation is not supported by your browser.'
      )
      return
    }

    setGpsMessage('Detecting your location...')

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude
        const lng = position.coords.longitude

        onLocationChange([lat, lng])

        setGpsMessage(
          'Current location detected successfully.'
        )
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setGpsMessage(
            'Location permission denied. Select a pin on the map instead.'
          )
        } else {
          setGpsMessage(
            'Unable to detect location. Please select a map pin.'
          )
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000
      }
    )
  }

  return (
    <div className="location-picker">

      <div className="location-heading">
        <h3>Select Report Location</h3>
        <p>
          Detect your location or click anywhere on the map.
        </p>
      </div>

      <button
        type="button"
        className="secondary-btn"
        onClick={getCurrentLocation}
      >
        ⌖ Use My Current Location
      </button>

      {gpsMessage && (
        <p className="gps-message">
          {gpsMessage}
        </p>
      )}

      <div className="map-container">
        <MapContainer
          center={coordinates || defaultPosition}
          zoom={coordinates ? 16 : 5}
          scrollWheelZoom={true}
          style={{
            height: '350px',
            width: '100%'
          }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapClickHandler
            onLocationSelect={onLocationChange}
          />

          <MapCenter position={coordinates} />

          {coordinates && (
            <Marker
              position={coordinates}
              icon={markerIcon}
            />
          )}
        </MapContainer>
      </div>

      {coordinates ? (
        <div className="coordinate-box">

          <h4>Selected Coordinates</h4>

          <p>
            <strong>Latitude:</strong>{' '}
            {coordinates[0].toFixed(6)}
          </p>

          <p>
            <strong>Longitude:</strong>{' '}
            {coordinates[1].toFixed(6)}
          </p>

          <button
            type="button"
            className="clear-location"
            onClick={() => onLocationChange(null)}
          >
            Clear selected location
          </button>

        </div>
      ) : (
        <p className="map-hint">
          No location selected. Click on the map to drop a pin.
        </p>
      )}

    </div>
  )
}
