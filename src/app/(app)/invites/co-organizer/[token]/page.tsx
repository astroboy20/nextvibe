"use client";

import { use, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Calendar,
  Clock,
  Shield,
  User,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  UserPlus,
  UserX,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import {
  useGetInviteByTokenQuery,
  useAcceptInviteMutation,
  useDeclineInviteMutation,
} from "@/features/events/api/co-organizers-api";
import { format, formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

/* ────────────────────────────────────────────────────────────────────────────
 * Types
 *
 * API response shape:
 * { success: true, data: { role, status, expiresAt, expired, eventClosed,
 *                          email, event, invitedBy, emailMatches } }
 *
 * The invite details live under `response.data`, NOT at the top level.
 * ──────────────────────────────────────────────────────────────────────────── */

type InviteRole = "SUPER_ADMIN" | "CO_ORGANIZER";

interface InviteDetails {
  role: InviteRole;
  status: "PENDING" | "ACCEPTED" | string;
  expiresAt: string;
  expired: boolean;
  eventClosed: boolean;
  /** Masked by the API, e.g. "en***@gmail.com" */
  email: string;
  event: {
    id: string;
    name: string;
    startsAt: string;
    flierUrl: string | null;
  };
  invitedBy: {
    displayName?: string | null;
    username: string;
  };
  /** true = signed in with the invited email, false = another account, null = signed out */
  emailMatches: boolean | null;
}

interface InviteResponse {
  success: boolean;
  data: InviteDetails;
}

interface AcceptPayload {
  eventId: string;
  eventName: string;
  role: InviteRole;
}

interface AcceptResponse {
  success: boolean;
  data: AcceptPayload;
}

type Outcome =
  | { type: "accepted"; eventId: string; eventName: string }
  | { type: "declined" }
  | null;

/* ────────────────────────────────────────────────────────────────────────────
 * Config & helpers
 * ──────────────────────────────────────────────────────────────────────────── */

const roleConfig: Record<
  InviteRole,
  { label: string; icon: LucideIcon; color: string; description: string }
> = {
  SUPER_ADMIN: {
    label: "Super Admin",
    icon: Shield,
    color:
      "text-purple-700 bg-purple-50 border-purple-200 dark:text-purple-300 dark:bg-purple-950/40 dark:border-purple-900",
    description:
      "Full organizer privileges: managing the event, team, tickets, games, VibeTags, reminders, publishing/status, and full analytics.",
  },
  CO_ORGANIZER: {
    label: "Co-Organizer",
    icon: User,
    color:
      "text-blue-700 bg-blue-50 border-blue-200 dark:text-blue-300 dark:bg-blue-950/40 dark:border-blue-900",
    description:
      "Edit the event, manage tickets, games, VibeTags and reminders, and view analytics. Payments, earnings and payouts stay with the owner.",
  },
};

const safeFormat = (value: string | undefined, pattern: string) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : format(date, pattern);
};

const safeDistance = (value: string | undefined) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? null
    : formatDistanceToNow(date, { addSuffix: true });
};

/** Supports both `{ error: { message } }` and `{ message }` error bodies. */
const getErrorMessage = (error: any, fallback: string) =>
  error?.data?.error?.message || error?.data?.message || fallback;

/* ────────────────────────────────────────────────────────────────────────────
 * Small layout components
 * ──────────────────────────────────────────────────────────────────────────── */

function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-muted/40 to-background p-4">
      <Card className="w-full max-w-lg overflow-hidden shadow-sm">
        {children}
      </Card>
    </div>
  );
}

const toneStyles = {
  destructive: "bg-destructive/10 text-destructive",
  warning: "bg-amber-100 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
  success:
    "bg-green-100 text-green-600 dark:bg-green-950/50 dark:text-green-400",
  muted: "bg-muted text-muted-foreground",
};

