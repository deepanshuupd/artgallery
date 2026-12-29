import type { indianStates } from "./checkout";

type State = (typeof indianStates)[number];

/**
 * The state a PIN code belongs to, to save the shopper a long list. Only prefixes that
 * sit in one state are listed; shared ones (such as 160 around Chandigarh, or 244 and
 * 262 on the UP and Uttarakhand border) are left for the shopper to choose. It fills
 * the field in and never locks it. Longest prefix first.
 */
const prefixes: [State, string][] = [
  ["Uttarakhand", "2460 2461 2462 2463 2464 2476 248 249 2625 263"],
  ["Goa", "403"], ["Sikkim", "737"], ["Andaman and Nicobar Islands", "744"], ["Ladakh", "194"],
  ["Delhi", "11"], ["Haryana", "12 13"], ["Punjab", "141 142 143 144 145 146 147 148 15"], ["Himachal Pradesh", "17"],
  ["Jammu and Kashmir", "18 190 191 192 193"],
  ["Uttar Pradesh", "20 21 22 23 241 242 243 245 25 26 27 28"],
  ["Rajasthan", "30 31 32 33 34"], ["Gujarat", "36 37 38 390 391 392 393 394 395"],
  ["Maharashtra", "400 401 402 41 42 43 44"], ["Madhya Pradesh", "45 46 47 48"], ["Chhattisgarh", "49"],
  ["Telangana", "50"], ["Andhra Pradesh", "51 52 53"], ["Karnataka", "56 57 58 59"],
  ["Tamil Nadu", "600 601 602 603 604 606 61 62 63 64"], ["Kerala", "67 68 69"],
  ["West Bengal", "70 71 72 73 74"], ["Odisha", "75 76 77"], ["Assam", "78"],
  ["Arunachal Pradesh", "790 791 792"], ["Meghalaya", "793 794"], ["Manipur", "795"], ["Mizoram", "796"], ["Nagaland", "797 798"], ["Tripura", "799"],
  ["Bihar", "800 801 802 803 804 805 811 812 813 84 85"], ["Jharkhand", "814 815 816 825 826 827 828 829 83"],
];
const shared = ["262"];
const byPrefix = new Map(prefixes.flatMap(([state, list]) => list.split(" ").map(prefix => [prefix, state] as const)));

export function stateForPincode(pincode: string): State | "" {
  if (!/^[1-9]\d{5}$/.test(pincode)) return "";
  for (const length of [4, 3, 2]) {
    const prefix = pincode.slice(0, length);
    const state = byPrefix.get(prefix);
    if (state) return state;
    if (shared.includes(prefix)) return "";
  }
  return "";
}
