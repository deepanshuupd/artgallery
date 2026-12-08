"use client";
import { useId } from "react";
import { parivaarOffer } from "@/lib/parivaar-offer";
import styles from "./parivaar.module.css";

/**
 * The @kumaonrang profile picture (the shop logo) inside an Aipan ring:
 * geru ground with rice-paste dots, where Instagram would draw its story ring.
 */
export function ProfileAvatar({ size = 40, state }: { size?: number; state?: "waiting" | "followed" }) {
  return <span className={styles.avatar} data-state={state} style={{ width: size, height: size }}>
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46.5" className={styles.avatarRing} />
      <circle cx="50" cy="50" r="46.5" pathLength={64} className={styles.avatarDots} />
    </svg>
    {/* A plain img keeps this tiny mark cheap on every product card. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={size < 32 ? parivaarOffer.monogram : parivaarOffer.avatar} data-mark={size < 32 || undefined} alt="" width={size} height={size} loading="lazy" decoding="async" />
  </span>;
}

/** A rubber stamp, inked unevenly, that lands on the price once someone follows. */
export function ParivaarStamp({ size = 112, landing = false, className = "" }: { size?: number; landing?: boolean; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true"
    className={`${styles.stamp} ${className}`} data-landing={landing || undefined}>
    <defs>
      <filter id={`${id}ink`} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="grain" />
        <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.8" result="rough" />
        <feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="2" seed="11" result="blot" />
        <feColorMatrix in="blot" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -4.2 3.3" result="mask" />
        <feComposite in="rough" in2="mask" operator="in" />
      </filter>
      <path id={`${id}arc`} d="M60 60 m-47 0 a47 47 0 1 1 94 0 a47 47 0 1 1 -94 0" />
    </defs>
    <g filter={`url(#${id}ink)`}>
      <circle cx="60" cy="60" r="56" fill="none" strokeWidth="3.2" />
      <circle cx="60" cy="60" r="39" fill="none" strokeWidth="1.3" />
      <text className={styles.stampRim}><textPath href={`#${id}arc`} startOffset="0">KUMAONRANG · INSTAGRAM PARIVAAR · KUMAONRANG ·</textPath></text>
      <text x="60" y="61" textAnchor="middle" className={styles.stampHindi}>परिवार</text>
      <text x="60" y="78" textAnchor="middle" className={styles.stampOff}>{parivaarOffer.percent}% OFF</text>
    </g>
  </svg>;
}
