import { ViewTransition, type ReactNode } from "react";

export default function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      name="page-content"
      share="page-transition"
      enter="page-transition"
      exit="page-transition"
      default="none"
    >
      <div className="page-transition-shell">{children}</div>
    </ViewTransition>
  );
}
