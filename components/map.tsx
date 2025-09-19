"use client"

import { useEffect, useRef, useState } from "react"
import { Loader } from "@googlemaps/js-api-loader"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

interface MapProps {
  center: [number, number]
  zoom: number
  onMapClick?: (lat: number, lng: number) => void
  selectedLocation?: {
    lat: number
    lng: number
    range: number
  }
  onRadiusChange?: (radius: number) => void
}

export default function Map({
  center,
  zoom,
  onMapClick,
  selectedLocation,
  onRadiusChange
}: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const [marker, setMarker] = useState<google.maps.Marker | null>(null)
  const [circle, setCircle] = useState<google.maps.Circle | null>(null)
  const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null)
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

        // Add click listener to map
        if (onMapClick) {
          newMap.addListener("click", (e: google.maps.MapMouseEvent) => {
            if (e.latLng) {
              const lat = e.latLng.lat()
              const lng = e.latLng.lng()
              onMapClick(lat, lng)
            }
          })
        }

        // Initialize autocomplete
        if (searchInputRef.current) {
          const autocomplete = new google.maps.places.Autocomplete(searchInputRef.current, {
            types: ['geocode', 'establishment'],
            fields: ['geometry', 'name', 'formatted_address'],
            componentRestrictions: { country: 'id' }
          })

          setAutocomplete(autocomplete)

          // Listen for place selection
          autocomplete.addListener("place_changed", () => {
            const place = autocomplete.getPlace()

            if (!place.geometry?.location) return

            // Set map center to the selected place
            newMap.setCenter(place.geometry.location)
            newMap.setZoom(15)

            // Update marker and trigger click event
            if (onMapClick) {
              onMapClick(
                place.geometry.location.lat(),
                place.geometry.location.lng()
              )
            }
          })
        }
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

    // Create new marker
    const newMarker = new google.maps.Marker({
      position: { lat: selectedLocation.lat, lng: selectedLocation.lng },
      map: map,
      draggable: true,
      title: "Lokasi Presensi"
    })

    // Add drag listener to marker
    if (onMapClick) {
      newMarker.addListener("dragend", () => {
        const position = newMarker.getPosition()
        if (position) {
          onMapClick(position.lat(), position.lng())
        }
      })
    }

    setMarker(newMarker)

    // Create new circle
    const newCircle = new google.maps.Circle({
      strokeColor: "#2563eb",
      strokeOpacity: 0.8,
      strokeWeight: 2,
      fillColor: "#3b82f6",
      fillOpacity: 0.2,
      map: map,
      center: { lat: selectedLocation.lat, lng: selectedLocation.lng },
      radius: selectedLocation.range, // Already in meters
      editable: true,
    })

    // Add radius change listener
    if (onRadiusChange) {
      newCircle.addListener("radius_changed", () => {
        onRadiusChange(newCircle.getRadius())
      })
    }

    setCircle(newCircle)

    // Center map on the new location
    map.setCenter({ lat: selectedLocation.lat, lng: selectedLocation.lng })

    // Cleanup function
    return () => {
      newMarker.setMap(null)
      newCircle.setMap(null)
    }
  }, [map, isLoaded, selectedLocation, onMapClick, onRadiusChange])

  // Add radius control
  useEffect(() => {
    if (!map || !isLoaded || !selectedLocation || !onRadiusChange) return

    // Remove existing radius control
    const existingControls = map.controls[google.maps.ControlPosition.TOP_RIGHT]
    for (let i = 0; i < existingControls.getLength(); i++) {
      const control = existingControls.getAt(i)
      if (control && control.className === 'radius-control') {
        existingControls.removeAt(i)
        break
      }
    }

    // Create radius control
    const radiusControlDiv = document.createElement("div")
    radiusControlDiv.className = "radius-control"
    radiusControlDiv.style.cssText = `
      background-color: white;
      padding: 12px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      margin: 10px;
      min-width: 200px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    `

            radiusControlDiv.innerHTML = `
          <div>
            <label style="display: block; font-size: 12px; font-weight: 600; color: #374151; margin-bottom: 8px;">
              Radius (meter)
            </label>
            <input
              type="range"
              min="25"
              max="200"
              step="25"
              value="${selectedLocation.range}"
              style="width: 100%; margin: 8px 0; cursor: pointer;"
            />
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 12px; color: #6B7280;">25m</span>
              <span style="font-size: 14px; font-weight: 600; color: #2563eb;">
                ${selectedLocation.range}m
              </span>
              <span style="font-size: 12px; color: #6B7280;">200m</span>
            </div>
          </div>
        `

    map.controls[google.maps.ControlPosition.TOP_RIGHT].push(radiusControlDiv)

    // Add event listener to range input
    const rangeInput = radiusControlDiv.querySelector("input") as HTMLInputElement
    if (rangeInput) {
      rangeInput.addEventListener("input", (e) => {
        const value = parseInt((e.target as HTMLInputElement).value)
        if (circle) {
          circle.setRadius(value)
        }
        onRadiusChange(value)
        
        // Update display
        const displaySpan = radiusControlDiv.querySelector("span:nth-child(2)")
        if (displaySpan) {
          displaySpan.textContent = `${value}m`
        }
      })
    }
  }, [map, isLoaded, selectedLocation, onRadiusChange])

  return (
    <div className="relative w-full h-full">
      <div className="absolute top-4 left-4 z-10 w-64">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            ref={searchInputRef}
            type="text"
            placeholder="Cari lokasi..."
            className="w-full pl-8 bg-white shadow-sm"
          />
        </div>
      </div>
      <div ref={mapRef} className="w-full h-full" />
    </div>
  )
}
