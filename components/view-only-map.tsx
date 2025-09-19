"use client"

import { useEffect, useRef, useState } from "react"
import { Loader } from "@googlemaps/js-api-loader"

interface ViewOnlyMapProps {
  center: [number, number]
  zoom: number
  selectedLocation: {
    lat: number
    lng: number
    range: number
  }
}

export default function ViewOnlyMap({
  center,
  zoom,
  selectedLocation
}: ViewOnlyMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const [marker, setMarker] = useState<google.maps.Marker | null>(null)
  const [circle, setCircle] = useState<google.maps.Circle | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  // Initialize Google Maps
  useEffect(() => {
    const loader = new Loader({
      apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY as string,
      version: "weekly",
      libraries: ["places"],
      region: 'ID',
      language: 'id'
    })

    loader.load().then(async () => {
      if (mapRef.current && !map) {
        const newMap = new google.maps.Map(mapRef.current, {
          center: { lat: center[0], lng: center[1] },
          zoom: zoom,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          zoomControl: true,
          zoomControlOptions: {
            position: google.maps.ControlPosition.RIGHT_CENTER
          }
        })

        setMap(newMap)
        setIsLoaded(true)
      }
    }).catch(error => {
      console.error("Google Maps API failed to load:", error)
    })
  }, [])

  // Update marker and circle when selectedLocation changes
  useEffect(() => {
    if (!map || !isLoaded || !selectedLocation) return

    // Clear existing marker and circle
    if (marker) {
      marker.setMap(null)
    }
    if (circle) {
      circle.setMap(null)
    }

    // Create new marker (non-draggable for view-only)
    const newMarker = new google.maps.Marker({
      position: { lat: selectedLocation.lat, lng: selectedLocation.lng },
      map: map,
      draggable: false, // Disable dragging for view-only
      title: "Lokasi Presensi"
    })

    setMarker(newMarker)

    // Create new circle (non-editable for view-only)
    const newCircle = new google.maps.Circle({
      strokeColor: "#2563eb",
      strokeOpacity: 0.8,
      strokeWeight: 2,
      fillColor: "#3b82f6",
      fillOpacity: 0.2,
      map: map,
      center: { lat: selectedLocation.lat, lng: selectedLocation.lng },
      radius: selectedLocation.range, // Already in meters
      editable: false, // Disable editing for view-only
    })

    setCircle(newCircle)

    // Center map on the location
    map.setCenter({ lat: selectedLocation.lat, lng: selectedLocation.lng })

    // Cleanup function
    return () => {
      newMarker.setMap(null)
      newCircle.setMap(null)
    }
  }, [map, isLoaded, selectedLocation])

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full" />
    </div>
  )
} 