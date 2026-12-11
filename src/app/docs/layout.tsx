import type { ReactNode } from "react";

/**
 * Standalone layout for /docs — deliberately no Navbar or Footer.
 * The docs page renders its own fixed top bar and sidebar.
 */
export default function DocsLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
