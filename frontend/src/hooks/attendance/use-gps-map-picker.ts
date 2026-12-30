import {
  GPS_COORDINATE_PRECISION,
  MAP_INITIAL_CENTER,
  MAP_INITIAL_ZOOM,
  OSM_MAX_ZOOM,
  OSM_TILE_ATTRIBUTION,
  OSM_TILE_LAYER_URL,
  SELECTED_GPS_ZOOM,
} from "@/config/map.config"

import { useCallback, useEffect, useRef, useState } from "react"

import L from "leaflet"

const PICKER_MARKER_ICON = L.divIcon({
  className: "gps-map-pin",
  html: "<span></span>",
  iconSize: [28, 28],
  iconAnchor: [14, 14],
})

/** Input coordinates, geofence radius, and selection callback for `useGpsMapPicker`. */
export interface IUseGpsMapPickerOptions {
  lat?: number
  lng?: number
  radiusMeters?: number
  onChange: (location: { lat: number; lng: number }) => void
}

/** Rounds a geographic coordinate to the configured GPS decimal precision. */
function roundCoordinate(value: number): number {
  return Number(value.toFixed(GPS_COORDINATE_PRECISION))
}

/** Returns the initial Leaflet map center, falling back to the default HQ coordinate. */
function getMapCenter(lat?: number, lng?: number): { lat: number; lng: number } {
  return lat != null && lng != null ? { lat, lng } : MAP_INITIAL_CENTER
}

/**
 * Manages the Leaflet map lifecycle, marker/geofence circle overlays, click-to-pick
 * coordinate emission, and browser geolocation lookup for `GpsMapPicker`.
 *
 * @param options - Current GPS coordinates, optional geofence radius in meters, and `onChange` handler.
 * @returns Container ref, geolocation support/loading flags, and `useCurrentLocation` callback.
 */
export function useGpsMapPicker({ lat, lng, radiusMeters, onChange }: IUseGpsMapPickerOptions) {
  const mapElementRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)
  const circleRef = useRef<L.Circle | null>(null)
  const initialCenterRef = useRef(getMapCenter(lat, lng))
  const initialZoomRef = useRef(lat != null && lng != null ? SELECTED_GPS_ZOOM : MAP_INITIAL_ZOOM)
  const onChangeRef = useRef(onChange)
  const [isLocating, setIsLocating] = useState(false)
  const canUseGeolocation = typeof navigator !== "undefined" && "geolocation" in navigator

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    const mapElement = mapElementRef.current
    if (!mapElement || mapRef.current) return

    const map = L.map(mapElement, {
      center: initialCenterRef.current,
      zoom: initialZoomRef.current,
      zoomControl: true,
    })

    L.tileLayer(OSM_TILE_LAYER_URL, {
      attribution: OSM_TILE_ATTRIBUTION,
      maxZoom: OSM_MAX_ZOOM,
    }).addTo(map)

    map.on("click", (event) => {
      onChangeRef.current({
        lat: roundCoordinate(event.latlng.lat),
        lng: roundCoordinate(event.latlng.lng),
      })
    })

    mapRef.current = map
    window.setTimeout(() => map.invalidateSize(), 0)

    return () => {
      map.remove()
      mapRef.current = null
      markerRef.current = null
      circleRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || lat == null || lng == null) return

    const point = L.latLng(lat, lng)

    if (!markerRef.current) {
      markerRef.current = L.marker(point, { icon: PICKER_MARKER_ICON }).addTo(map)
    } else {
      markerRef.current.setLatLng(point)
    }

    if (radiusMeters && radiusMeters > 0) {
      if (!circleRef.current) {
        circleRef.current = L.circle(point, {
          className: "gps-map-radius",
          radius: radiusMeters,
        }).addTo(map)
      } else {
        circleRef.current.setLatLng(point)
        circleRef.current.setRadius(radiusMeters)
      }
    } else if (circleRef.current) {
      circleRef.current.remove()
      circleRef.current = null
    }

    map.setView(point, Math.max(map.getZoom(), SELECTED_GPS_ZOOM))
  }, [lat, lng, radiusMeters])

  const useCurrentLocation = useCallback(() => {
    if (!canUseGeolocation) return

    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false)
        onChangeRef.current({
          lat: roundCoordinate(position.coords.latitude),
          lng: roundCoordinate(position.coords.longitude),
        })
      },
      () => {
        setIsLocating(false)
      },
      { enableHighAccuracy: true },
    )
  }, [canUseGeolocation])

  return {
    mapElementRef,
    isLocating,
    canUseGeolocation,
    useCurrentLocation,
  }
}
