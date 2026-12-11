"use client";

import { type ReactElement } from "react";
import CodeBlock from "./code-block";
import {
  Section,
  PageTitle,
  SectionTitle,
  EndpointTitle,
  P,
  Endpoint,
  ParamTable,
  Callout,
  Code,
  NavLink,
} from "./docs-ui";

// ─────────────────────────────────────────────────────────────────────────────
// Code samples helpers
// ─────────────────────────────────────────────────────────────────────────────

function curl(code: string) {
  return { lang: "bash", label: "cURL", code };
}
function js(code: string) {
  return { lang: "js", label: "JavaScript", code };
}
function python(code: string) {
  return { lang: "python", label: "Python", code };
}
function php(code: string) {
  return { lang: "php", label: "PHP", code };
}

const BASE = "https://api.nextvibe.co";

// ─────────────────────────────────────────────────────────────────────────────
// Introduction
// ─────────────────────────────────────────────────────────────────────────────

function IntroSection({ onNavigate }: { onNavigate: (s: string) => void }) {
  return (
    <Section id="introduction">
      <div className="mb-8 sm:mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium mb-4 sm:mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          White Label API · v1
        </div>
        <PageTitle>NextVibe Developer API</PageTitle>
        <p className="text-muted-foreground text-sm sm:text-base leading-relaxed max-w-2xl">
          Embed NextVibe events and gamification into your own product. Create events, manage
          game sessions, run leaderboards, and distribute rewards — all through a single REST API.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-8 sm:mb-10">
        {[
          { icon: "⚡", title: "REST + JSON", desc: "Standard HTTP verbs, predictable JSON envelopes, pagination on every list." },
          { icon: "🔐", title: "Bearer Auth", desc: "OAuth 2.0 access tokens. Auto-refresh with the included token exchange endpoint." },
          { icon: "🎮", title: "7 Game Types", desc: "Trivia, Word Puzzle, This-or-That, Two Truths, Bingo, Spin the Wheel, Polls." },
        ].map((c) => (
          <div key={c.title} className="p-4 sm:p-5 rounded-xl bg-muted border border-border hover:border-primary/30 transition-colors">
            <div className="text-xl sm:text-2xl mb-2 sm:mb-3">{c.icon}</div>
            <div className="text-sm font-semibold text-foreground mb-1">{c.title}</div>
            <div className="text-xs text-muted-foreground leading-relaxed">{c.desc}</div>
          </div>
        ))}
      </div>

      <SectionTitle>Quick Start</SectionTitle>
      <P>Three calls to get an event live with a game attached:</P>
      <CodeBlock
        samples={[
          js(`const BASE = "https://api.nextvibe.co";
const TOKEN = process.env.NEXTVIBE_TOKEN;

const headers = {
  Authorization: \`Bearer \${TOKEN}\`,
  "Content-Type": "application/json",
};

// 1. Create an event
const event = await fetch(\`\${BASE}/v1/events\`, {
  method: "POST",
  headers,
  body: JSON.stringify({
    name: "Lagos Tech Night",
    description: "Annual tech meetup",
    startDateTime: "2027-02-01T18:00:00Z",
    endDateTime: "2027-02-01T22:00:00Z",
    eventMode: "onsite",
    eventType: "free",
    isPublic: true,
    category: "technology",
  }),
}).then(r => r.json());

const eventId = event.data.id;

// 2. Create a trivia game session
const session = await fetch(\`\${BASE}/v1/events/\${eventId}/game-sessions\`, {
  method: "POST",
  headers,
  body: JSON.stringify({
    title: "Tech Quiz",
    maxWinners: 3,
    gameDuration: 1800,
  }),
}).then(r => r.json());

// 3. Publish the event
await fetch(\`\${BASE}/v1/events/\${eventId}/status\`, {
  method: "PATCH",
  headers,
  body: JSON.stringify({ status: "PUBLISHED" }),
});

console.log("Event live:", eventId);`),
          python(`import os, requests

BASE = "https://api.nextvibe.co"
TOKEN = os.getenv("NEXTVIBE_TOKEN")
H = {"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json"}

# 1. Create an event
event = requests.post(f"{BASE}/v1/events", headers=H, json={
    "name": "Lagos Tech Night",
    "description": "Annual tech meetup",
    "startDateTime": "2027-02-01T18:00:00Z",
    "endDateTime": "2027-02-01T22:00:00Z",
    "eventMode": "onsite",
    "eventType": "free",
    "isPublic": True,
    "category": "technology",
}).json()

event_id = event["data"]["id"]

# 2. Create a trivia game session
session = requests.post(
    f"{BASE}/v1/events/{event_id}/game-sessions",
    headers=H,
    json={"title": "Tech Quiz", "maxWinners": 3, "gameDuration": 1800},
).json()

# 3. Publish
requests.patch(f"{BASE}/v1/events/{event_id}/status", headers=H,
    json={"status": "PUBLISHED"})

print("Event live:", event_id)`),
          curl(`# 1. Create event
curl -X POST https://api.nextvibe.co/v1/events \\
  -H "Authorization: Bearer $NEXTVIBE_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Lagos Tech Night",
    "startDateTime": "2027-02-01T18:00:00Z",
    "endDateTime": "2027-02-01T22:00:00Z",
    "eventMode": "onsite",
    "eventType": "free",
    "isPublic": true,
    "category": "technology"
  }'

# 2. Create game session (use eventId from step 1)
curl -X POST https://api.nextvibe.co/v1/events/{eventId}/game-sessions \\
  -H "Authorization: Bearer $NEXTVIBE_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"title": "Tech Quiz", "maxWinners": 3, "gameDuration": 1800}'

# 3. Publish
curl -X PATCH https://api.nextvibe.co/v1/events/{eventId}/status \\
  -H "Authorization: Bearer $NEXTVIBE_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"status": "PUBLISHED"}'`),
        ]}
      />

      <div className="flex gap-4 flex-wrap mt-6">
        <NavLink label="Authentication" onClick={() => onNavigate("authentication")} />
        <NavLink label="Events API" onClick={() => onNavigate("events")} />
        <NavLink label="Gamification API" onClick={() => onNavigate("gamification")} />
      </div>
    </Section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Authentication
// ─────────────────────────────────────────────────────────────────────────────

function AuthSection() {
  return (
    <Section id="authentication">
      <SectionTitle>Authentication</SectionTitle>
      <P>
        All endpoints — except those explicitly marked <em>No auth required</em> — need a Bearer token in the{" "}
        <Code>Authorization</Code> header.
      </P>
      <Callout type="tip">
        Obtain tokens by sending credentials to <Code>POST /v1/auth/login</Code> or via your platform's
        OAuth exchange. Store the <Code>refreshToken</Code> securely; access tokens expire in 15 minutes.
      </Callout>

      <EndpointTitle>Token refresh</EndpointTitle>
      <Endpoint method="POST" path="/v1/auth/refresh" auth={false} />
      <P>Exchange a refresh token for a new access/refresh pair.</P>
      <ParamTable
        params={[
          { name: "refreshToken", type: "string", required: true, description: "Refresh token from the last login or refresh response." },
        ]}
      />
      <CodeBlock
        samples={[
          curl(`curl -X POST https://api.nextvibe.co/v1/auth/refresh \\
  -H "Content-Type: application/json" \\
  -d '{"refreshToken": "your_refresh_token"}'`),
          js(`const res = await fetch("https://api.nextvibe.co/v1/auth/refresh", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ refreshToken: "your_refresh_token" }),
});
const { data } = await res.json();
// data.accessToken, data.refreshToken`),
          python(`import requests
res = requests.post("https://api.nextvibe.co/v1/auth/refresh",
    json={"refreshToken": "your_refresh_token"})
tokens = res.json()["data"]
# tokens["accessToken"], tokens["refreshToken"]`),
          php(`<?php
$res = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/auth/refresh',
    false,
    stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => 'Content-Type: application/json',
            'content' => json_encode(['refreshToken' => 'your_refresh_token']),
        ]
    ])
), true);
$accessToken = $res['data']['accessToken'];`),
        ]}
      />

      <Callout type="warning">
        Refresh tokens are single-use. Each refresh returns a new refresh token. Never log or expose them.
      </Callout>
    </Section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Base URL & Versioning
// ─────────────────────────────────────────────────────────────────────────────

function BaseUrlSection() {
  return (
    <Section id="base-url">
      <SectionTitle>Base URL & Versioning</SectionTitle>
      <P>All API requests target:</P>
      <CodeBlock
        samples={[
          { lang: "text", label: "URL", code: `https://api.nextvibe.co` },
        ]}
      />
      <P>
        Every path starts with <Code>/v1/</Code>. When a breaking change ships, a new version prefix is
        introduced and v1 continues to work for a 12-month deprecation window.
      </P>
      <Callout type="info">
        SDK and mobile apps should read the base URL from an environment variable (e.g.{" "}
        <Code>NEXTVIBE_API_URL</Code>) so you can point at a staging environment during development.
      </Callout>
    </Section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Response Format
// ─────────────────────────────────────────────────────────────────────────────

function ResponseFormatSection() {
  return (
    <Section id="response-format">
      <SectionTitle>Response Format</SectionTitle>
      <P>Every response follows the same envelope:</P>
      <CodeBlock
        samples={[
          {
            lang: "json",
            label: "Success",
            code: `{
  "success": true,
  "data": { ... },          // the actual payload
  "meta": {                 // only on list endpoints
    "total": 150,
    "page": 1,
    "limit": 20,
    "hasNext": true
  }
}`,
          },
          {
            lang: "json",
            label: "Error",
            code: `{
  "success": false,
  "message": "Event not found",
  "code": "NOT_FOUND"
}`,
          },
        ]}
      />
      <P>
        Always check <Code>success</Code> before accessing <Code>data</Code>. On list endpoints the array is at{" "}
        <Code>data.data</Code> (double-nested) and pagination lives in <Code>data.meta</Code>.
      </P>
    </Section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Errors
// ─────────────────────────────────────────────────────────────────────────────

function ErrorsSection() {
  return (
    <Section id="errors">
      <SectionTitle>Error Codes</SectionTitle>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-xs min-w-[480px]">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left px-3 sm:px-4 py-2.5 text-muted-foreground font-medium w-24">HTTP</th>
              <th className="text-left px-3 sm:px-4 py-2.5 text-muted-foreground font-medium w-40">code</th>
              <th className="text-left px-3 sm:px-4 py-2.5 text-muted-foreground font-medium">When</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["400", "VALIDATION_ERROR", "Request body / query params failed validation."],
              ["401", "UNAUTHORIZED", "Missing or expired access token."],
              ["403", "FORBIDDEN", "Token valid but the user lacks permission for this action."],
              ["404", "NOT_FOUND", "Resource with the given ID does not exist."],
              ["409", "CONFLICT", "Duplicate operation (e.g. RSVP twice, join a game session you're already in)."],
              ["429", "RATE_LIMITED", "Too many requests. See Rate Limits."],
              ["500", "SERVER_ERROR", "Unexpected server error. Retry with exponential back-off."],
            ].map(([s, c, d]) => (
              <tr key={c} className="border-b border-border last:border-0 align-top">
                <td className="px-3 sm:px-4 py-2.5 font-mono text-foreground font-medium">{s}</td>
                <td className="px-3 sm:px-4 py-2.5"><Code>{c}</Code></td>
                <td className="px-3 sm:px-4 py-2.5 text-muted-foreground leading-relaxed">{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EVENTS
// ─────────────────────────────────────────────────────────────────────────────

function EventsSection() {
  return (
    <Section id="events">
      <SectionTitle>Events</SectionTitle>
      <P>
        Events are the core entity. Everything — games, rewards, attendees, check-ins — attaches to an event.
        An event moves through a linear status lifecycle: <Code>DRAFT</Code> → <Code>PUBLISHED</Code> → <Code>ENDED</Code>{" "}
        (or <Code>CANCELLED</Code>).
      </P>
    </Section>
  );
}

function EventsListSection() {
  return (
    <Section id="events-list">
      <EndpointTitle>List Events</EndpointTitle>
      <Endpoint method="GET" path="/v1/events" />
      <P>Returns events visible to the authenticated user, paginated.</P>
      <ParamTable
        params={[
          { name: "page", type: "number", description: "Page number, 1-indexed. Default: 1." },
          { name: "limit", type: "number", description: "Items per page. Default: 20, max: 100." },
          { name: "isPublic", type: "boolean", description: "Filter to public events only." },
        ]}
      />
      <CodeBlock
        samples={[
          curl(`curl "https://api.nextvibe.co/v1/events?page=1&limit=20&isPublic=true" \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`const res = await fetch(
  "https://api.nextvibe.co/v1/events?page=1&limit=20&isPublic=true",
  { headers: { Authorization: \`Bearer \${TOKEN}\` } }
);
const { data } = await res.json();
// data.data = array of events
// data.meta = { total, page, limit, hasNext }`),
          python(`import requests
res = requests.get("https://api.nextvibe.co/v1/events",
    params={"page": 1, "limit": 20, "isPublic": True},
    headers={"Authorization": f"Bearer {TOKEN}"})
events = res.json()["data"]["data"]`),
          php(`<?php
$TOKEN = getenv('NEXTVIBE_TOKEN');
$ctx = stream_context_create(['http' => [
    'header' => "Authorization: Bearer $TOKEN",
]]);
$res = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/events?page=1&limit=20&isPublic=true',
    false, $ctx
), true);
$events = $res['data']['data'];`),
        ]}
      />
    </Section>
  );
}

function EventsGetSection() {
  return (
    <Section id="events-get">
      <EndpointTitle>Get Event</EndpointTitle>
      <Endpoint method="GET" path="/v1/events/:eventId" />
      <P>Returns full event details including organizer, game state, gallery, and attendee counts.</P>
      <CodeBlock
        samples={[
          curl(`curl "https://api.nextvibe.co/v1/events/evt_abc123" \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`const { data: event } = await fetch(
  "https://api.nextvibe.co/v1/events/evt_abc123",
  { headers: { Authorization: \`Bearer \${TOKEN}\` } }
).then(r => r.json());

console.log(event.name, event.status, event.attendeeCount);`),
          python(`res = requests.get("https://api.nextvibe.co/v1/events/evt_abc123",
    headers={"Authorization": f"Bearer {TOKEN}"})
event = res.json()["data"]`),
          php(`$res = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/events/evt_abc123',
    false,
    stream_context_create(['http' => ['header' => "Authorization: Bearer $TOKEN"]])
), true);
$event = $res['data'];`),
        ]}
      />
    </Section>
  );
}

function EventsCreateSection() {
  return (
    <Section id="events-create">
      <EndpointTitle>Create Event</EndpointTitle>
      <Endpoint method="POST" path="/v1/events" />
      <P>Creates a new event in <Code>DRAFT</Code> status. Upload media separately to object storage, then pass the resulting keys here.</P>
      <ParamTable
        params={[
          { name: "name", type: "string", required: true, description: "Event display name." },
          { name: "description", type: "string", required: true, description: "Full event description." },
          { name: "startDateTime", type: "ISO 8601", required: true, description: "Event start time in UTC." },
          { name: "endDateTime", type: "ISO 8601", required: true, description: "Event end time in UTC." },
          { name: "eventMode", type: "enum", required: true, description: '"onsite" | "virtual" | "hybrid"' },
          { name: "eventType", type: "enum", required: true, description: '"free" | "premium"' },
          { name: "category", type: "string", required: true, description: "Event category slug, e.g. \"technology\"." },
          { name: "isPublic", type: "boolean", description: "Whether the event is publicly discoverable. Default: false." },
          { name: "maxCapacity", type: "number", description: "Max attendee count. Omit for unlimited." },
          { name: "flierUrl", type: "string", description: "Pre-uploaded flier image URL." },
          { name: "backdropUrl", type: "string", description: "Pre-uploaded backdrop image URL." },
          { name: "locationName", type: "string", description: "Human-readable venue name." },
          { name: "latitude", type: "string", description: "Venue latitude (onsite/hybrid only)." },
          { name: "longitude", type: "string", description: "Venue longitude (onsite/hybrid only)." },
        ]}
      />
      <CodeBlock
        samples={[
          curl(`curl -X POST https://api.nextvibe.co/v1/events \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Afrobeats Night",
    "description": "An evening of live Afrobeats performances.",
    "startDateTime": "2027-03-15T20:00:00Z",
    "endDateTime": "2027-03-16T02:00:00Z",
    "eventMode": "onsite",
    "eventType": "free",
    "category": "music",
    "isPublic": true,
    "locationName": "Eko Hotel, Lagos",
    "latitude": "6.4310",
    "longitude": "3.4210"
  }'`),
          js(`const res = await fetch("https://api.nextvibe.co/v1/events", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    name: "Afrobeats Night",
    description: "An evening of live Afrobeats performances.",
    startDateTime: "2027-03-15T20:00:00Z",
    endDateTime: "2027-03-16T02:00:00Z",
    eventMode: "onsite",
    eventType: "free",
    category: "music",
    isPublic: true,
    locationName: "Eko Hotel, Lagos",
    latitude: "6.4310",
    longitude: "3.4210",
  }),
});
const { data: event } = await res.json();
console.log("Created event:", event.id);`),
          python(`import requests
event = requests.post("https://api.nextvibe.co/v1/events",
    headers={"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json"},
    json={
        "name": "Afrobeats Night",
        "description": "An evening of live Afrobeats performances.",
        "startDateTime": "2027-03-15T20:00:00Z",
        "endDateTime": "2027-03-16T02:00:00Z",
        "eventMode": "onsite",
        "eventType": "free",
        "category": "music",
        "isPublic": True,
        "locationName": "Eko Hotel, Lagos",
    }).json()
event_id = event["data"]["id"]`),
          php(`<?php
$data = [
    'name' => 'Afrobeats Night',
    'description' => 'An evening of live Afrobeats performances.',
    'startDateTime' => '2027-03-15T20:00:00Z',
    'endDateTime' => '2027-03-16T02:00:00Z',
    'eventMode' => 'onsite',
    'eventType' => 'free',
    'category' => 'music',
    'isPublic' => true,
    'locationName' => 'Eko Hotel, Lagos',
];

$ctx = stream_context_create(['http' => [
    'method'  => 'POST',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode($data),
]]);
$res = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/events', false, $ctx
), true);
$eventId = $res['data']['id'];`),
        ]}
      />
    </Section>
  );
}

function EventsUpdateSection() {
  return (
    <Section id="events-update">
      <EndpointTitle>Update Event</EndpointTitle>
      <Endpoint method="PATCH" path="/v1/events/:eventId" />
      <P>Partial update — send only the fields you want to change. Null and undefined fields are ignored.</P>
      <CodeBlock
        samples={[
          curl(`curl -X PATCH https://api.nextvibe.co/v1/events/evt_abc123 \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"name": "Afrobeats Night Vol. 2", "maxCapacity": 500}'`),
          js(`await fetch("https://api.nextvibe.co/v1/events/evt_abc123", {
  method: "PATCH",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ name: "Afrobeats Night Vol. 2", maxCapacity: 500 }),
});`),
          python(`requests.patch("https://api.nextvibe.co/v1/events/evt_abc123",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"name": "Afrobeats Night Vol. 2", "maxCapacity": 500})`),
          php(`$ctx = stream_context_create(['http' => [
    'method'  => 'PATCH',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode(['name' => 'Afrobeats Night Vol. 2', 'maxCapacity' => 500]),
]]);
file_get_contents('https://api.nextvibe.co/v1/events/evt_abc123', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function EventsStatusSection() {
  return (
    <Section id="events-status">
      <EndpointTitle>Update Event Status</EndpointTitle>
      <Endpoint method="PATCH" path="/v1/events/:eventId/status" />
      <P>Transition an event through its lifecycle.</P>
      <ParamTable
        params={[
          {
            name: "status",
            type: "enum",
            required: true,
            description: '"PUBLISHED" — make the event live. "CANCELLED" — cancel a published event. "ENDED" — close a live event.',
          },
        ]}
      />
      <Callout type="warning">
        Publishing may require an active billing plan depending on the features (games, vibe tags) attached to the event. Use{" "}
        <Code>GET /v1/organizer-payments/publish-preview/:eventId</Code> to check pricing before calling this endpoint.
      </Callout>
      <CodeBlock
        samples={[
          curl(`# Publish
curl -X PATCH https://api.nextvibe.co/v1/events/evt_abc123/status \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"status": "PUBLISHED"}'

# End
curl -X PATCH https://api.nextvibe.co/v1/events/evt_abc123/status \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"status": "ENDED"}'`),
          js(`// Publish
await fetch("https://api.nextvibe.co/v1/events/evt_abc123/status", {
  method: "PATCH",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ status: "PUBLISHED" }),
});`),
          python(`requests.patch(
    "https://api.nextvibe.co/v1/events/evt_abc123/status",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"status": "PUBLISHED"}
)`),
          php(`$ctx = stream_context_create(['http' => [
    'method'  => 'PATCH',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode(['status' => 'PUBLISHED']),
]]);
file_get_contents('https://api.nextvibe.co/v1/events/evt_abc123/status', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function EventsDeleteSection() {
  return (
    <Section id="events-delete">
      <EndpointTitle>Delete Event</EndpointTitle>
      <Endpoint method="DELETE" path="/v1/events/:eventId" />
      <P>Permanently deletes a draft event. Published or ended events cannot be deleted; cancel them instead.</P>
      <CodeBlock
        samples={[
          curl(`curl -X DELETE https://api.nextvibe.co/v1/events/evt_abc123 \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`await fetch("https://api.nextvibe.co/v1/events/evt_abc123", {
  method: "DELETE",
  headers: { Authorization: \`Bearer \${TOKEN}\` },
});`),
          python(`requests.delete("https://api.nextvibe.co/v1/events/evt_abc123",
    headers={"Authorization": f"Bearer {TOKEN}"})`),
          php(`$ctx = stream_context_create(['http' => [
    'method' => 'DELETE',
    'header' => "Authorization: Bearer $TOKEN",
]]);
file_get_contents('https://api.nextvibe.co/v1/events/evt_abc123', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function EventsRsvpSection() {
  return (
    <Section id="events-rsvp">
      <EndpointTitle>RSVP</EndpointTitle>
      <Endpoint method="POST" path="/v1/events/:eventId/rsvp" />
      <P>Confirm, waitlist, or cancel an attendee's RSVP for a free event.</P>
      <ParamTable
        params={[
          { name: "status", type: "enum", required: true, description: '"CONFIRMED" | "WAITLIST" | "CANCELLED"' },
          { name: "ticketTierId", type: "string", description: "Ticket tier ID for premium events." },
        ]}
      />
      <CodeBlock
        samples={[
          curl(`curl -X POST https://api.nextvibe.co/v1/events/evt_abc123/rsvp \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"status": "CONFIRMED"}'`),
          js(`await fetch("https://api.nextvibe.co/v1/events/evt_abc123/rsvp", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ status: "CONFIRMED" }),
});`),
          python(`requests.post("https://api.nextvibe.co/v1/events/evt_abc123/rsvp",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"status": "CONFIRMED"})`),
          php(`$ctx = stream_context_create(['http' => [
    'method'  => 'POST',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode(['status' => 'CONFIRMED']),
]]);
file_get_contents('https://api.nextvibe.co/v1/events/evt_abc123/rsvp', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function EventsCheckinSection() {
  return (
    <Section id="events-checkin">
      <EndpointTitle>Check-In</EndpointTitle>
      <Endpoint method="POST" path="/v1/events/checkin" />
      <P>
        Check an attendee into an event using the event's QR code value. The QR code is provided in the
        event's <Code>qrCodeUrl</Code> field — scan and extract the code string, then send it here.
      </P>
      <ParamTable
        params={[
          { name: "qrCode", type: "string", required: true, description: "The raw QR code string from the event's QR code image." },
        ]}
      />
      <CodeBlock
        samples={[
          curl(`curl -X POST https://api.nextvibe.co/v1/events/checkin \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"qrCode": "nv_evt_abc123_checkin"}'`),
          js(`await fetch("https://api.nextvibe.co/v1/events/checkin", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ qrCode: "nv_evt_abc123_checkin" }),
});`),
          python(`requests.post("https://api.nextvibe.co/v1/events/checkin",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"qrCode": "nv_evt_abc123_checkin"})`),
          php(`$ctx = stream_context_create(['http' => [
    'method'  => 'POST',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode(['qrCode' => 'nv_evt_abc123_checkin']),
]]);
file_get_contents('https://api.nextvibe.co/v1/events/checkin', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function EventsAttendeesSection() {
  return (
    <Section id="events-attendees">
      <EndpointTitle>List Attendees</EndpointTitle>
      <Endpoint method="GET" path="/v1/events/:eventId/attendees" />
      <P>Returns paginated list of attendees. Requires OWNER, SUPER_ADMIN, or CO_ORGANIZER role on the event.</P>
      <ParamTable
        params={[
          { name: "page", type: "number", description: "Page number. Default: 1." },
          { name: "limit", type: "number", description: "Items per page. Default: 20." },
        ]}
      />
      <CodeBlock
        samples={[
          curl(`curl "https://api.nextvibe.co/v1/events/evt_abc123/attendees?page=1&limit=50" \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`const res = await fetch(
  "https://api.nextvibe.co/v1/events/evt_abc123/attendees?page=1&limit=50",
  { headers: { Authorization: \`Bearer \${TOKEN}\` } }
);
const { data } = await res.json();
// data.data = attendee array, data.meta = pagination`),
          python(`res = requests.get(
    "https://api.nextvibe.co/v1/events/evt_abc123/attendees",
    params={"page": 1, "limit": 50},
    headers={"Authorization": f"Bearer {TOKEN}"}
)
attendees = res.json()["data"]["data"]`),
          php(`$ctx = stream_context_create(['http' => [
    'header' => "Authorization: Bearer $TOKEN",
]]);
$res = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/events/evt_abc123/attendees?page=1&limit=50',
    false, $ctx
), true);
$attendees = $res['data']['data'];`),
        ]}
      />
    </Section>
  );
}

function EventsManagedSection() {
  return (
    <Section id="events-managed">
      <EndpointTitle>Managed Events</EndpointTitle>
      <Endpoint method="GET" path="/v1/events/me/managed" />
      <P>
        Returns all events where the authenticated user holds a team role (OWNER, SUPER_ADMIN, or CO_ORGANIZER).
        Each record includes the user's role, attendance stats, and feature flags.
      </P>
      <CodeBlock
        samples={[
          curl(`curl https://api.nextvibe.co/v1/events/me/managed \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`const { data: events } = await fetch(
  "https://api.nextvibe.co/v1/events/me/managed",
  { headers: { Authorization: \`Bearer \${TOKEN}\` } }
).then(r => r.json());

events.forEach(e => {
  console.log(e.name, e.myRole, e.attendingCount);
});`),
          python(`events = requests.get(
    "https://api.nextvibe.co/v1/events/me/managed",
    headers={"Authorization": f"Bearer {TOKEN}"}
).json()["data"]`),
          php(`$res = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/events/me/managed',
    false,
    stream_context_create(['http' => ['header' => "Authorization: Bearer $TOKEN"]])
), true);
$events = $res['data'];`),
        ]}
      />
    </Section>
  );
}

function EventsDiscoverSection() {
  return (
    <Section id="events-discover">
      <EndpointTitle>Discover Public Events</EndpointTitle>
      <Endpoint method="GET" path="/v1/discover/decembizzy" auth={false} />
      <P>
        Returns published, public events. No authentication required — suitable for public discovery pages.
      </P>
      <ParamTable
        params={[
          { name: "page", type: "number", description: "Page number. Default: 1." },
          { name: "limit", type: "number", description: "Items per page. Default: 20." },
        ]}
      />
      <CodeBlock
        samples={[
          curl(`curl "https://api.nextvibe.co/v1/discover/decembizzy?page=1&limit=20"`),
          js(`const res = await fetch(
  "https://api.nextvibe.co/v1/discover/decembizzy?page=1&limit=20"
);
const { data } = await res.json();
const events = data.data;`),
          python(`res = requests.get(
    "https://api.nextvibe.co/v1/discover/decembizzy",
    params={"page": 1, "limit": 20}
)
events = res.json()["data"]["data"]`),
          php(`$res = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/discover/decembizzy?page=1&limit=20'
), true);
$events = $res['data']['data'];`),
        ]}
      />
    </Section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GAMIFICATION
// ─────────────────────────────────────────────────────────────────────────────

function GameOverviewSection() {
  return (
    <Section id="gamification">
      <SectionTitle>Gamification</SectionTitle>
      <P>
        Gamification is organised into <strong className="text-white">sessions</strong> and <strong className="text-white">rounds</strong>.
        A session belongs to one event and can contain multiple rounds of different game types.
      </P>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 my-5 sm:my-6">
        {[
          ["trivia", "Multiple-choice questions, correct option checked server-side."],
          ["wordPuzzle", "Letter grid where players trace hidden words."],
          ["thisOrThat", "Binary choice — no right answer, results tracked."],
          ["twoTruthsOneLie", "Three statements, players identify the lie."],
          ["bingo", "Attendee-driven bingo card."],
          ["spinTheWheel", "Randomised prize wheel. Each slice has configurable rarity and stock."],
          ["poll", "Opinion poll with aggregated vote counts returned live."],
        ].map(([type, desc]) => (
          <div key={type} className="flex items-start gap-3 p-3 sm:p-3.5 rounded-lg bg-muted border border-border">
            <div className="shrink-0 mt-0.5"><Code>{type}</Code></div>
            <span className="text-xs text-muted-foreground leading-relaxed">{desc}</span>
          </div>
        ))}
      </div>
    </Section>
  );
}

function GameSessionsListSection() {
  return (
    <Section id="game-sessions-list">
      <EndpointTitle>List Game Sessions</EndpointTitle>
      <Endpoint method="GET" path="/v1/events/:eventId/game-sessions" />
      <P>Returns all game sessions attached to an event.</P>
      <CodeBlock
        samples={[
          curl(`curl "https://api.nextvibe.co/v1/events/evt_abc123/game-sessions" \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`const { data: sessions } = await fetch(
  "https://api.nextvibe.co/v1/events/evt_abc123/game-sessions",
  { headers: { Authorization: \`Bearer \${TOKEN}\` } }
).then(r => r.json());`),
          python(`sessions = requests.get(
    "https://api.nextvibe.co/v1/events/evt_abc123/game-sessions",
    headers={"Authorization": f"Bearer {TOKEN}"}
).json()["data"]`),
          php(`$res = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/events/evt_abc123/game-sessions',
    false,
    stream_context_create(['http' => ['header' => "Authorization: Bearer $TOKEN"]])
), true);`),
        ]}
      />
    </Section>
  );
}

function GameSessionsCreateSection() {
  return (
    <Section id="game-sessions-create">
      <EndpointTitle>Create Game Session</EndpointTitle>
      <Endpoint method="POST" path="/v1/events/:eventId/game-sessions" />
      <P>Creates a new game session for the event. After creation, add rounds to it.</P>
      <ParamTable
        params={[
          { name: "title", type: "string", description: "Session display name." },
          { name: "maxWinners", type: "number", description: "Max number of players who can win rewards." },
          { name: "gameDuration", type: "number", description: "Total session duration in seconds." },
        ]}
      />
      <CodeBlock
        samples={[
          curl(`curl -X POST https://api.nextvibe.co/v1/events/evt_abc123/game-sessions \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "Night Quiz Challenge",
    "maxWinners": 5,
    "gameDuration": 1800
  }'`),
          js(`const { data: session } = await fetch(
  "https://api.nextvibe.co/v1/events/evt_abc123/game-sessions",
  {
    method: "POST",
    headers: {
      Authorization: \`Bearer \${TOKEN}\`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: "Night Quiz Challenge",
      maxWinners: 5,
      gameDuration: 1800,
    }),
  }
).then(r => r.json());

const sessionId = session.id;`),
          python(`session = requests.post(
    "https://api.nextvibe.co/v1/events/evt_abc123/game-sessions",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"title": "Night Quiz Challenge", "maxWinners": 5, "gameDuration": 1800}
).json()["data"]
session_id = session["id"]`),
          php(`$ctx = stream_context_create(['http' => [
    'method'  => 'POST',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode([
        'title'       => 'Night Quiz Challenge',
        'maxWinners'  => 5,
        'gameDuration' => 1800,
    ]),
]]);
$res = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/events/evt_abc123/game-sessions', false, $ctx
), true);
$sessionId = $res['data']['id'];`),
        ]}
      />
    </Section>
  );
}

function GameSessionsUpdateSection() {
  return (
    <Section id="game-sessions-update">
      <EndpointTitle>Update Game Session</EndpointTitle>
      <Endpoint method="PATCH" path="/v1/game-sessions/:sessionId" />
      <P>Update session-level metadata. Use <Code>GET /v1/game-sessions/:id/edit-policy</Code> to verify the session is still editable before calling this.</P>
      <CodeBlock
        samples={[
          curl(`curl -X PATCH https://api.nextvibe.co/v1/game-sessions/gs_xyz789 \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"title": "Grand Finale Quiz", "maxWinners": 10}'`),
          js(`await fetch("https://api.nextvibe.co/v1/game-sessions/gs_xyz789", {
  method: "PATCH",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ title: "Grand Finale Quiz", maxWinners: 10 }),
});`),
          python(`requests.patch("https://api.nextvibe.co/v1/game-sessions/gs_xyz789",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"title": "Grand Finale Quiz", "maxWinners": 10})`),
          php(`$ctx = stream_context_create(['http' => [
    'method'  => 'PATCH',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode(['title' => 'Grand Finale Quiz', 'maxWinners' => 10]),
]]);
file_get_contents('https://api.nextvibe.co/v1/game-sessions/gs_xyz789', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function GameSessionsStatusSection() {
  return (
    <Section id="game-sessions-status">
      <EndpointTitle>Update Session / Round Status</EndpointTitle>
      <Endpoint method="PATCH" path="/v1/game-sessions/:roundId/status" />
      <Endpoint method="PATCH" path="/v1/game-rounds/:roundId/status" />
      <P>
        Start or end a game session or an individual round. Organizer only. Status transitions:
        <Code>ACTIVE</Code> → <Code>ENDED</Code>.
      </P>
      <ParamTable
        params={[
          { name: "status", type: "enum", required: true, description: '"ACTIVE" | "ENDED"' },
        ]}
      />
      <CodeBlock
        samples={[
          curl(`# Start a session
curl -X PATCH https://api.nextvibe.co/v1/game-sessions/gs_xyz789/status \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"status": "ACTIVE"}'

# Start a specific round
curl -X PATCH https://api.nextvibe.co/v1/game-rounds/gr_round1/status \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"status": "ACTIVE"}'`),
          js(`// Start a session
await fetch("https://api.nextvibe.co/v1/game-sessions/gs_xyz789/status", {
  method: "PATCH",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ status: "ACTIVE" }),
});`),
          python(`requests.patch("https://api.nextvibe.co/v1/game-sessions/gs_xyz789/status",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"status": "ACTIVE"})`),
          php(`$ctx = stream_context_create(['http' => [
    'method'  => 'PATCH',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode(['status' => 'ACTIVE']),
]]);
file_get_contents('https://api.nextvibe.co/v1/game-sessions/gs_xyz789/status', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function GameRoundsAddSection() {
  return (
    <Section id="game-rounds-add">
      <EndpointTitle>Add Round</EndpointTitle>
      <Endpoint method="POST" path="/v1/game-sessions/:sessionId/rounds" />
      <P>Adds a game round to an existing session. Each round specifies its type and configuration object.</P>
      <Callout type="tip">
        Use the <NavLink label="AI Draft" onClick={() => {}} /> endpoint to generate round content automatically instead of crafting questions manually.
      </Callout>
      <CodeBlock
        samples={[
          curl(`curl -X POST https://api.nextvibe.co/v1/game-sessions/gs_xyz789/rounds \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "Trivia Round 1",
    "gameType": "trivia",
    "orderIndex": 0,
    "config": {
      "questions": [
        {
          "question": "What year was Lagos founded?",
          "options": ["1861", "1900", "1920", "1960"],
          "correctOption": "1861"
        }
      ]
    }
  }'`),
          js(`await fetch("https://api.nextvibe.co/v1/game-sessions/gs_xyz789/rounds", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    title: "Trivia Round 1",
    gameType: "trivia",
    orderIndex: 0,
    config: {
      questions: [
        {
          question: "What year was Lagos founded?",
          options: ["1861", "1900", "1920", "1960"],
          correctOption: "1861",
        },
      ],
    },
  }),
});`),
          python(`requests.post(
    "https://api.nextvibe.co/v1/game-sessions/gs_xyz789/rounds",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={
        "title": "Trivia Round 1",
        "gameType": "trivia",
        "orderIndex": 0,
        "config": {
            "questions": [{
                "question": "What year was Lagos founded?",
                "options": ["1861", "1900", "1920", "1960"],
                "correctOption": "1861",
            }]
        }
    }
)`),
          php(`$config = [
    'title'      => 'Trivia Round 1',
    'gameType'   => 'trivia',
    'orderIndex' => 0,
    'config'     => [
        'questions' => [[
            'question'      => 'What year was Lagos founded?',
            'options'       => ['1861', '1900', '1920', '1960'],
            'correctOption' => '1861',
        ]]
    ]
];
$ctx = stream_context_create(['http' => [
    'method'  => 'POST',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode($config),
]]);
file_get_contents('https://api.nextvibe.co/v1/game-sessions/gs_xyz789/rounds', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function GameRoundsUpdateSection() {
  return (
    <Section id="game-rounds-update">
      <EndpointTitle>Update Round</EndpointTitle>
      <Endpoint method="PATCH" path="/v1/game-rounds/:roundId" />
      <P>Partial update for a round. Only available while the round is not yet active (check edit policy first).</P>
      <CodeBlock
        samples={[
          curl(`curl -X PATCH https://api.nextvibe.co/v1/game-rounds/gr_round1 \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"title": "Lightning Round"}'`),
          js(`await fetch("https://api.nextvibe.co/v1/game-rounds/gr_round1", {
  method: "PATCH",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ title: "Lightning Round" }),
});`),
          python(`requests.patch("https://api.nextvibe.co/v1/game-rounds/gr_round1",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"title": "Lightning Round"})`),
          php(`$ctx = stream_context_create(['http' => [
    'method'  => 'PATCH',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode(['title' => 'Lightning Round']),
]]);
file_get_contents('https://api.nextvibe.co/v1/game-rounds/gr_round1', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function GameRoundsDeleteSection() {
  return (
    <Section id="game-rounds-delete">
      <EndpointTitle>Delete Round</EndpointTitle>
      <Endpoint method="DELETE" path="/v1/game-rounds/:roundId" />
      <P>Removes a round from a session. Not permitted once the round has started.</P>
      <CodeBlock
        samples={[
          curl(`curl -X DELETE https://api.nextvibe.co/v1/game-rounds/gr_round1 \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`await fetch("https://api.nextvibe.co/v1/game-rounds/gr_round1", {
  method: "DELETE",
  headers: { Authorization: \`Bearer \${TOKEN}\` },
});`),
          python(`requests.delete("https://api.nextvibe.co/v1/game-rounds/gr_round1",
    headers={"Authorization": f"Bearer {TOKEN}"})`),
          php(`$ctx = stream_context_create(['http' => [
    'method' => 'DELETE',
    'header' => "Authorization: Bearer $TOKEN",
]]);
file_get_contents('https://api.nextvibe.co/v1/game-rounds/gr_round1', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function GameJoinSection() {
  return (
    <Section id="game-join">
      <EndpointTitle>Join Game Session</EndpointTitle>
      <Endpoint method="POST" path="/v1/game-sessions/:sessionId/join" />
      <P>Registers the authenticated user as a participant in the session.</P>
      <CodeBlock
        samples={[
          curl(`curl -X POST https://api.nextvibe.co/v1/game-sessions/gs_xyz789/join \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`await fetch("https://api.nextvibe.co/v1/game-sessions/gs_xyz789/join", {
  method: "POST",
  headers: { Authorization: \`Bearer \${TOKEN}\` },
});`),
          python(`requests.post("https://api.nextvibe.co/v1/game-sessions/gs_xyz789/join",
    headers={"Authorization": f"Bearer {TOKEN}"})`),
          php(`$ctx = stream_context_create(['http' => [
    'method' => 'POST',
    'header' => "Authorization: Bearer $TOKEN",
]]);
file_get_contents('https://api.nextvibe.co/v1/game-sessions/gs_xyz789/join', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function GameAnswerSection() {
  return (
    <Section id="game-answer">
      <EndpointTitle>Answer Question</EndpointTitle>
      <Endpoint method="POST" path="/v1/game-rounds/:roundId/answer" />
      <P>
        Submits an answer to a single question in a round. The server validates correctness — answer
        options never include the correct answer to prevent client-side cheating. First answer is final.
      </P>
      <Callout type="info">
        For word puzzle rounds, send <Code>startCell</Code> and <Code>endCell</Code> (grid coordinates) instead of <Code>answer</Code>.
        For anonymous players, include the <Code>X-Anonymous-Id</Code> header.
      </Callout>
      <ParamTable
        params={[
          { name: "questionIndex", type: "number", description: "0-based index of the question." },
          { name: "answer", type: "number", description: "Selected option index (trivia, this-or-that)." },
          { name: "startCell", type: "[number, number]", description: "Word start cell [row, col] (word puzzle only)." },
          { name: "endCell", type: "[number, number]", description: "Word end cell [row, col] (word puzzle only)." },
        ]}
      />
      <CodeBlock
        samples={[
          curl(`# Trivia answer
curl -X POST https://api.nextvibe.co/v1/game-rounds/gr_round1/answer \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"questionIndex": 0, "answer": 2}'

# Word puzzle — trace a word
curl -X POST https://api.nextvibe.co/v1/game-rounds/gr_round1/answer \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"startCell": [0, 0], "endCell": [0, 5]}'`),
          js(`// Trivia
await fetch("https://api.nextvibe.co/v1/game-rounds/gr_round1/answer", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ questionIndex: 0, answer: 2 }),
});

// Word puzzle
await fetch("https://api.nextvibe.co/v1/game-rounds/gr_round1/answer", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ startCell: [0, 0], endCell: [0, 5] }),
});`),
          python(`# Trivia
requests.post("https://api.nextvibe.co/v1/game-rounds/gr_round1/answer",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"questionIndex": 0, "answer": 2})

# Word puzzle
requests.post("https://api.nextvibe.co/v1/game-rounds/gr_round1/answer",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"startCell": [0, 0], "endCell": [0, 5]})`),
          php(`// Trivia
$ctx = stream_context_create(['http' => [
    'method'  => 'POST',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode(['questionIndex' => 0, 'answer' => 2]),
]]);
file_get_contents('https://api.nextvibe.co/v1/game-rounds/gr_round1/answer', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function GameSubmitSection() {
  return (
    <Section id="game-submit">
      <EndpointTitle>Submit Round</EndpointTitle>
      <Endpoint method="POST" path="/v1/game-rounds/:roundId/submit" />
      <P>Submits the full round in one call — useful for batch answer submission at round end.</P>
      <ParamTable
        params={[
          { name: "answers", type: "array", required: true, description: "Array of selected option indices or answer values." },
          { name: "metadata.timeTakenMs", type: "number", description: "Total time taken in milliseconds (used for tiebreaking)." },
        ]}
      />
      <CodeBlock
        samples={[
          curl(`curl -X POST https://api.nextvibe.co/v1/game-rounds/gr_round1/submit \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "answers": [2, 0, 1, 3],
    "metadata": { "timeTakenMs": 42000 }
  }'`),
          js(`await fetch("https://api.nextvibe.co/v1/game-rounds/gr_round1/submit", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    answers: [2, 0, 1, 3],
    metadata: { timeTakenMs: 42000 },
  }),
});`),
          python(`requests.post("https://api.nextvibe.co/v1/game-rounds/gr_round1/submit",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"answers": [2, 0, 1, 3], "metadata": {"timeTakenMs": 42000}})`),
          php(`$ctx = stream_context_create(['http' => [
    'method'  => 'POST',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode(['answers' => [2, 0, 1, 3], 'metadata' => ['timeTakenMs' => 42000]]),
]]);
file_get_contents('https://api.nextvibe.co/v1/game-rounds/gr_round1/submit', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function GameLeaderboardSection() {
  return (
    <Section id="game-leaderboard">
      <EndpointTitle>Session Leaderboard</EndpointTitle>
      <Endpoint method="GET" path="/v1/game-sessions/:sessionId/leaderboard" />
      <P>Returns ranked player scores for the session. Poll frequently (every 5–10 s) to keep a live scoreboard.</P>
      <CodeBlock
        samples={[
          curl(`curl "https://api.nextvibe.co/v1/game-sessions/gs_xyz789/leaderboard" \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`const { data: board } = await fetch(
  "https://api.nextvibe.co/v1/game-sessions/gs_xyz789/leaderboard",
  { headers: { Authorization: \`Bearer \${TOKEN}\` } }
).then(r => r.json());

board.forEach((entry, i) => {
  console.log(\`#\${i + 1} \${entry.displayName} — \${entry.totalScore} pts\`);
});`),
          python(`board = requests.get(
    "https://api.nextvibe.co/v1/game-sessions/gs_xyz789/leaderboard",
    headers={"Authorization": f"Bearer {TOKEN}"}
).json()["data"]

for i, entry in enumerate(board, 1):
    print(f"#{i} {entry['displayName']} — {entry['totalScore']} pts")`),
          php(`$res = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/game-sessions/gs_xyz789/leaderboard',
    false,
    stream_context_create(['http' => ['header' => "Authorization: Bearer $TOKEN"]])
), true);
$leaderboard = $res['data'];`),
        ]}
      />
    </Section>
  );
}

function GameActiveStatusSection() {
  return (
    <Section id="game-active-status">
      <EndpointTitle>Active Game Status</EndpointTitle>
      <Endpoint method="GET" path="/v1/events/:eventId/active-game-status" />
      <P>
        Returns whether the user is checked in and which game session (if any) is currently active.
        Poll this on the event page to know when to surface the game UI.
      </P>
      <CodeBlock
        samples={[
          curl(`curl "https://api.nextvibe.co/v1/events/evt_abc123/active-game-status" \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`const { data } = await fetch(
  "https://api.nextvibe.co/v1/events/evt_abc123/active-game-status",
  { headers: { Authorization: \`Bearer \${TOKEN}\` } }
).then(r => r.json());

if (data.activeSession) {
  navigateToGame(data.activeSession.id);
}`),
          python(`status = requests.get(
    "https://api.nextvibe.co/v1/events/evt_abc123/active-game-status",
    headers={"Authorization": f"Bearer {TOKEN}"}
).json()["data"]`),
          php(`$res = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/events/evt_abc123/active-game-status',
    false,
    stream_context_create(['http' => ['header' => "Authorization: Bearer $TOKEN"]])
), true);`),
        ]}
      />
    </Section>
  );
}

function GameTokenJoinSection() {
  return (
    <Section id="game-token-join">
      <EndpointTitle>Join by Share Token</EndpointTitle>
      <Endpoint method="GET" path="/v1/games/t/:token" auth={false} />
      <Endpoint method="POST" path="/v1/games/join/:token" />
      <P>
        Each game session has a viral share token. Send users to your app with the token in the URL — GET
        to fetch session details, POST to join. Signed-in users are identified by their bearer token;
        anonymous guests use <Code>X-Anonymous-Id</Code>.
      </P>
      <CodeBlock
        samples={[
          curl(`# Get session by token (no auth)
curl "https://api.nextvibe.co/v1/games/t/abc_share_token"

# Join by token
curl -X POST "https://api.nextvibe.co/v1/games/join/abc_share_token" \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`// No auth needed for preview
const { data: session } = await fetch(
  "https://api.nextvibe.co/v1/games/t/abc_share_token"
).then(r => r.json());

// Join (requires auth)
await fetch("https://api.nextvibe.co/v1/games/join/abc_share_token", {
  method: "POST",
  headers: { Authorization: \`Bearer \${TOKEN}\` },
});`),
          python(`# Preview (no auth)
session = requests.get("https://api.nextvibe.co/v1/games/t/abc_share_token").json()["data"]

# Join
requests.post("https://api.nextvibe.co/v1/games/join/abc_share_token",
    headers={"Authorization": f"Bearer {TOKEN}"})`),
          php(`// Preview
$session = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/games/t/abc_share_token'
), true)['data'];

// Join
$ctx = stream_context_create(['http' => [
    'method' => 'POST',
    'header' => "Authorization: Bearer $TOKEN",
]]);
file_get_contents('https://api.nextvibe.co/v1/games/join/abc_share_token', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function GameAnonSection() {
  return (
    <Section id="game-anon">
      <EndpointTitle>Anonymous Play</EndpointTitle>
      <P>
        Players who haven't registered can still play via share links. Generate a UUID client-side, store
        it in <Code>localStorage</Code>, and send it as the <Code>anonymousId</Code> body field plus the{" "}
        <Code>X-Anonymous-Id</Code> header on every request.
      </P>
      <Endpoint method="POST" path="/v1/games/anonymous/join/:token" auth={false} />
      <Endpoint method="POST" path="/v1/games/anonymous/rounds/:roundId/submit" auth={false} />
      <Endpoint method="POST" path="/v1/games/anonymous/merge" />
      <Callout type="tip">
        When an anonymous player registers, call <Code>POST /v1/games/anonymous/merge</Code> to transfer
        their scores to their new account.
      </Callout>
      <CodeBlock
        samples={[
          curl(`# Generate and store an anonymous ID (do this once, persist it)
ANON_ID=$(uuidgen)

# Join anonymously
curl -X POST "https://api.nextvibe.co/v1/games/anonymous/join/abc_share_token" \\
  -H "X-Anonymous-Id: $ANON_ID" \\
  -H "Content-Type: application/json" \\
  -d '{"anonymousId": "'"$ANON_ID"'"}'

# Submit round anonymously
curl -X POST "https://api.nextvibe.co/v1/games/anonymous/rounds/gr_round1/submit" \\
  -H "X-Anonymous-Id: $ANON_ID" \\
  -H "Content-Type: application/json" \\
  -d '{
    "anonymousId": "'"$ANON_ID"'",
    "answers": [1, 0, 2],
    "metadata": { "timeTakenMs": 30000 }
  }'`),
          js(`// Store once and reuse
const ANON_ID = localStorage.getItem("nvAnonId") ?? crypto.randomUUID();
localStorage.setItem("nvAnonId", ANON_ID);

// Join
await fetch("https://api.nextvibe.co/v1/games/anonymous/join/abc_share_token", {
  method: "POST",
  headers: {
    "X-Anonymous-Id": ANON_ID,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ anonymousId: ANON_ID }),
});

// After registration — merge anonymous scores into new account
await fetch("https://api.nextvibe.co/v1/games/anonymous/merge", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${NEW_USER_TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    anonymousId: ANON_ID,
    confirmedEventIds: ["evt_abc123"],
  }),
});`),
          python(`import uuid, json

anon_id = str(uuid.uuid4())  # persist this per user

# Join
requests.post(
    "https://api.nextvibe.co/v1/games/anonymous/join/abc_share_token",
    headers={"X-Anonymous-Id": anon_id},
    json={"anonymousId": anon_id}
)

# Submit
requests.post(
    "https://api.nextvibe.co/v1/games/anonymous/rounds/gr_round1/submit",
    headers={"X-Anonymous-Id": anon_id},
    json={"anonymousId": anon_id, "answers": [1, 0, 2], "metadata": {"timeTakenMs": 30000}}
)`),
          php(`$anonId = session_id() ?: bin2hex(random_bytes(16)); // persist per visitor

// Join
$ctx = stream_context_create(['http' => [
    'method'  => 'POST',
    'header'  => "X-Anonymous-Id: $anonId\r\nContent-Type: application/json",
    'content' => json_encode(['anonymousId' => $anonId]),
]]);
file_get_contents(
    'https://api.nextvibe.co/v1/games/anonymous/join/abc_share_token',
    false, $ctx
);`),
        ]}
      />
    </Section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// REWARDS
// ─────────────────────────────────────────────────────────────────────────────

function RewardsSection() {
  return (
    <Section id="rewards">
      <SectionTitle>Rewards</SectionTitle>
      <P>
        Rewards flow through five statuses: <Code>WON</Code> → <Code>CLAIMED</Code> → <Code>APPROVED</Code> →{" "}
        <Code>FULFILLED</Code>, with <Code>REJECTED</Code> as a terminal branch off <Code>CLAIMED</Code>.
        Attendees claim rewards; organizers approve and fulfil them.
      </P>
    </Section>
  );
}

function RewardsOverviewSection() {
  return (
    <Section id="rewards-overview">
      <EndpointTitle>Event Rewards Overview</EndpointTitle>
      <Endpoint method="GET" path="/v1/events/:eventId/rewards/overview" />
      <P>
        Returns the full reward picture for the event: available tiers, winners, claim statuses, and
        summary counts. Organizer only.
      </P>
      <CodeBlock
        samples={[
          curl(`curl "https://api.nextvibe.co/v1/events/evt_abc123/rewards/overview" \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`const { data: overview } = await fetch(
  "https://api.nextvibe.co/v1/events/evt_abc123/rewards/overview",
  { headers: { Authorization: \`Bearer \${TOKEN}\` } }
).then(r => r.json());

console.log("Awaiting review:", overview.counts.awaitingReview);
console.log("Fulfilled:", overview.counts.fulfilled);`),
          python(`overview = requests.get(
    "https://api.nextvibe.co/v1/events/evt_abc123/rewards/overview",
    headers={"Authorization": f"Bearer {TOKEN}"}
).json()["data"]`),
          php(`$res = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/events/evt_abc123/rewards/overview',
    false,
    stream_context_create(['http' => ['header' => "Authorization: Bearer $TOKEN"]])
), true);
$overview = $res['data'];`),
        ]}
      />
    </Section>
  );
}

function RewardsMySection() {
  return (
    <Section id="rewards-my">
      <EndpointTitle>My Rewards</EndpointTitle>
      <Endpoint method="GET" path="/v1/my/rewards" />
      <P>Returns all rewards the authenticated user has won across all events.</P>
      <CodeBlock
        samples={[
          curl(`curl "https://api.nextvibe.co/v1/my/rewards" \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`const { data: rewards } = await fetch(
  "https://api.nextvibe.co/v1/my/rewards",
  { headers: { Authorization: \`Bearer \${TOKEN}\` } }
).then(r => r.json());`),
          python(`rewards = requests.get("https://api.nextvibe.co/v1/my/rewards",
    headers={"Authorization": f"Bearer {TOKEN}"}).json()["data"]`),
          php(`$res = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/my/rewards',
    false,
    stream_context_create(['http' => ['header' => "Authorization: Bearer $TOKEN"]])
), true);`),
        ]}
      />
    </Section>
  );
}

function RewardsClaimSection() {
  return (
    <Section id="rewards-claim">
      <EndpointTitle>Claim Reward</EndpointTitle>
      <Endpoint method="POST" path="/v1/rewards/:rewardId/claim" />
      <P>Transitions a <Code>WON</Code> reward to <Code>CLAIMED</Code>. Triggers organizer notification.</P>
      <CodeBlock
        samples={[
          curl(`curl -X POST https://api.nextvibe.co/v1/rewards/rwd_abc/claim \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`await fetch("https://api.nextvibe.co/v1/rewards/rwd_abc/claim", {
  method: "POST",
  headers: { Authorization: \`Bearer \${TOKEN}\` },
});`),
          python(`requests.post("https://api.nextvibe.co/v1/rewards/rwd_abc/claim",
    headers={"Authorization": f"Bearer {TOKEN}"})`),
          php(`$ctx = stream_context_create(['http' => [
    'method' => 'POST',
    'header' => "Authorization: Bearer $TOKEN",
]]);
file_get_contents('https://api.nextvibe.co/v1/rewards/rwd_abc/claim', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function RewardsApproveSection() {
  return (
    <Section id="rewards-approve">
      <EndpointTitle>Approve Reward</EndpointTitle>
      <Endpoint method="PATCH" path="/v1/rewards/:rewardId/approve" />
      <P>Organizer approves a claimed reward, moving it to <Code>APPROVED</Code>.</P>
      <CodeBlock
        samples={[
          curl(`curl -X PATCH https://api.nextvibe.co/v1/rewards/rwd_abc/approve \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`await fetch("https://api.nextvibe.co/v1/rewards/rwd_abc/approve", {
  method: "PATCH",
  headers: { Authorization: \`Bearer \${TOKEN}\` },
});`),
          python(`requests.patch("https://api.nextvibe.co/v1/rewards/rwd_abc/approve",
    headers={"Authorization": f"Bearer {TOKEN}"})`),
          php(`$ctx = stream_context_create(['http' => [
    'method' => 'PATCH',
    'header' => "Authorization: Bearer $TOKEN",
]]);
file_get_contents('https://api.nextvibe.co/v1/rewards/rwd_abc/approve', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function RewardsFulfilSection() {
  return (
    <Section id="rewards-fulfil">
      <EndpointTitle>Fulfil Reward</EndpointTitle>
      <Endpoint method="PATCH" path="/v1/rewards/:rewardId/fulfil" />
      <P>Marks the reward as handed over. Optionally attach a note (e.g. tracking number, redemption reference).</P>
      <ParamTable
        params={[
          { name: "fulfilmentNote", type: "string", description: "Optional. E.g. tracking reference or delivery note." },
        ]}
      />
      <CodeBlock
        samples={[
          curl(`curl -X PATCH https://api.nextvibe.co/v1/rewards/rwd_abc/fulfil \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"fulfilmentNote": "Collected at the booth — staff: Amara"}'`),
          js(`await fetch("https://api.nextvibe.co/v1/rewards/rwd_abc/fulfil", {
  method: "PATCH",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ fulfilmentNote: "Collected at the booth — staff: Amara" }),
});`),
          python(`requests.patch("https://api.nextvibe.co/v1/rewards/rwd_abc/fulfil",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"fulfilmentNote": "Collected at the booth — staff: Amara"})`),
          php(`$ctx = stream_context_create(['http' => [
    'method'  => 'PATCH',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode(['fulfilmentNote' => 'Collected at the booth']),
]]);
file_get_contents('https://api.nextvibe.co/v1/rewards/rwd_abc/fulfil', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function RewardsRejectSection() {
  return (
    <Section id="rewards-reject">
      <EndpointTitle>Reject Reward</EndpointTitle>
      <Endpoint method="PATCH" path="/v1/rewards/:rewardId/reject" />
      <P>Terminates the claim with a rejection reason. This is irreversible.</P>
      <ParamTable
        params={[
          { name: "rejectionReason", type: "string", required: true, description: "Reason shown to the attendee." },
        ]}
      />
      <CodeBlock
        samples={[
          curl(`curl -X PATCH https://api.nextvibe.co/v1/rewards/rwd_abc/reject \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"rejectionReason": "No valid ID presented at venue"}'`),
          js(`await fetch("https://api.nextvibe.co/v1/rewards/rwd_abc/reject", {
  method: "PATCH",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ rejectionReason: "No valid ID presented at venue" }),
});`),
          python(`requests.patch("https://api.nextvibe.co/v1/rewards/rwd_abc/reject",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"rejectionReason": "No valid ID presented at venue"})`),
          php(`$ctx = stream_context_create(['http' => [
    'method'  => 'PATCH',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode(['rejectionReason' => 'No valid ID presented at venue']),
]]);
file_get_contents('https://api.nextvibe.co/v1/rewards/rwd_abc/reject', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function RewardsClaimCodeSection() {
  return (
    <Section id="rewards-claim-code">
      <EndpointTitle>Claim Codes (Spin the Wheel)</EndpointTitle>
      <P>
        Spin-the-wheel wins generate a short alphanumeric claim code shown to the player. At the venue,
        the organizer scans or types it to look it up and redeem it.
      </P>
      <Endpoint method="POST" path="/v1/events/:eventId/rewards/lookup-code" />
      <Endpoint method="POST" path="/v1/events/:eventId/rewards/redeem-code" />
      <ParamTable
        params={[
          { name: "code", type: "string", required: true, description: "Claim code from the player's screen." },
        ]}
      />
      <CodeBlock
        samples={[
          curl(`# Look up (verify before redeeming)
curl -X POST https://api.nextvibe.co/v1/events/evt_abc123/rewards/lookup-code \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"code": "NV-7X2K"}'

# Redeem (fulfils the reward)
curl -X POST https://api.nextvibe.co/v1/events/evt_abc123/rewards/redeem-code \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"code": "NV-7X2K"}'`),
          js(`// Look up
const { data: prize } = await fetch(
  "https://api.nextvibe.co/v1/events/evt_abc123/rewards/lookup-code",
  {
    method: "POST",
    headers: {
      Authorization: \`Bearer \${TOKEN}\`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ code: "NV-7X2K" }),
  }
).then(r => r.json());

console.log(prize.user.displayName, "won:", prize.rewardTier.title);

// Redeem
await fetch("https://api.nextvibe.co/v1/events/evt_abc123/rewards/redeem-code", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ code: "NV-7X2K" }),
});`),
          python(`prize = requests.post(
    "https://api.nextvibe.co/v1/events/evt_abc123/rewards/lookup-code",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"code": "NV-7X2K"}
).json()["data"]

requests.post(
    "https://api.nextvibe.co/v1/events/evt_abc123/rewards/redeem-code",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"code": "NV-7X2K"}
)`),
          php(`// Lookup
$ctx = stream_context_create(['http' => [
    'method'  => 'POST',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode(['code' => 'NV-7X2K']),
]]);
$prize = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/events/evt_abc123/rewards/lookup-code',
    false, $ctx
), true)['data'];`),
        ]}
      />
    </Section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AI Game Generation
// ─────────────────────────────────────────────────────────────────────────────

function AiGamesSection() {
  return (
    <Section id="ai-games">
      <SectionTitle>AI Game Generation</SectionTitle>
      <P>
        Generate complete game round content from a text prompt or an uploaded document. The draft is
        returned immediately — save it explicitly with the rounds API.
      </P>
      <Callout type="warning">
        These endpoints call an LLM and can take up to 60 seconds. Set your HTTP client timeout accordingly.
      </Callout>
    </Section>
  );
}

function AiGenerateDraftSection() {
  return (
    <Section id="ai-generate-draft">
      <EndpointTitle>Generate Draft</EndpointTitle>
      <Endpoint method="POST" path="/v1/games/ai/generate-draft" />
      <P>Asks the LLM to draft a game. Nothing is persisted — save it with the rounds API after reviewing.</P>
      <CodeBlock
        samples={[
          curl(`curl -X POST https://api.nextvibe.co/v1/games/ai/generate-draft \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "gameType": "trivia",
    "topic": "African history",
    "questionCount": 5,
    "difficulty": "medium"
  }'`),
          js(`const draft = await fetch("https://api.nextvibe.co/v1/games/ai/generate-draft", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    gameType: "trivia",
    topic: "African history",
    questionCount: 5,
    difficulty: "medium",
  }),
  // Increase timeout — LLM calls can take up to 60s
}).then(r => r.json());

console.log(draft.data.questions);`),
          python(`import httpx  # use httpx for timeout control

draft = httpx.post(
    "https://api.nextvibe.co/v1/games/ai/generate-draft",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"gameType": "trivia", "topic": "African history",
          "questionCount": 5, "difficulty": "medium"},
    timeout=70.0
).json()["data"]`),
          php(`$ctx = stream_context_create(['http' => [
    'method'  => 'POST',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode([
        'gameType'      => 'trivia',
        'topic'         => 'African history',
        'questionCount' => 5,
        'difficulty'    => 'medium',
    ]),
    'timeout' => 70,
]]);
$draft = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/games/ai/generate-draft', false, $ctx
), true)['data'];`),
        ]}
      />
    </Section>
  );
}

function AiRegenerateSection() {
  return (
    <Section id="ai-regenerate-question">
      <EndpointTitle>Regenerate Question</EndpointTitle>
      <Endpoint method="POST" path="/v1/games/ai/regenerate-question" />
      <P>
        Replaces one question in an existing draft. Pass the questions you want to keep in <Code>avoid</Code>{" "}
        so the LLM doesn't repeat them. For word puzzles, send remaining words in <Code>keepWords</Code> —
        the response includes a fresh grid.
      </P>
      <CodeBlock
        samples={[
          curl(`curl -X POST https://api.nextvibe.co/v1/games/ai/regenerate-question \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "gameType": "trivia",
    "topic": "African history",
    "avoid": ["What year was the Berlin Conference?"],
    "difficulty": "medium"
  }'`),
          js(`const { data: replacement } = await fetch(
  "https://api.nextvibe.co/v1/games/ai/regenerate-question",
  {
    method: "POST",
    headers: {
      Authorization: \`Bearer \${TOKEN}\`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      gameType: "trivia",
      topic: "African history",
      avoid: ["What year was the Berlin Conference?"],
      difficulty: "medium",
    }),
  }
).then(r => r.json());`),
          python(`replacement = requests.post(
    "https://api.nextvibe.co/v1/games/ai/regenerate-question",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={
        "gameType": "trivia",
        "topic": "African history",
        "avoid": ["What year was the Berlin Conference?"],
        "difficulty": "medium"
    },
    timeout=70
).json()["data"]`),
          php(`$ctx = stream_context_create(['http' => [
    'method'  => 'POST',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode([
        'gameType'   => 'trivia',
        'topic'      => 'African history',
        'avoid'      => ['What year was the Berlin Conference?'],
        'difficulty' => 'medium',
    ]),
    'timeout' => 70,
]]);`),
        ]}
      />
    </Section>
  );
}

function AiUploadSourceSection() {
  return (
    <Section id="ai-upload-source">
      <EndpointTitle>Upload Source</EndpointTitle>
      <Endpoint method="POST" path="/v1/games/ai/sources" />
      <P>
        Upload a PDF or plain-text file (≤ 5 MB) to generate game content from. The server keeps only the
        extracted text for 2 hours. Pass the returned <Code>sourceId</Code> to generate-draft or regenerate-question.
      </P>
      <CodeBlock
        samples={[
          curl(`curl -X POST https://api.nextvibe.co/v1/games/ai/sources \\
  -H "Authorization: Bearer $TOKEN" \\
  -F "file=@company_handbook.pdf"`),
          js(`const formData = new FormData();
formData.append("file", fileInput.files[0]);

const { data: source } = await fetch(
  "https://api.nextvibe.co/v1/games/ai/sources",
  {
    method: "POST",
    headers: { Authorization: \`Bearer \${TOKEN}\` },
    // Don't set Content-Type — the browser sets multipart boundary automatically
    body: formData,
  }
).then(r => r.json());

const sourceId = source.sourceId;
// Now pass sourceId to /generate-draft`),
          python(`with open("company_handbook.pdf", "rb") as f:
    source = requests.post(
        "https://api.nextvibe.co/v1/games/ai/sources",
        headers={"Authorization": f"Bearer {TOKEN}"},
        files={"file": f},
        timeout=70
    ).json()["data"]

source_id = source["sourceId"]`),
          php(`$ctx = stream_context_create(['http' => [
    'method'  => 'POST',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: multipart/form-data; boundary=----Boundary",
    'content' => "------Boundary\r\nContent-Disposition: form-data; name=\"file\"; filename=\"doc.pdf\"\r\n\r\n" . file_get_contents('doc.pdf') . "\r\n------Boundary--",
    'timeout' => 70,
]]);
// Prefer a full HTTP library (Guzzle) for multipart uploads in production`),
        ]}
      />
    </Section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Spin the Wheel
// ─────────────────────────────────────────────────────────────────────────────

function SpinWheelGetSection() {
  return (
    <Section id="spin-the-wheel">
      <SectionTitle>Spin the Wheel</SectionTitle>
    </Section>
  );
}

function WheelGetSection() {
  return (
    <Section id="wheel-get">
      <EndpointTitle>Get Wheel State</EndpointTitle>
      <Endpoint method="GET" path="/v1/game-rounds/:roundId/wheel" />
      <P>Returns all slices with their rarity and stock levels. For signed-in users, includes how many spins they have left.</P>
      <CodeBlock
        samples={[
          curl(`curl "https://api.nextvibe.co/v1/game-rounds/gr_wheel1/wheel" \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`const wheel = await fetch(
  "https://api.nextvibe.co/v1/game-rounds/gr_wheel1/wheel",
  { headers: { Authorization: \`Bearer \${TOKEN}\` } }
).then(r => r.json());

wheel.data.slices.forEach(s => {
  console.log(s.title, s.rarity, s.remaining ?? "unlimited");
});`),
          python(`wheel = requests.get(
    "https://api.nextvibe.co/v1/game-rounds/gr_wheel1/wheel",
    headers={"Authorization": f"Bearer {TOKEN}"}
).json()["data"]`),
          php(`$res = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/game-rounds/gr_wheel1/wheel',
    false,
    stream_context_create(['http' => ['header' => "Authorization: Bearer $TOKEN"]])
), true);`),
        ]}
      />
    </Section>
  );
}

function WheelSpinSection() {
  return (
    <Section id="wheel-spin">
      <EndpointTitle>Spin</EndpointTitle>
      <Endpoint method="POST" path="/v1/game-rounds/:roundId/spin" />
      <P>
        The server selects the winning slice — never the client. Animate to the returned <Code>slice.position</Code>{" "}
        after the response arrives. Reload wheel state after animation to reflect updated stock.
      </P>
      <CodeBlock
        samples={[
          curl(`curl -X POST https://api.nextvibe.co/v1/game-rounds/gr_wheel1/spin \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`const result = await fetch(
  "https://api.nextvibe.co/v1/game-rounds/gr_wheel1/spin",
  {
    method: "POST",
    headers: { Authorization: \`Bearer \${TOKEN}\` },
  }
).then(r => r.json());

// result.data.slice.position — animate the wheel to this position
// result.data.reward          — the reward record (or null for retry slice)
// result.data.spinsLeft       — spins remaining`),
          python(`result = requests.post(
    "https://api.nextvibe.co/v1/game-rounds/gr_wheel1/spin",
    headers={"Authorization": f"Bearer {TOKEN}"}
).json()["data"]

print(f"Won: {result['slice']['title']}, Spins left: {result['spinsLeft']}")`),
          php(`$ctx = stream_context_create(['http' => [
    'method' => 'POST',
    'header' => "Authorization: Bearer $TOKEN",
]]);
$result = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/game-rounds/gr_wheel1/spin', false, $ctx
), true)['data'];`),
        ]}
      />
    </Section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Polls
// ─────────────────────────────────────────────────────────────────────────────

function PollResultsSection() {
  return (
    <Section id="polls">
      <SectionTitle>Polls</SectionTitle>
    </Section>
  );
}

function PollResultsEndpointSection() {
  return (
    <Section id="poll-results">
      <EndpointTitle>Poll Results</EndpointTitle>
      <Endpoint method="GET" path="/v1/game-rounds/:roundId/poll-results" />
      <P>Returns aggregated vote counts for each option in a poll round. Poll for updates every few seconds to show live results.</P>
      <CodeBlock
        samples={[
          curl(`curl "https://api.nextvibe.co/v1/game-rounds/gr_poll1/poll-results" \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`const { data: results } = await fetch(
  "https://api.nextvibe.co/v1/game-rounds/gr_poll1/poll-results",
  { headers: { Authorization: \`Bearer \${TOKEN}\` } }
).then(r => r.json());

results.options.forEach(o => {
  const pct = ((o.votes / results.totalVotes) * 100).toFixed(1);
  console.log(\`\${o.label}: \${o.votes} votes (\${pct}%)\`);
});`),
          python(`results = requests.get(
    "https://api.nextvibe.co/v1/game-rounds/gr_poll1/poll-results",
    headers={"Authorization": f"Bearer {TOKEN}"}
).json()["data"]`),
          php(`$res = json_decode(file_get_contents(
    'https://api.nextvibe.co/v1/game-rounds/gr_poll1/poll-results',
    false,
    stream_context_create(['http' => ['header' => "Authorization: Bearer $TOKEN"]])
), true);`),
        ]}
      />
    </Section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Reward Tiers
// ─────────────────────────────────────────────────────────────────────────────

function RewardTiersSection() {
  return (
    <Section id="reward-tiers">
      <SectionTitle>Reward Tiers</SectionTitle>
      <P>
        Reward tiers define the prize at each rank position. Attach them to a session before it goes live.
        Supported types: <Code>CASH</Code> <Code>COUPON</Code> <Code>MERCHANDISE</Code>{" "}
        <Code>FREE_TICKET</Code> <Code>BADGE</Code> <Code>POINTS</Code> <Code>OTHER</Code>.
      </P>
    </Section>
  );
}

function TierAddSection() {
  return (
    <Section id="tier-add">
      <EndpointTitle>Add Reward Tier</EndpointTitle>
      <Endpoint method="POST" path="/v1/game-sessions/:sessionId/reward-tiers" />
      <ParamTable
        params={[
          { name: "rank", type: "number", required: true, description: "1 = 1st place, 2 = 2nd, etc." },
          { name: "type", type: "RewardType", required: true, description: "CASH | COUPON | MERCHANDISE | FREE_TICKET | BADGE | POINTS | OTHER" },
          { name: "title", type: "string", description: "Display name for the prize." },
          { name: "description", type: "string", description: "Full prize description shown to winners." },
          { name: "value", type: "string", description: "Monetary value or coupon code, depending on type." },
        ]}
      />
      <CodeBlock
        samples={[
          curl(`curl -X POST https://api.nextvibe.co/v1/game-sessions/gs_xyz789/reward-tiers \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "rank": 1,
    "type": "CASH",
    "title": "1st Place",
    "description": "₦50,000 cash prize",
    "value": "50000"
  }'`),
          js(`await fetch("https://api.nextvibe.co/v1/game-sessions/gs_xyz789/reward-tiers", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    rank: 1,
    type: "CASH",
    title: "1st Place",
    description: "₦50,000 cash prize",
    value: "50000",
  }),
});`),
          python(`requests.post(
    "https://api.nextvibe.co/v1/game-sessions/gs_xyz789/reward-tiers",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"rank": 1, "type": "CASH", "title": "1st Place",
          "description": "₦50,000 cash prize", "value": "50000"}
)`),
          php(`$ctx = stream_context_create(['http' => [
    'method'  => 'POST',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode([
        'rank'        => 1,
        'type'        => 'CASH',
        'title'       => '1st Place',
        'description' => '₦50,000 cash prize',
        'value'       => '50000',
    ]),
]]);
file_get_contents('https://api.nextvibe.co/v1/game-sessions/gs_xyz789/reward-tiers', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function TierUpdateSection() {
  return (
    <Section id="tier-update">
      <EndpointTitle>Update Reward Tier</EndpointTitle>
      <Endpoint method="PATCH" path="/v1/game-reward-tiers/:tierId" />
      <CodeBlock
        samples={[
          curl(`curl -X PATCH https://api.nextvibe.co/v1/game-reward-tiers/tier_123 \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"value": "75000", "description": "₦75,000 cash prize"}'`),
          js(`await fetch("https://api.nextvibe.co/v1/game-reward-tiers/tier_123", {
  method: "PATCH",
  headers: {
    Authorization: \`Bearer \${TOKEN}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ value: "75000", description: "₦75,000 cash prize" }),
});`),
          python(`requests.patch("https://api.nextvibe.co/v1/game-reward-tiers/tier_123",
    headers={"Authorization": f"Bearer {TOKEN}"},
    json={"value": "75000", "description": "₦75,000 cash prize"})`),
          php(`$ctx = stream_context_create(['http' => [
    'method'  => 'PATCH',
    'header'  => "Authorization: Bearer $TOKEN\r\nContent-Type: application/json",
    'content' => json_encode(['value' => '75000']),
]]);
file_get_contents('https://api.nextvibe.co/v1/game-reward-tiers/tier_123', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

function TierDeleteSection() {
  return (
    <Section id="tier-delete">
      <EndpointTitle>Delete Reward Tier</EndpointTitle>
      <Endpoint method="DELETE" path="/v1/game-reward-tiers/:tierId" />
      <CodeBlock
        samples={[
          curl(`curl -X DELETE https://api.nextvibe.co/v1/game-reward-tiers/tier_123 \\
  -H "Authorization: Bearer $TOKEN"`),
          js(`await fetch("https://api.nextvibe.co/v1/game-reward-tiers/tier_123", {
  method: "DELETE",
  headers: { Authorization: \`Bearer \${TOKEN}\` },
});`),
          python(`requests.delete("https://api.nextvibe.co/v1/game-reward-tiers/tier_123",
    headers={"Authorization": f"Bearer {TOKEN}"})`),
          php(`$ctx = stream_context_create(['http' => [
    'method' => 'DELETE',
    'header' => "Authorization: Bearer $TOKEN",
]]);
file_get_contents('https://api.nextvibe.co/v1/game-reward-tiers/tier_123', false, $ctx);`),
        ]}
      />
    </Section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SDKs, Rate Limits, Changelog
// ─────────────────────────────────────────────────────────────────────────────

function SdksSection() {
  return (
    <Section id="sdks">
      <SectionTitle>SDKs & Libraries</SectionTitle>
      <P>Official SDKs are coming. In the meantime, these wrappers get you started quickly:</P>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 my-4">
        {[
          {
            lang: "JavaScript / TypeScript",
            install: "npm install @nextvibe/sdk",
            note: "Includes auto token refresh, RTK Query hooks, and TypeScript types.",
          },
          {
            lang: "React Native",
            install: "npm install @nextvibe/sdk @react-native-async-storage/async-storage",
            note: "Stores tokens in AsyncStorage. Identical API to the web SDK.",
          },
          {
            lang: "Python",
            install: "pip install nextvibe",
            note: "Thin requests wrapper with built-in retry and token refresh.",
          },
          {
            lang: "PHP",
            install: "composer require nextvibe/sdk",
            note: "PSR-18 HTTP client. Supports Laravel, Symfony, and plain PHP.",
          },
        ].map((s) => (
          <div key={s.lang} className="p-4 rounded-xl border border-border bg-muted/50">
            <div className="text-sm font-medium text-foreground mb-1.5">{s.lang}</div>
            <code className="text-xs text-primary font-mono break-all">{s.install}</code>
            <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{s.note}</p>
          </div>
        ))}
      </div>
      <Callout type="info">
        SDK availability varies. All SDKs are thin wrappers around the REST API documented here — you can always use direct HTTP calls.
      </Callout>
    </Section>
  );
}

function RateLimitsSection() {
  return (
    <Section id="rate-limits">
      <SectionTitle>Rate Limits</SectionTitle>
      <P>Rate limits are applied per API key per 15-minute window.</P>
      <div className="overflow-x-auto rounded-lg border border-border my-4">
        <table className="w-full text-xs min-w-[480px]">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left px-3 sm:px-4 py-2.5 text-muted-foreground font-medium">Endpoint group</th>
              <th className="text-left px-3 sm:px-4 py-2.5 text-muted-foreground font-medium">Limit</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Read endpoints (GET)", "1,000 req / 15 min"],
              ["Write endpoints (POST, PATCH, DELETE)", "300 req / 15 min"],
              ["AI generation (generate-draft, regenerate-question)", "20 req / 15 min"],
              ["Auth (login, refresh)", "30 req / 15 min"],
            ].map(([g, l]) => (
              <tr key={g} className="border-b border-border last:border-0">
                <td className="px-3 sm:px-4 py-2.5 text-muted-foreground">{g}</td>
                <td className="px-3 sm:px-4 py-2.5 font-mono text-primary font-medium whitespace-nowrap">{l}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <P>
        When rate limited the API returns HTTP 429 with a <Code>Retry-After</Code> header in seconds. Build
        exponential back-off into your client.
      </P>
    </Section>
  );
}

function ChangelogSection() {
  return (
    <Section id="changelog">
      <SectionTitle>Changelog</SectionTitle>
      <div className="space-y-5 sm:space-y-6">
        {[
          {
            version: "v1.4.0",
            date: "December 2026",
            changes: [
              "Added Spin the Wheel game type with claim-code venue redemption.",
              "Poll results endpoint: GET /v1/game-rounds/:id/poll-results.",
              "AI source upload: generate games from PDFs and text documents.",
              "Anonymous merge: transfer guest scores after registration.",
            ],
          },
          {
            version: "v1.3.0",
            date: "October 2026",
            changes: [
              "Rewards lifecycle expanded to WON → CLAIMED → APPROVED → FULFILLED.",
              "Reject reward with reason: PATCH /v1/rewards/:id/reject.",
              "Co-organizer invitation system with OWNER / SUPER_ADMIN / CO_ORGANIZER roles.",
              "Event rewards overview: single endpoint for the full prize dashboard.",
            ],
          },
          {
            version: "v1.2.0",
            date: "August 2026",
            changes: [
              "AI game generation: POST /v1/games/ai/generate-draft.",
              "Viral share tokens for game sessions.",
              "Anonymous play support via X-Anonymous-Id header.",
              "Session edit policy endpoint to prevent in-flight modifications.",
            ],
          },
          {
            version: "v1.0.0",
            date: "June 2026",
            changes: [
              "Initial public API release.",
              "Events CRUD, RSVP, check-in.",
              "Game sessions with trivia, word puzzle, this-or-that, and two-truths-one-lie.",
              "Leaderboards and reward tier management.",
            ],
          },
        ].map((r) => (
          <div key={r.version} className="border-l-2 border-primary/30 pl-4 sm:pl-5">
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 mb-2">
              <span className="text-sm font-semibold text-foreground">{r.version}</span>
              <span className="text-xs text-muted-foreground">{r.date}</span>
            </div>
            <ul className="space-y-1">
              {r.changes.map((c) => (
                <li key={c} className="text-xs text-muted-foreground leading-relaxed flex gap-2">
                  <span className="text-primary mt-px shrink-0 font-bold">+</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Dispatcher
// ─────────────────────────────────────────────────────────────────────────────

const SECTIONS: Record<string, (props: { onNavigate: (s: string) => void }) => ReactElement> = {
  introduction: IntroSection,
  authentication: (p) => <AuthSection />,
  "base-url": (p) => <BaseUrlSection />,
  "response-format": (p) => <ResponseFormatSection />,
  errors: (p) => <ErrorsSection />,
  events: (p) => <EventsSection />,
  "events-list": (p) => <EventsListSection />,
  "events-get": (p) => <EventsGetSection />,
  "events-create": (p) => <EventsCreateSection />,
  "events-update": (p) => <EventsUpdateSection />,
  "events-status": (p) => <EventsStatusSection />,
  "events-delete": (p) => <EventsDeleteSection />,
  "events-rsvp": (p) => <EventsRsvpSection />,
  "events-checkin": (p) => <EventsCheckinSection />,
  "events-attendees": (p) => <EventsAttendeesSection />,
  "events-managed": (p) => <EventsManagedSection />,
  "events-discover": (p) => <EventsDiscoverSection />,
  gamification: (p) => <GameOverviewSection />,
  "game-overview": (p) => <GameOverviewSection />,
  "game-sessions-list": (p) => <GameSessionsListSection />,
  "game-sessions-create": (p) => <GameSessionsCreateSection />,
  "game-sessions-update": (p) => <GameSessionsUpdateSection />,
  "game-sessions-status": (p) => <GameSessionsStatusSection />,
  "game-rounds-add": (p) => <GameRoundsAddSection />,
  "game-rounds-update": (p) => <GameRoundsUpdateSection />,
  "game-rounds-delete": (p) => <GameRoundsDeleteSection />,
  "game-join": (p) => <GameJoinSection />,
  "game-answer": (p) => <GameAnswerSection />,
  "game-submit": (p) => <GameSubmitSection />,
  "game-leaderboard": (p) => <GameLeaderboardSection />,
  "game-active-status": (p) => <GameActiveStatusSection />,
  "game-token-join": (p) => <GameTokenJoinSection />,
  "game-anon": (p) => <GameAnonSection />,
  rewards: (p) => <RewardsSection />,
  "rewards-overview": (p) => <RewardsOverviewSection />,
  "rewards-my": (p) => <RewardsMySection />,
  "rewards-claim": (p) => <RewardsClaimSection />,
  "rewards-approve": (p) => <RewardsApproveSection />,
  "rewards-fulfil": (p) => <RewardsFulfilSection />,
  "rewards-reject": (p) => <RewardsRejectSection />,
  "rewards-claim-code": (p) => <RewardsClaimCodeSection />,
  "ai-games": (p) => <AiGamesSection />,
  "ai-generate-draft": (p) => <AiGenerateDraftSection />,
  "ai-regenerate-question": (p) => <AiRegenerateSection />,
  "ai-upload-source": (p) => <AiUploadSourceSection />,
  "spin-the-wheel": (p) => <SpinWheelGetSection />,
  "wheel-get": (p) => <WheelGetSection />,
  "wheel-spin": (p) => <WheelSpinSection />,
  polls: (p) => <PollResultsSection />,
  "poll-results": (p) => <PollResultsEndpointSection />,
  "reward-tiers": (p) => <RewardTiersSection />,
  "tier-add": (p) => <TierAddSection />,
  "tier-update": (p) => <TierUpdateSection />,
  "tier-delete": (p) => <TierDeleteSection />,
  sdks: (p) => <SdksSection />,
  "rate-limits": (p) => <RateLimitsSection />,
  changelog: (p) => <ChangelogSection />,
};

interface Props {
  activeSection: string;
  onNavigate: (s: string) => void;
}

export default function DocsContent({ activeSection, onNavigate }: Props) {
  const render = SECTIONS[activeSection] ?? SECTIONS["introduction"];
  return render({ onNavigate });
}
