import type { Metadata } from "next";
import DocsPage from "./components/docs-page";

export const metadata: Metadata = {
  title: "Developer API Docs | NextVibe White Label",
  description:
    "Complete API reference for integrating NextVibe events and gamification into your own platform. Code examples in JavaScript, Python, PHP, and cURL.",
  openGraph: {
    title: "NextVibe Developer API Documentation",
    description:
      "White-label NextVibe. Full API reference for events and gamification with code examples in multiple languages.",
    url: "https://mynextvibe.com/docs",
    siteName: "NextVibe",
    type: "website",
  },
};

export default function Page() {
  return <DocsPage />;
}
