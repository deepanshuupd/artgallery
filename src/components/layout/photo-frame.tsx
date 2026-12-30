"use client";
import { useEffect, useRef, useState, type HTMLAttributes } from "react";
import styles from "./skeleton.module.css";

/** A photo's frame that shows a grey skeleton until the picture inside it has loaded or failed. */
export function PhotoFrame({ className = "", children, ...props }: HTMLAttributes<HTMLSpanElement>) {
  const ref = useRef<HTMLSpanElement>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const frame = ref.current, image = frame?.querySelector("img");
    const done = () => setLoading(false);
    // The picture can finish before this script runs, and then it never says "load" again.
    if (!frame || !image || image.complete) { const now = requestAnimationFrame(done); return () => cancelAnimationFrame(now); }
    // These events don't bubble, so listen on the way down.
    frame.addEventListener("load", done, true);
    frame.addEventListener("error", done, true);
    return () => { frame.removeEventListener("load", done, true); frame.removeEventListener("error", done, true); };
  }, []);
  return <span {...props} ref={ref} className={`${styles.photo} ${className}`} data-loading={loading || undefined}>{children}</span>;
}
