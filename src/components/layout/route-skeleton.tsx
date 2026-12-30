"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { isCheckoutPath, routeKind, type RouteKind } from "@/lib/route-kind";
import { CartSkeleton, CheckoutSkeleton, PageSkeleton, ProductSkeleton, ShopGridSkeleton } from "./skeleton";
import styles from "./skeleton.module.css";

const skeletons: Record<RouteKind, ComponentType> = {
  checkout: CheckoutSkeleton, cart: CartSkeleton, grid: ShopGridSkeleton, product: ProductSkeleton, page: PageSkeleton,
};
const startEvent = "kumaonrang:route-start";
/** For buttons that move to another page in code, as "Buy now" does. */
export function showRouteSkeleton(href: string) { window.dispatchEvent(new CustomEvent(startEvent, { detail: href })); }

const isAdmin = (path: string) => /^\/admin(\/|$)/.test(path);

/**
 * Shows the next page's skeleton as soon as a link is pressed, until that page is ready.
 * Next's own loading.tsx files are not used on purpose: they would send the page in pieces, and
 * a renamed or missing product could then no longer answer search engines with a redirect or a 404.
 */
export function RouteSkeleton() {
  const pathname = usePathname();
  const [pending, setPending] = useState<{ kind: RouteKind; top: number; whole: boolean } | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const clear = () => { timers.current.forEach(window.clearTimeout); timers.current = []; setPending(null); };
    const start = (href: string) => {
      const next = new URL(href, window.location.href);
      if (next.origin !== window.location.origin || next.pathname === window.location.pathname || isAdmin(next.pathname) || isAdmin(window.location.pathname)) return;
      clear();
      // Leaving out very quick page changes avoids a flash of grey.
      timers.current.push(window.setTimeout(() => {
        const whole = isCheckoutPath(next.pathname) || isCheckoutPath(window.location.pathname);
        const header = document.querySelector("body > header, header.sticky");
        setPending({ kind: routeKind(next.pathname), whole, top: whole ? 0 : Math.max(0, header?.getBoundingClientRect().bottom ?? 0) });
      }, 120), window.setTimeout(clear, 12000));
    };
    const onClick = (event: MouseEvent) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download") || link.dataset.noSkeleton !== undefined) return;
      start(link.href);
    };
    const onStart = (event: Event) => start((event as CustomEvent<string>).detail);
    document.addEventListener("click", onClick, true);
    window.addEventListener(startEvent, onStart);
    window.addEventListener("popstate", clear);
    window.addEventListener("pageshow", clear);
    return () => {
      timers.current.forEach(window.clearTimeout);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(startEvent, onStart);
      window.removeEventListener("popstate", clear);
      window.removeEventListener("pageshow", clear);
    };
  }, []);
  // The new page is on screen.
  useEffect(() => () => { timers.current.forEach(window.clearTimeout); timers.current = []; setPending(null); }, [pathname]);

  const Skeleton = pending && skeletons[pending.kind];
  return <div role="status">{Skeleton && <div className={styles.route} data-whole={pending.whole || undefined} style={{ top: pending.top }}>
    <span className="sr-only">Loading the page…</span><Skeleton />
  </div>}</div>;
}
