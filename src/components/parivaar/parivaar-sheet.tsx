"use client";
import { useEffect, useId, useRef, useState } from "react";
import { InstagramIcon } from "@/components/icons";
import { parivaarOffer, parivaarOpenEvent, updateParivaar, useParivaar } from "@/lib/parivaar";
import { cleanParivaarHandle, validParivaarHandle } from "@/lib/parivaar-offer";
import { checkoutEnabled } from "@/data/shop-ordering";
import { ParivaarStamp, ProfileAvatar } from "./parivaar-marks";
import { drawParivaarStory, shareParivaarStory } from "./story-card";
import styles from "./parivaar.module.css";

/**
 * One sheet for the whole site. It reads like a small Instagram profile, so the
 * shopper knows exactly which account to follow, then stamps their ticket.
 */
export function ParivaarSheet() {
  const parivaar = useParivaar();
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef(false);
  const [waiting, setWaiting] = useState(false);
  const [landing, setLanding] = useState(false);
  const [preview, setPreview] = useState("");
  const [shareNote, setShareNote] = useState("");
  const titleId = useId();
  const handleId = useId();

  useEffect(() => {
    const open = () => { setShareNote(""); setLanding(false); dialog.current?.showModal(); };
    // The shopper comes back from Instagram to this tab: stamp the ticket.
    const back = () => {
      if (document.visibilityState !== "visible" || !pending.current) return;
      pending.current = false;
      window.setTimeout(followed, 350);
    };
    window.addEventListener(parivaarOpenEvent, open);
    document.addEventListener("visibilitychange", back);
    return () => { window.removeEventListener(parivaarOpenEvent, open); document.removeEventListener("visibilitychange", back); };
  }, []);

  // A small preview of the Story card, so sharing isn't a leap of faith.
  useEffect(() => {
    if (!parivaar.unlocked) return;
    let current = "";
    const timer = window.setTimeout(() => {
      drawParivaarStory(parivaar.handle).then(blob => { current = URL.createObjectURL(blob); setPreview(current); }).catch(() => setPreview(""));
    }, 300);
    return () => { window.clearTimeout(timer); if (current) URL.revokeObjectURL(current); };
  }, [parivaar.unlocked, parivaar.handle]);

  // Step one: they say they've followed. Step two: the username that unlocks the price.
  function followed() { setWaiting(false); updateParivaar({ instagram: true }); }
  function stamp(handle: string) { setLanding(true); updateParivaar({ instagram: true, handle }); }
  function follow() {
    pending.current = true;
    setWaiting(true);
    window.open(parivaarOffer.instagram.url, "_blank", "noopener,noreferrer");
  }
  const close = () => dialog.current?.close();
  const unlocked = parivaar.unlocked;
  const needsHandle = parivaar.instagram && !unlocked;

  return <dialog ref={dialog} className={styles.sheet} aria-labelledby={titleId}
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div className={styles.sheetInner}>
      <button type="button" className={styles.close} aria-label="Close" onClick={close}>×</button>

      <header className={styles.profile}>
        <ProfileAvatar size={84} state={unlocked ? "followed" : waiting ? "waiting" : undefined} />
        <div>
          <p className={styles.profileName}>{parivaarOffer.instagram.name}</p>
          <p className={styles.profileBio}>Sneha’s Aipan studio · Pithoragarh, Kumaon</p>
        </div>
      </header>

      <div className={styles.ticket} data-landing={landing || undefined}>
        <div className={styles.ticketStub}><span>{parivaarOffer.percent}%</span><small>off</small></div>
        <div className={styles.ticketBody}>
          <h2 id={titleId}>{unlocked ? "Your ticket is stamped." : needsHandle ? "One last thing." : "The follower price."}</h2>
          <p>{unlocked ? `Every price on the site now shows your Parivaar price. Sneha checks @${parivaar.handle} when you order${checkoutEnabled ? "" : " on WhatsApp"}.` : needsHandle ? "Tell us your Instagram username so Sneha can find you among her followers. Then we stamp your ticket." : "Follow Sneha’s studio on Instagram and every order you place is 10% less. Not just this one."}</p>
        </div>
        {unlocked && <ParivaarStamp size={104} landing={landing} className={styles.ticketStamp} />}
      </div>

      {needsHandle ? <HandleStep id={handleId} onStamp={stamp} /> : unlocked ? <>
        <button type="button" className={styles.following} disabled><InstagramIcon className="h-4 w-4" />Following {parivaarOffer.instagram.handle}</button>
        <HandleField id={handleId} value={parivaar.handle} />
        <section className={styles.share} aria-label="Share on your Instagram Story">
          <div className={styles.sharePreview}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {preview ? <img src={preview} alt="Your Parivaar Story card" /> : <span />}
          </div>
          <div>
            <p className={styles.shareTitle}>Put it on your Story</p>
            <p className={styles.shareText}>Tag {parivaarOffer.instagram.handle} so your friends find Sneha too.</p>
            <button type="button" className={styles.shareButton} onClick={async () => setShareNote(await shareParivaarStory(parivaar.handle))}>Share card</button>
          </div>
          {shareNote && <p className={styles.shareNote} role="status">{shareNote}</p>}
        </section>
        <button type="button" className={styles.textLink} onClick={close}>Back to the shop</button>
      </> : <>
        <button type="button" className={styles.follow} onClick={follow} data-waiting={waiting || undefined}>
          <InstagramIcon className="h-5 w-5" />{waiting ? `Open ${parivaarOffer.instagram.handle} again` : `Follow ${parivaarOffer.instagram.handle}`}
        </button>
        <p className={styles.howto}>{waiting ? "Followed? Come back to this tab and your ticket gets stamped." : "Opens Instagram. Follow, come back here, and we stamp your ticket."}</p>
        <button type="button" className={styles.textLink} onClick={followed}>{waiting ? "I’ve followed" : "I already follow Sneha"}</button>
        <p className={styles.fine}>Instagram doesn’t show websites who follows whom, so Sneha checks your username {checkoutEnabled ? "when she confirms your order" : "on WhatsApp before applying it"}.</p>
      </>}
    </div>
  </dialog>;
}

