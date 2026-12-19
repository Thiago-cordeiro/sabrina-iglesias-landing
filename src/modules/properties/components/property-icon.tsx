type IconName = "search" | "location" | "bed" | "area" | "car" | "filter" | "close"
  | "chevron-left" | "chevron-right" | "arrow-up-right" | "edit" | "building" | "bath";

export default function PropertyIcon({ name }: { name: IconName }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {name === "search" && <><circle cx="10.8" cy="10.8" r="7" /><path d="m16 16 4.5 4.5" /></>}
      {name === "location" && <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.5" /></>}
      {name === "bed" && <><path d="M3 18v3m18-3v3M3 11V5h18v6M3 18v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5ZM7 11V8h4v3m2 0V8h4v3" /></>}
      {name === "area" && <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="m8 16 8-8M8 12v4h4m0-8h4v4" /></>}
      {name === "car" && <><path d="m5 8 2-4h10l2 4M3 17v3h3v-3m12 0v3h3v-3M3 17V9l2-1h14l2 1v8ZM7 12h1m8 0h1" /></>}
      {name === "filter" && <><path d="M3 6h18M3 12h18M3 18h18" /><circle cx="8" cy="6" r="2" fill="white" /><circle cx="16" cy="12" r="2" fill="white" /><circle cx="10" cy="18" r="2" fill="white" /></>}
      {name === "close" && <path d="m6 6 12 12M6 18 18 6" />}
      {name === "chevron-left" && <path d="m15 18-6-6 6-6" />}
      {name === "chevron-right" && <path d="m9 6 6 6-6 6" />}
      {name === "arrow-up-right" && <path d="M6 18 18 6M8 6h10v10" />}
      {name === "edit" && <><path d="m14 5 5 5M4 20l5-1 11-11a2 2 0 0 0-4-4L5 15Z" /><path d="M13 20h7" /></>}
      {name === "building" && <><path d="M3 21h18M5 21V3h10v18M15 10h4v11M8 7h4M8 11h4M8 15h4M10 21v-3" /></>}
      {name === "bath" && <><path d="M3 12h18M5 12V5a2 2 0 0 1 4 0v2M4 12v3a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4v-3M7 19l-1 2m11-2 1 2" /></>}
    </svg>
  );
}
