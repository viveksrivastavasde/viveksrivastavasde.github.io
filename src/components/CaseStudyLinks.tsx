"use client";

import { useEffect } from "react";

/** Browsers open a closed case study when a link on the same page points into it, but do not scroll to it. */
export function CaseStudyLinks() {
  useEffect(() => {
    const onHash = () => {
      if (!location.hash.startsWith("#case-")) return;
      const study = document.getElementById(location.hash.slice(1));
      const details = study?.closest("details");
      if (!study || !details) return;
      details.open = true;
      study.scrollIntoView();
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return null;
}
