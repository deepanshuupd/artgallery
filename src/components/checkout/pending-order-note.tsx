"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { clearPendingOrder, savePendingOrder, usePendingOrder } from "@/lib/pending-order";
import { formatOrderAmount } from "@/lib/whatsapp";
import styles from "./checkout.module.css";

/** Brings someone back to the order they placed on this device: to pay, or to see its status and receipt. */
export function PendingOrderNote() {
  const order = usePendingOrder();
  if (!order) return null;
  if (order.sent) return <p className={styles.pending}><span>Order {order.label} is with Sneha.</span><Link prefetch={false} href={`/order/${order.id}`}>See order and receipt</Link></p>;
  return <p className={styles.pending}><span>Order {order.label} is saved and waiting for payment.</span><Link prefetch={false} href={`/order/${order.id}`}>Pay {formatOrderAmount(order.total)}</Link></p>;
}

/** On the order page: remembers this order until it is delivered or cancelled, and shows the latest status on return. */
export function TrackPendingOrder({ id, label, total, state }: { id: string; label: string; total: number; state: "unpaid" | "sent" | "over" }) {
  const router = useRouter();
  useEffect(() => {
    if (state !== "sent") return;
    const back = () => { if (document.visibilityState === "visible") router.refresh(); };
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [router, state]);
  useEffect(() => { if (state === "over") clearPendingOrder(id); else savePendingOrder({ id, label, total, sent: state === "sent" }); }, [id, label, total, state]);
  return null;
}
