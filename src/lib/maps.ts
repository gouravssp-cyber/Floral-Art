/** Coordinates saved with a delivery address when the customer drops a pin on the map. */
export type GeoPoint = { lat: number; lng: number };

/** Rough area centres so the checkout map opens near the customer before they drop a pin. */
export function areaCentre(stateCode: string, pincode?: string): GeoPoint {
  if (stateCode === "06" || /^12[12]/.test(pincode ?? "")) return { lat: 28.4595, lng: 77.0266 }; // Gurugram
  if (stateCode === "09" || /^201/.test(pincode ?? "")) return { lat: 28.5355, lng: 77.391 }; // Noida
  return { lat: 28.6139, lng: 77.209 }; // New Delhi
}

/**
 * Link that opens Google Maps turn-by-turn directions to the drop point (the Maps app on phones).
 * Uses the exact pin when the customer set one, otherwise the written address.
 */
export function directionsUrl(addr: { lat?: number; lng?: number; line1: string; line2?: string; city: string; pincode: string }) {
  const destination =
    typeof addr.lat === "number" && typeof addr.lng === "number"
      ? `${addr.lat},${addr.lng}`
      : [addr.line1, addr.line2, addr.city, addr.pincode].filter(Boolean).join(", ");
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}&travelmode=driving`;
}

export const hasPin = (a: { lat?: number; lng?: number }) => typeof a.lat === "number" && typeof a.lng === "number";
