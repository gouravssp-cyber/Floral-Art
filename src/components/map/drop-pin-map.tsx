"use client";

import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export type LatLng = { lat: number; lng: number };

/** Brand-coloured pin drawn with CSS/SVG (Leaflet's default PNG icons break with bundlers). */
const pinIcon = L.divIcon({
  className: "",
  html: `<svg width="34" height="44" viewBox="0 0 34 44" aria-hidden="true"><path d="M17 0C7.6 0 0 7.4 0 16.6 0 29 17 44 17 44s17-15 17-27.4C34 7.4 26.4 0 17 0z" style="fill:var(--color-primary)" stroke="white" stroke-width="2"/><circle cx="17" cy="16.5" r="6" fill="white"/></svg>`,
  iconSize: [34, 44],
  iconAnchor: [17, 44],
});

function ClickToPlace({ onPick }: { onPick: (p: LatLng) => void }) {
  useMapEvents({ click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

/** Moves the map when the pin or the suggested area changes from outside (saved address, "my location"). */
function FlyTo({ to, zoom }: { to: LatLng; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([to.lat, to.lng], Math.max(map.getZoom(), zoom));
  }, [map, to.lat, to.lng, zoom]);
  return null;
}

type Props = { value: LatLng | null; onChange: (p: LatLng) => void; center: LatLng };

/** Tap the map or drag the pin to mark the exact drop point. OpenStreetMap tiles (no API key). */
export default function DropPinMap({ value, onChange, center }: Props) {
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const round = (p: LatLng) => ({ lat: Math.round(p.lat * 1e6) / 1e6, lng: Math.round(p.lng * 1e6) / 1e6 });
  const pick = (p: LatLng) => onChange(round(p));

  const markerHandlers = useMemo(
    () => ({ dragend: (e: L.DragEndEvent) => pick((e.target as L.Marker).getLatLng()) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `pick` only wraps the latest onChange
    [onChange],
  );

  function useMyLocation() {
    if (!navigator.geolocation) return setGeoError("Your browser can't share location. Tap the map instead.");
    setLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        pick({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        setLocating(false);
        setGeoError("Couldn't get your location. Tap the map to place the pin.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  return (
    <div className="space-y-2">
      <div className="relative h-64 overflow-hidden rounded-lg border border-border sm:h-72">
        <MapContainer center={[center.lat, center.lng]} zoom={value ? 17 : 12} scrollWheelZoom={false} className="h-full w-full" attributionControl>
          <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' maxZoom={19} />
          <ClickToPlace onPick={pick} />
          <FlyTo to={value ?? center} zoom={value ? 17 : 12} />
          {value && <Marker position={[value.lat, value.lng]} icon={pinIcon} draggable eventHandlers={markerHandlers} />}
        </MapContainer>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <button type="button" onClick={useMyLocation} disabled={locating} className="rounded-full border border-primary/60 px-4 py-2 font-medium text-primary hover:bg-primary hover:text-primary-foreground disabled:opacity-60">
          {locating ? "Finding you…" : "Use my current location"}
        </button>
        <span className="text-muted-foreground">{value ? "Pin set — drag it to adjust." : "Tap the map where the flowers should be delivered."}</span>
      </div>
      {geoError && <p className="text-sm text-destructive">{geoError}</p>}
    </div>
  );
}