/** Required before the stamp: a draft, so a half-typed name never unlocks the price. */
function HandleStep({ id, onStamp }: { id: string; onStamp: (handle: string) => void }) {
  const [draft, setDraft] = useState("");
  const valid = validParivaarHandle(draft);
  return <form className={styles.handleStep} onSubmit={event => { event.preventDefault(); if (valid) onStamp(draft); }}>
    <label className={styles.handle} htmlFor={id}>
      <span>Your Instagram username</span>
      <small>The one you followed {parivaarOffer.instagram.handle} from.</small>
      <span className={styles.handleInput}><b aria-hidden="true">@</b><input id={id} type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} required autoFocus
        maxLength={31} placeholder="yourname" value={draft} onChange={event => setDraft(cleanParivaarHandle(event.currentTarget.value))} /></span>
    </label>
    <button type="submit" className={styles.follow} disabled={!valid}>Stamp my ticket</button>
    <button type="button" className={styles.textLink} onClick={() => updateParivaar({ instagram: false })}>I haven’t followed yet</button>
  </form>;
}

/** After unlocking: the username can be corrected, but never cleared back to nothing. */
function HandleField({ id, value }: { id: string; value: string }) {
  const [draft, setDraft] = useState(value);
  return <label className={styles.handle} htmlFor={id}>
    <span>Your Instagram username</span>
    <small>Sneha matches it to her followers before applying the price.</small>
    <span className={styles.handleInput}><b aria-hidden="true">@</b><input id={id} type="text" autoComplete="off" autoCapitalize="none" spellCheck={false}
      maxLength={31} placeholder="yourname" value={draft} onChange={event => {
        const next = cleanParivaarHandle(event.currentTarget.value);
        setDraft(next);
        if (validParivaarHandle(next)) updateParivaar({ handle: next });
      }} onBlur={() => setDraft(value)} /></span>
  </label>;
}