function StatusScreen({
  icon: Icon,
  tone,
  title,
  description,
  children,
}: {
  icon: LucideIcon;
  tone: keyof typeof toneStyles;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <PageShell>
      <CardHeader className="items-center text-center">
        <div
          className={cn(
            "mb-2 flex h-14 w-14 items-center justify-center rounded-full",
            toneStyles[tone]
          )}
        >
          <Icon className="h-7 w-7" />
        </div>
        <CardTitle className="text-xl">{title}</CardTitle>
        {description && (
          <CardDescription className="max-w-sm">{description}</CardDescription>
        )}
      </CardHeader>
      {children && <CardContent>{children}</CardContent>}
    </PageShell>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
 * Page
 * ──────────────────────────────────────────────────────────────────────────── */

export default function CoOrganizerInvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const router = useRouter();

  // Public endpoint: loads without sign-in and never redirects on failure
  const {
    data: response,
    isLoading,
    isError,
  } = useGetInviteByTokenQuery(token) as unknown as {
    data?: InviteResponse;
    isLoading: boolean;
    isError: boolean;
  };

  const [acceptInvite, { isLoading: isAccepting }] = useAcceptInviteMutation();
  const [declineInvite, { isLoading: isDeclining }] =
    useDeclineInviteMutation();

  const [outcome, setOutcome] = useState<Outcome>(null);
  const [acceptError, setAcceptError] = useState("");
  const [flierFailed, setFlierFailed] = useState(false);

  // The invite details are nested one level down
  const invite = response?.data;
  const isBusy = isAccepting || isDeclining;
  const returnTo = encodeURIComponent(`/invites/co-organizer/${token}`);

  /* ── Loading ─────────────────────────────────────────────────────────── */
  if (isLoading) {
    return (
      <PageShell>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-48 w-full rounded-lg" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <div className="flex gap-3 pt-4">
            <Skeleton className="h-10 flex-1" />
            <Skeleton className="h-10 flex-1" />
          </div>
        </CardContent>
      </PageShell>
    );
  }

  /* ── Outcomes of an action on this page ──────────────────────────────────
   * Checked BEFORE the error state, because after accept/decline the query
   * may refetch and return 404, which must not replace these screens. */
  if (outcome?.type === "accepted") {
    return (
      <StatusScreen
        icon={CheckCircle2}
        tone="success"
        title={`Welcome to ${outcome.eventName?.trim() || "the event"}!`}
        description="You're now part of the event team. Taking you to the event..."
      >
        <Button
          className="w-full"
          onClick={() => router.push(`/events/${outcome.eventId}`)}
        >
          Go to Event
        </Button>
      </StatusScreen>
    );
  }

  if (outcome?.type === "declined") {
    return (
      <StatusScreen
        icon={XCircle}
        tone="muted"
        title="Invite declined"
        description="You've declined this invitation. The organizer can send you a new one if needed."
      />
    );
  }

  /* ── Not found / cancelled ───────────────────────────────────────────── */
  if (isError || !invite) {
    return (
      <StatusScreen
        icon={AlertCircle}
        tone="destructive"
        title="Invite not available"
        description="It may have been cancelled, declined, or the link is incorrect."
      />
    );
  }

  const eventName = invite.event?.name?.trim() || "Untitled event";

  /* ── Already accepted ────────────────────────────────────────────────── */
  if (invite.status === "ACCEPTED") {
    return (
      <StatusScreen
        icon={CheckCircle2}
        tone="success"
        title="You're already a co-organizer"
        description={eventName}
      >
        <Button
          className="w-full"
          onClick={() => router.push(`/events/${invite.event.id}`)}
        >
          Go to Event
        </Button>
      </StatusScreen>
    );
  }

  /* ── Expired ─────────────────────────────────────────────────────────── */
  if (invite.expired) {
    return (
      <StatusScreen
        icon={Clock}
        tone="warning"
        title="Invite expired"
        description={`${eventName}: this invite has expired. Ask the organizer to resend it.`}
      />
    );
  }

  /* ── Event closed ────────────────────────────────────────────────────── */
  if (invite.eventClosed) {
    return (
      <StatusScreen
        icon={XCircle}
        tone="muted"
        title="Event ended"
        description={`${eventName} has ended or been cancelled.`}
      />
    );
  }

  /* ── Handlers ────────────────────────────────────────────────────────── */
  const handleAccept = async () => {
    setAcceptError("");
    try {
      const result = (await acceptInvite(token).unwrap()) as unknown as
        | AcceptResponse
        | AcceptPayload;

      // Response is { success, data: { eventId, eventName, role } }.
      // Fall back to the flat shape and to the invite's own event data.
      const payload: Partial<AcceptPayload> =
        "data" in result ? result.data : result;
      const eventId = payload.eventId ?? invite.event.id;
      const acceptedName = payload.eventName ?? invite.event.name;

      setOutcome({ type: "accepted", eventId, eventName: acceptedName });
      toast.success(`Welcome to ${acceptedName.trim()}!`);
      setTimeout(() => router.push(`/events/${eventId}`), 1500);
    } catch (error: any) {
      if (error?.status === 403) {
        // Wrong account: show the mismatch banner, do NOT sign out
        setAcceptError(
          `This invite was sent to ${invite.email}. You're signed in as another account.`
        );
      } else if (error?.status === 400) {
        setAcceptError(
          getErrorMessage(
            error,
            "This invite has expired or the event has ended."
          )
        );
      } else if (error?.status === 409) {
        // Already used: treat as accepted
        setOutcome({
          type: "accepted",
          eventId: invite.event.id,
          eventName: invite.event.name,
        });
      } else {
        toast.error(getErrorMessage(error, "Failed to accept invite. Try again."));
      }
    }
  };

  const handleDecline = async () => {
    try {
      await declineInvite(token).unwrap();
      setOutcome({ type: "declined" });
    } catch (error: any) {
      toast.error(getErrorMessage(error, "Failed to decline invite. Try again."));
    }
  };

  /* ── Derived display values ──────────────────────────────────────────── */
  const role = roleConfig[invite.role] ?? roleConfig.CO_ORGANIZER;
  const RoleIcon = role.icon;
  const eventDate = safeFormat(invite.event?.startsAt, "EEEE, d MMMM yyyy");
  const eventTime = safeFormat(invite.event?.startsAt, "p");
  const expiresIn = safeDistance(invite.expiresAt);
  const expiresFull = safeFormat(invite.expiresAt, "PPP 'at' p");
  const inviterName =
    invite.invitedBy?.displayName || `@${invite.invitedBy?.username}`;
  const showFlier = !!invite.event?.flierUrl && !flierFailed;

  /* ── Main invite card ────────────────────────────────────────────────── */
  return (
    <PageShell>
      {/* Event flier with overlaid title */}
      <div className="relative h-56 w-full bg-muted">
        {showFlier ? (
          <Image
            src={invite.event.flierUrl as string}
            alt={eventName}
            fill
            priority
            sizes="(max-width: 512px) 100vw, 512px"
            className="object-cover"
            onError={() => setFlierFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Calendar className="h-12 w-12 text-muted-foreground" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <p className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-white/80">
            <UserPlus className="h-3.5 w-3.5" />
            Event team invitation
          </p>
          <h1 className="text-2xl font-semibold leading-tight">{eventName}</h1>
        </div>
      </div>

      <CardContent className="space-y-5 pt-6">
        {/* Date */}
        {eventDate && (
          <div className="flex items-center gap-3 text-sm">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">{eventDate}</p>
              {eventTime && (
                <p className="text-xs text-muted-foreground">{eventTime}</p>
              )}
            </div>
          </div>
        )}

        {/* Role */}
        <div className={cn("rounded-lg border p-3", role.color)}>
          <div className="flex items-center gap-2 font-medium">
            <RoleIcon className="h-4 w-4" />
            Invited as {role.label}
          </div>
          <p className="mt-1.5 text-sm opacity-90">{role.description}</p>
        </div>

        {/* Invited by */}
        <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {(inviterName.replace("@", "")[0] || "?").toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Invited by</p>
            <p className="truncate text-sm font-medium">{inviterName}</p>
          </div>
        </div>

        {/* Accept error banner (wrong account / expired) */}
        {acceptError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Unable to accept</AlertTitle>
            <AlertDescription>{acceptError}</AlertDescription>
          </Alert>
        )}

        {/* Signed out */}
        {invite.emailMatches == null && (
          <div className="space-y-3">
            <p className="text-center text-sm text-muted-foreground">
              This invite was sent to{" "}
              <span className="font-medium text-foreground">
                {invite.email}
              </span>
              . Sign in with that email to accept.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() =>
                  router.push(`/auth/register?returnTo=${returnTo}`)
                }
              >
                Create account
              </Button>
              <Button
                className="flex-1"
                onClick={() => router.push(`/auth/login?returnTo=${returnTo}`)}
              >
                Sign in to accept
              </Button>
            </div>
          </div>
        )}

        {/* Signed in with a different account */}
        {invite.emailMatches === false && (
          <div className="space-y-3">
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/40">
              <UserX className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <p className="text-sm text-amber-800 dark:text-amber-200">
                This invite was sent to{" "}
                <span className="font-medium">{invite.email}</span>. You&apos;re
                signed in as another account.
              </p>
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => router.push(`/auth/login?returnTo=${returnTo}`)}
            >
              Switch account
            </Button>
          </div>
        )}

        {/* Signed in with the invited email: Accept / Decline */}
        {invite.emailMatches === true && (
          <>
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleDecline}
                disabled={isBusy}
              >
                {isDeclining ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Declining...
                  </>
                ) : (
                  "Decline"
                )}
              </Button>
              <Button
                className="flex-1"
                onClick={handleAccept}
                disabled={isBusy}
              >
                {isAccepting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Accepting...
                  </>
                ) : (
                  "Accept Invitation"
                )}
              </Button>
            </div>

            {expiresIn && (
              <p
                className="text-center text-xs text-muted-foreground"
                title={expiresFull ?? undefined}
              >
                This invitation expires {expiresIn}
              </p>
            )}
          </>
        )}
      </CardContent>
    </PageShell>
  );
}