import { usePathname } from "next/navigation";

/**
 * Vercel re-renders the cached homepage under its internal name, "/index", while the
 * browser sees "/". Without this, the two disagree and React redraws the whole page.
 */
export function sitePath(pathname: string): string {
  return pathname === "/index" ? "/" : pathname;
}

/** The page's address as visitors see it, the same on the server and in the browser. */
export function useSitePath(): string {
  return sitePath(usePathname());
}
