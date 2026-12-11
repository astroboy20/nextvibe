"use client";

import { useState } from "react";

export interface NavItem {
  id: string;
  label: string;
  children?: { id: string; label: string }[];
}

const NAV: NavItem[] = [
  { id: "introduction", label: "Introduction" },
  { id: "authentication", label: "Authentication" },
  { id: "base-url", label: "Base URL & Versioning" },
  { id: "response-format", label: "Response Format" },
  { id: "errors", label: "Errors" },
  {
    id: "events",
    label: "Events",
    children: [
      { id: "events-list", label: "List Events" },
      { id: "events-get", label: "Get Event" },
      { id: "events-create", label: "Create Event" },
      { id: "events-update", label: "Update Event" },
      { id: "events-status", label: "Update Status" },
      { id: "events-delete", label: "Delete Event" },
      { id: "events-rsvp", label: "RSVP" },
      { id: "events-checkin", label: "Check-In" },
      { id: "events-attendees", label: "Attendees" },
      { id: "events-managed", label: "Managed Events" },
      { id: "events-discover", label: "Discover" },
    ],
  },
  {
    id: "gamification",
    label: "Gamification",
    children: [
      { id: "game-overview", label: "Overview" },
      { id: "game-sessions-list", label: "List Sessions" },
      { id: "game-sessions-create", label: "Create Session" },
      { id: "game-sessions-update", label: "Update Session" },
      { id: "game-sessions-status", label: "Update Status" },
      { id: "game-rounds-add", label: "Add Round" },
      { id: "game-rounds-update", label: "Update Round" },
      { id: "game-rounds-delete", label: "Delete Round" },
      { id: "game-join", label: "Join Session" },
      { id: "game-answer", label: "Answer Question" },
      { id: "game-submit", label: "Submit Round" },
      { id: "game-leaderboard", label: "Leaderboard" },
      { id: "game-active-status", label: "Active Game Status" },
      { id: "game-token-join", label: "Join by Share Token" },
      { id: "game-anon", label: "Anonymous Play" },
    ],
  },
  {
    id: "rewards",
    label: "Rewards",
    children: [
      { id: "rewards-overview", label: "Event Rewards Overview" },
      { id: "rewards-my", label: "My Rewards" },
      { id: "rewards-claim", label: "Claim Reward" },
      { id: "rewards-approve", label: "Approve Reward" },
      { id: "rewards-fulfil", label: "Fulfil Reward" },
      { id: "rewards-reject", label: "Reject Reward" },
      { id: "rewards-claim-code", label: "Claim Codes" },
    ],
  },
  {
    id: "ai-games",
    label: "AI Game Generation",
    children: [
      { id: "ai-generate-draft", label: "Generate Draft" },
      { id: "ai-regenerate-question", label: "Regenerate Question" },
      { id: "ai-upload-source", label: "Upload Source" },
    ],
  },
  {
    id: "spin-the-wheel",
    label: "Spin the Wheel",
    children: [
      { id: "wheel-get", label: "Get Wheel State" },
      { id: "wheel-spin", label: "Spin" },
    ],
  },
  {
    id: "polls",
    label: "Polls",
    children: [
      { id: "poll-results", label: "Poll Results" },
    ],
  },
  {
    id: "reward-tiers",
    label: "Reward Tiers",
    children: [
      { id: "tier-add", label: "Add Tier" },
      { id: "tier-update", label: "Update Tier" },
      { id: "tier-delete", label: "Delete Tier" },
    ],
  },
  { id: "sdks", label: "SDKs & Libraries" },
  { id: "rate-limits", label: "Rate Limits" },
  { id: "changelog", label: "Changelog" },
];

interface Props {
  activeSection: string;
  onSelect: (id: string) => void;
}

export default function DocsSidebar({ activeSection, onSelect }: Props) {
  // Track which parent groups are expanded
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    // Pre-expand the group that contains the active section
    const init: Record<string, boolean> = {};
    NAV.forEach((item) => {
      if (item.children?.some((c) => c.id === activeSection) || item.id === activeSection) {
        init[item.id] = true;
      }
    });
    return init;
  });

  function toggle(id: string) {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <nav className="space-y-0.5">
      {/* Brand */}
      <div className="mb-6 pb-4 border-b border-border">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-primary mb-0.5">
          API Reference
        </p>
        <p className="text-xs text-muted-foreground">v1 · White Label</p>
      </div>

      {NAV.map((item) => {
        const isParentActive = activeSection === item.id;
        const hasChildren = !!item.children?.length;
        const isOpen = expanded[item.id] ?? false;
        const childActive = item.children?.some((c) => c.id === activeSection);

        return (
          <div key={item.id}>
            <button
              onClick={() => {
                if (hasChildren) {
                  toggle(item.id);
                  // Also navigate to the section header
                  onSelect(item.id);
                } else {
                  onSelect(item.id);
                }
              }}
              className={`
                w-full text-left flex items-center justify-between
                px-3 py-2 rounded-lg text-sm font-medium transition-colors
                ${isParentActive || childActive
                  ? "bg-primary/8 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"}
              `}
            >
              <span>{item.label}</span>
              {hasChildren && (
                <svg
                  className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${isOpen ? "rotate-90" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              )}
            </button>

            {hasChildren && isOpen && (
              <div className="ml-3 mt-0.5 mb-1 border-l border-border pl-3 space-y-0.5">
                {item.children!.map((child) => (
                  <button
                    key={child.id}
                    onClick={() => onSelect(child.id)}
                    className={`
                      w-full text-left px-2 py-1.5 rounded text-xs transition-colors
                      ${activeSection === child.id
                        ? "text-primary font-semibold"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"}
                    `}
                  >
                    {child.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}
