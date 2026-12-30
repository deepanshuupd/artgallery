"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import styles from "./skeleton.module.css";

/**
 * Gives every photo further down a page the same grey skeleton until it arrives, wherever it is
 * used. Shop photos have their own frame (PhotoFrame), so they are left alone here.
 */
export function PhotoSkeletons() {
  const pathname = usePathname();
  useEffect(() => {
    const waiting = [...document.querySelectorAll<HTMLImageElement>('main img[loading="lazy"]')].filter(image => !image.complete && !image.closest("[data-loading]"));
    const done = (event: Event) => (event.currentTarget as HTMLImageElement).classList.remove(styles.waiting);
    for (const image of waiting) {
      image.classList.add(styles.waiting);
      image.addEventListener("load", done);
      image.addEventListener("error", done);
    }
    return () => {
      for (const image of waiting) { image.classList.remove(styles.waiting); image.removeEventListener("load", done); image.removeEventListener("error", done); }
    };
  }, [pathname]);
  return null;
}
