/** Shared by the browser and the cart-quote API, so no "use client" here. */
export const parivaarOffer = {
  percent: 10,
  instagram: { url: "https://www.instagram.com/kumaonrang/", handle: "@kumaonrang", name: "kumaonrang" },
  /** Same artwork as the Instagram profile picture. */
  avatar: "/brand/kumaonrang-logo-v3.webp",
  monogram: "/brand/kumaonrang-monogram-96.png",
} as const;

export type ParivaarState = { instagram: boolean; handle: string };

/** Whole rupees: the follower price a shopper sees and the message quotes. */
export const parivaarPrice = (amount: number) => Math.round(amount * (100 - parivaarOffer.percent) / 100);
export const parivaarSaving = (amount: number) => amount - parivaarPrice(amount);

/** Instagram usernames: letters, numbers, dots and underscores, up to 30. */
export const validParivaarHandle = (value: string) => /^@?[A-Za-z0-9._]{1,30}$/.test(value);
export const cleanParivaarHandle = (value: string) => value.trim().replace(/^@+/, "").replace(/[^A-Za-z0-9._]/g, "").slice(0, 30);
