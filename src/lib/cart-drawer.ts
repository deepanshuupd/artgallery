/** Any button can open the cart drawer without passing props down. `added` names the piece just put in. */
export const cartDrawerEvent = "kumaonrang:cart-drawer";
export function openCartDrawer(added = "") { window.dispatchEvent(new CustomEvent(cartDrawerEvent, { detail: added })); }
