"use client";

import React, { useState, useMemo } from "react";
import { CalendarDays, PartyPopper, Plus } from "lucide-react";
import { useGetDecembizzyEventsQuery } from "@/features/events/api/events-api";
import { EventCard } from "@/features/events/components/discovery/event-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";

const PAGE_SIZE = 20;

// ── Date group helpers ────────────────────────────────────────────────────────
function getDateLabel(isoDate: string): string {
  const date = new Date(isoDate);
  const now = new Date();

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTomorrow = new Date(startOfToday);
  startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);
  const startOfDayAfter = new Date(startOfTomorrow);
  startOfDayAfter.setDate(startOfDayAfter.getDate() + 1);

  const eventDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (eventDay.getTime() === startOfToday.getTime()) return "Tonight";
  if (eventDay.getTime() === startOfTomorrow.getTime()) return "Tomorrow";

  const dec24 = new Date(date.getFullYear(), 11, 24);
  const dec25 = new Date(date.getFullYear(), 11, 25);
  const dec31 = new Date(date.getFullYear(), 11, 31);
  const jan1 = new Date(date.getFullYear() + 1, 0, 1);

  if (eventDay.getTime() === dec24.getTime()) return "Christmas Eve";
  if (eventDay.getTime() === dec25.getTime()) return "Christmas Day 🎄";
  if (eventDay.getTime() === dec31.getTime()) return "New Year's Eve 🥂";
  if (eventDay.getTime() === jan1.getTime()) return "New Year's Day 🎆";

  // "This weekend" = nearest upcoming Saturday or Sunday
  const day = eventDay.getDay();
  const daysUntil = (d: number) => (d - now.getDay() + 7) % 7;
  const daysToSat = daysUntil(6);
  const daysToSun = daysUntil(0) || 7;
  const thisWeekendStart = new Date(startOfToday);
  thisWeekendStart.setDate(startOfToday.getDate() + daysToSat);
  const thisWeekendEnd = new Date(startOfToday);
  thisWeekendEnd.setDate(startOfToday.getDate() + daysToSun);

  if (
    eventDay.getTime() === thisWeekendStart.getTime() ||
    eventDay.getTime() === thisWeekendEnd.getTime()
  ) {
    return "This Weekend";
  }

  return date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
}

function groupByDate(events: any[]): { label: string; events: any[] }[] {
  const groups: Map<string, any[]> = new Map();
  for (const event of events) {
    const label = getDateLabel(event.startsAt);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label)!.push(event);
  }
  return Array.from(groups.entries()).map(([label, evs]) => ({ label, events: evs }));
}

// ── Pagination ────────────────────────────────────────────────────────────────
function Pagination({
  page,
  hasNext,
  onChange,
}: {
  page: number;
  hasNext: boolean;
  onChange: (p: number) => void;
}) {
  if (page === 1 && !hasNext) return null;
  return (
    <div className="flex items-center justify-center gap-2 pt-6 pb-2">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <span className="text-sm font-medium px-2">{page}</span>
      <button
        onClick={() => onChange(page + 1)}
        disabled={!hasNext}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function DecembizzySkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="h-36 sm:h-48 w-full rounded-2xl" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export function DecembizzyView() {
  const [page, setPage] = useState(1);
  const router = useRouter();

  const { data, isLoading, isFetching } = useGetDecembizzyEventsQuery({ page, limit: PAGE_SIZE });

  const events: any[] = useMemo(() => data?.data?.data ?? [], [data]);
  const meta = data?.data?.meta;
  const hasNext = meta?.hasNext ?? false;

  const grouped = useMemo(() => groupByDate(events), [events]);

  const handlePageChange = (p: number) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-900 via-red-900 to-green-800 p-6 text-white">
        <div className="absolute inset-0 opacity-10 pointer-events-none select-none text-[6rem] leading-none flex flex-wrap gap-2 overflow-hidden">
          {Array.from({ length: 20 }).map((_, i) => (
            <span key={i}>🎄</span>
          ))}
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <PartyPopper className="h-5 w-5 text-yellow-300" />
            <span className="text-xs font-semibold uppercase tracking-widest text-yellow-300">
              Seasonal
            </span>
          </div>
          <h2 className="text-2xl font-bold mb-1">Decembizzy 🎄</h2>
          <p className="text-sm text-white/80 max-w-md">
            December events happening in your city. Concerts, parties, fests — all in one place.
          </p>
        </div>
      </div>

      {/* Content */}
      {isLoading || isFetching ? (
        <DecembizzySkeleton />
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center space-y-4">
          <CalendarDays className="mx-auto h-10 w-10 text-muted-foreground/50" />
          <div>
            <p className="font-medium text-foreground">No Decembizzy events yet.</p>
            <p className="text-sm text-muted-foreground mt-1">Check back soon — the season is just getting started!</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/events/create")}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Create an event
          </Button>
        </div>
      ) : (
        <>
          {grouped.map(({ label, events: groupEvents }) => (
            <section key={label}>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <span className="h-px flex-1 bg-border" />
                {label}
                <span className="h-px flex-1 bg-border" />
              </h3>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                {groupEvents.map((event: any, index: number) => (
                  <EventCard
                    key={event.id}
                    variant="event"
                    id={event.id}
                    title={event.name}
                    date={event.startsAt}
                    location={event.locationName}
                    image={event.flierUrl}
                    attendees={event.attendingCount}
                    eventMode={event.mode}
                    isPublic={event.isPublic}
                    className={cn("animate-fade-in")}
                    style={{ "--delay": `${index * 40}ms` } as React.CSSProperties}
                  />
                ))}
              </div>
            </section>
          ))}
          <Pagination page={page} hasNext={hasNext} onChange={handlePageChange} />
        </>
      )}
    </div>
  );
}
