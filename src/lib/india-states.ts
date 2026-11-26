/** GST state codes for the areas Floral Art currently serves (Delhi NCR). Extend when new zones open. */
export const SERVED_STATES = [
  { code: "07", name: "Delhi" },
  { code: "06", name: "Haryana" },
  { code: "09", name: "Uttar Pradesh" },
] as const;

/** Best guess of state from an NCR pincode (customer can still change it). */
export function stateFromPincode(pincode: string): (typeof SERVED_STATES)[number] | undefined {
  if (/^11/.test(pincode)) return SERVED_STATES[0]; // Delhi 11xxxx
  if (/^1[23]/.test(pincode)) return SERVED_STATES[1]; // Haryana 12xxxx–13xxxx
  if (/^2[0-8]/.test(pincode)) return SERVED_STATES[2]; // Uttar Pradesh 20xxxx–28xxxx
  return undefined;
}
