"use client";
import { useState } from "react";
import { markLeadContacted, markTold } from "./actions";

/** Opens WhatsApp with the message already written. Sneha reads it and presses send there. */
export function TellCustomer({ id, news, told, href, label }: { id: string; news: string; told: boolean; href: string; label: string }) {
  const urgent = Boolean(news) && !told;
  return <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => { if (urgent) void markTold(id, news); }}
    className={`inline-flex min-h-12 items-center justify-center rounded-md px-4 py-2 text-center text-sm font-medium ${urgent ? "w-full bg-[#1f7a4d] text-white hover:bg-[#19663f] sm:w-auto" : "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50"}`}>{told ? `${label} again` : label}</a>;
}

/** The same, for someone who left checkout half way. */
export function MessageLead({ id, contacted, href }: { id: string; contacted: boolean; href: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => { void markLeadContacted(id); }}
    className={`inline-flex min-h-12 items-center justify-center rounded-md px-4 py-2 text-center text-sm font-medium ${contacted ? "border border-stone-300 bg-white text-stone-800 hover:bg-stone-50" : "w-full bg-[#1f7a4d] text-white hover:bg-[#19663f] sm:w-auto"}`}>{contacted ? "Message on WhatsApp again" : "Message on WhatsApp"}</a>;
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState("");
  return <button type="button" className="min-h-11 text-sm underline" onClick={async () => { try { await navigator.clipboard.writeText(text); setState("Copied ✓"); } catch { setState("Couldn’t copy"); } setTimeout(() => setState(""), 2500); }}>{state || label}</button>;
}

/** Asks once more, because this clears the payment details and tells the customer. */
export function AskFirstButton({ question, children }: { question: string; children: string }) {
  return <button type="submit" onClick={event => { if (!window.confirm(question)) event.preventDefault(); }} className="min-h-12 rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50">{children}</button>;
}
