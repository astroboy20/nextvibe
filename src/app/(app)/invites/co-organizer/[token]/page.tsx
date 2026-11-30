"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Calendar,
  Shield,
  User,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  UserPlus,
  UserX,
} from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import {
  useGetInviteByTokenQuery,
  useAcceptInviteMutation,
  useDeclineInviteMutation,
} from "@/features/events/api/co-organizers-api";
import { useAppSelector } from "@/store/hooks";
import { format } from "date-fns";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const roleConfig = {
  SUPER_ADMIN: {
    label: "Super Admin",
    icon: Shield,
    color: "text-purple-600 bg-purple-50 border-purple-200",
    description:
      "Full organizer privileges: managing the event, team, tickets, games, VibeTags, reminders, publishing/status, and full analytics.",
  },
  CO_ORGANIZER: {
    label: "Co-Organizer",
    icon: User,
    color: "text-blue-600 bg-blue-50 border-blue-200",
    description:
      "Edit the event, manage tickets, games, VibeTags and reminders, and view analytics. Payments, earnings and payouts stay with the owner.",
  },
};

export default function CoOrganizerInvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);
  const router = useRouter();
  const user = useAppSelector((state) => state.user.user);
  const isAuthenticated = !!user;

  // Public endpoint — load without requiring sign-in, never redirects on failure
  const {
    data: invite,
    isLoading,
    isError,
  } = useGetInviteByTokenQuery(token);

  const [acceptInvite, { isLoading: isAccepting }] = useAcceptInviteMutation();
  const [declineInvite, { isLoading: isDeclining }] =
    useDeclineInviteMutation();

  const [actionState, setActionState] = useState<
    "idle" | "accepted" | "declined"
  >("idle");
  const [acceptError, setAcceptError] = useState<string>("");

  const returnTo = encodeURIComponent(`/invites/co-organizer/${token}`);

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <Skeleton className="h-6 w-3/4 mb-2" />
            <Skeleton className="h-4 w-full" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-48 w-full rounded-lg" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="flex gap-2 pt-4">
              <Skeleton className="h-10 flex-1" />
              <Skeleton className="h-10 flex-1" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── 404 — invite not found, cancelled or declined ────────────────────────
  if (isError || !invite) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <CardTitle>Invite Not Available</CardTitle>
                <CardDescription>
                  This invite is no longer available.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              It may have been cancelled, declined, or the link is incorrect.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Already accepted ─────────────────────────────────────────────────────
  if (invite.status === "ACCEPTED" || actionState === "accepted") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <CardTitle>You&apos;re already a co-organizer</CardTitle>
                <CardDescription>{invite.event.name}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Button
              className="w-full"
              onClick={() => router.push(`/events/${invite.event.id}`)}
            >
              Go to Event
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Expired ──────────────────────────────────────────────────────────────
  if (invite.expired) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <CardTitle>Invite Expired</CardTitle>
                <CardDescription>{invite.event.name}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              This invite has expired. Ask the organizer to resend it.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Event closed ─────────────────────────────────────────────────────────
  if (invite.eventClosed) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                <XCircle className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <CardTitle>Event Ended</CardTitle>
                <CardDescription>{invite.event.name}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              This event has ended or been cancelled.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ── Declined ─────────────────────────────────────────────────────────────
  if (actionState === "declined") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                <XCircle className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <CardTitle>Invite Declined</CardTitle>
                <CardDescription>
                  You&apos;ve declined this invitation.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleAccept = async () => {
    setAcceptError("");
    try {
      const result = await acceptInvite(token).unwrap();
      setActionState("accepted");
      toast.success(`Welcome to ${result.eventName}!`);
      setTimeout(() => {
        router.push(`/events/${result.eventId}`);
      }, 1200);
    } catch (error: any) {
      if (error?.status === 403) {
        // Wrong account — show the mismatch banner, do NOT sign out
        setAcceptError(
          `This invite was sent to ${invite.email}. You're signed in as another account.`
        );
      } else if (error?.status === 400) {
        setAcceptError(
          error?.data?.error?.message ||
            "This invite has expired or the event has ended."
        );
      } else if (error?.status === 409) {
        // Already used — treat as accepted
        setActionState("accepted");
      } else {
        toast.error(
          error?.data?.error?.message || "Failed to accept invite. Try again."
        );
      }
    }
  };

  const handleDecline = async () => {
    try {
      await declineInvite(token).unwrap();
      setActionState("declined");
    } catch (error: any) {
      toast.error(
        error?.data?.error?.message || "Failed to decline invite. Try again."
      );
    }
  };

  const RoleIcon = roleConfig[invite.role].icon;

  // ── Main invite card ──────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <UserPlus className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>Event Team Invitation</CardTitle>
              <CardDescription>
                You&apos;ve been invited to join as a team member
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Event flier */}
          <div className="relative h-48 w-full rounded-lg overflow-hidden bg-muted">
            {invite.event.flierUrl ? (
              <Image
                src={invite.event.flierUrl}
                alt={invite.event.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center">
                <Calendar className="h-12 w-12 text-muted-foreground" />
              </div>
            )}
          </div>

          {/* Event info */}
          <div className="space-y-3">
            <div>
              <h2 className="text-xl font-semibold">{invite.event.name}</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {format(new Date(invite.event.startsAt), "PPP")}
              </p>
            </div>

            <Badge
              variant="outline"
              className={`${roleConfig[invite.role].color} w-fit`}
            >
              <RoleIcon className="h-3 w-3 mr-1.5" />
              {roleConfig[invite.role].label}
            </Badge>

            <p className="text-sm text-muted-foreground">
              {roleConfig[invite.role].description}
            </p>
          </div>

          {/* Invited by */}
          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Invited by</p>
              <p className="text-sm font-medium">
                {invite.invitedBy.displayName ||
                  `@${invite.invitedBy.username}`}
              </p>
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

          {/* emailMatches = null → signed out */}
          {invite.emailMatches === null && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground text-center">
                Sign in as{" "}
                <span className="font-medium text-foreground">
                  {invite.email}
                </span>{" "}
                to accept this invitation.
              </p>
              <div className="flex gap-3">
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
                  onClick={() =>
                    router.push(`/auth/login?returnTo=${returnTo}`)
                  }
                >
                  Sign in to accept
                </Button>
              </div>
            </div>
          )}

          {/* emailMatches = false → wrong account */}
          {invite.emailMatches === false && (
            <div className="space-y-3">
              <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200">
                <UserX className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                <p className="text-sm text-amber-800">
                  This invite was sent to{" "}
                  <span className="font-medium">{invite.email}</span>. You're
                  signed in as another account.
                </p>
              </div>
              <Button
                variant="outline"
                className="w-full"
                onClick={() =>
                  router.push(`/auth/login?returnTo=${returnTo}`)
                }
              >
                Switch account
              </Button>
            </div>
          )}

          {/* emailMatches = true → Accept / Decline */}
          {invite.emailMatches === true && (
            <>
              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleDecline}
                  disabled={isAccepting || isDeclining}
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
                  disabled={isAccepting || isDeclining}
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

              <p className="text-xs text-center text-muted-foreground">
                This invitation expires{" "}
                {format(new Date(invite.expiresAt), "PPP 'at' p")}
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
