"use client";

import { useEffect } from "react";

/** Browsers open a closed case study when a link on the same page points into it, but do not scroll to it. */
export function CaseStudyLinks() {
  useEffect(() => {
    const onHash = () => {
      if (!location.hash.startsWith("#case-")) return;
      const details = document.getElementById(location.hash.slice(1))?.closest("details");
      if (!details) return;
      details.open = true;
      // Not the element the link names: Chrome ignores scrolling to content that is still sliding open.
      details.scrollIntoView();
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return null;
}
