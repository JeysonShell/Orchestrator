import { useEffect, useState } from "react";

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    const media = window.matchMedia(query);
    const handler = (event: MediaQueryListEvent) => setMatches(event.matches);
    setMatches(media.matches);
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, [query]);

  return matches;
}

/** Viewports below 768px — phone layout with overlay sidebar */
export const MOBILE_QUERY = "(max-width: 767px)";

/** @deprecated Use MOBILE_QUERY — kept for AppLayout import */
export const TABLET_QUERY = MOBILE_QUERY;
