"use client";
import type { ReactNode } from "react";
import { isCheckoutPath } from "@/lib/route-kind";
import { useSitePath } from "@/lib/site-path";

/** The menu and footer, everywhere except while someone is checking out or paying. */
export function ShopChrome({ children }: { children: ReactNode }) {
  return isCheckoutPath(useSitePath()) ? null : children;
}
