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

/** All GST state / UT codes, for printing "State Name : X, Code : NN" on invoices. */
const GST_STATE_NAMES: Record<string, string> = {
  "01": "Jammu and Kashmir", "02": "Himachal Pradesh", "03": "Punjab", "04": "Chandigarh", "05": "Uttarakhand",
  "06": "Haryana", "07": "Delhi", "08": "Rajasthan", "09": "Uttar Pradesh", "10": "Bihar", "11": "Sikkim",
  "12": "Arunachal Pradesh", "13": "Nagaland", "14": "Manipur", "15": "Mizoram", "16": "Tripura", "17": "Meghalaya",
  "18": "Assam", "19": "West Bengal", "20": "Jharkhand", "21": "Odisha", "22": "Chhattisgarh", "23": "Madhya Pradesh",
  "24": "Gujarat", "26": "Dadra and Nagar Haveli and Daman and Diu", "27": "Maharashtra", "29": "Karnataka", "30": "Goa",
  "31": "Lakshadweep", "32": "Kerala", "33": "Tamil Nadu", "34": "Puducherry", "35": "Andaman and Nicobar Islands",
  "36": "Telangana", "37": "Andhra Pradesh", "38": "Ladakh", "97": "Other Territory",
};

export function gstStateName(code: string | null | undefined): string {
  return (code && GST_STATE_NAMES[code]) || "";
}
