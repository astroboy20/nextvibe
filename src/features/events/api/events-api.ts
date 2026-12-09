import { baseApi } from "@/store/api/baseApi";
import { IGalleryItem, VibeTag } from "@/features/events/types";

// ── Withdrawal types ──────────────────────────────────────────────────────────
/**
 * @deprecated Superseded by the payout system in `./payoutApi`.
 *
 * The old flow recomputed payout as the gross sum of an event's completed
 * purchases on every request, never subtracting what had already been paid — so
 * the same revenue could be requested repeatedly. It also had no admin path to
 * approve or mark a request paid, and typed bank details in per request with no
 * support for non-Nigerian accounts.
 *
 * Use `useGetBalancesQuery` / `useRequestPayoutMutation` from `./payoutApi`.
 * Nothing references these any more; they remain only until the backend's
 * `withdrawals` table is confirmed empty and dropped.
 */
export interface WithdrawalRecord {
  id: string;
  eventId: string;
  organizerId: string;
  amount: string;
  currency: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "PAID";
  requestedAt: string;
  processedAt: string | null;
  notes: string | null;
}

export const eventsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
    getEvents: builder.query<
      any,
      { page?: number; limit?: number; isPublic?: boolean } | void
    >({
      query: (params) => {
        const p = new URLSearchParams();
        if (params?.page) p.set("page", String(params.page));
        if (params?.limit) p.set("limit", String(params.limit));
        if (params?.isPublic !== undefined)
          p.set("isPublic", String(params.isPublic));
        const qs = p.toString();
        return `/v1/events${qs ? `?${qs}` : ""}`;
      },
      providesTags: ["Events"],
    }),

    getEventDetails: builder.query<any, string>({
      query: (eventId) => `/v1/events/${eventId}`,
      providesTags: (_, __, id) => [{ type: "Event", id }],
    }),

    //event api

    createEvent: builder.mutation<any, Record<string, any>>({
      query: (eventData) => ({
        url: "/v1/events",
        method: "POST",
        body: eventData, // plain JSON — files were already streamed to MinIO
      }),
      invalidatesTags: ["Events"],
    }),

    deleteEvent: builder.mutation<any, string>({
      query: (eventId) => ({
        url: `/v1/events/${eventId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Events"],
    }),

    updateEvent: builder.mutation<any, { eventId: string; data: any }>({
      query: ({ eventId, data }) => {
        const filteredData = Object.fromEntries(
          Object.entries(data).filter(
            ([_, value]) => value !== null && value !== undefined,
          ),
        );

        return {
          url: `/v1/events/${eventId}`,
          method: "PATCH",
          body: filteredData,
        };
      },
      invalidatesTags: (_, __, { eventId }) => [{ type: "Event", id: eventId }],
    }),

    /** PATCH /v1/events/:id/status — DRAFT→PUBLISHED, PUBLISHED→CANCELLED or PUBLISHED→ENDED */
    updateEventStatus: builder.mutation<
      any,
      { eventId: string; status: "PUBLISHED" | "CANCELLED" | "ENDED" }
    >({
      query: ({ eventId, status }) => ({
        url: `/v1/events/${eventId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_, __, { eventId }) => [
        { type: "Event", id: eventId },
        "Events",
      ],
    }),

    toggleLikeEvent: builder.mutation<any, string>({
      query: (eventId) => ({
        url: `/events/${eventId}/like`,
        method: "POST",
      }),
      invalidatesTags: ["Event"],
    }),

    toggleBookmarkEvent: builder.mutation<any, string>({
      query: (eventId) => ({
        url: `/events/${eventId}/bookmark`,
        method: "POST",
      }),
    }),

    shareEvent: builder.mutation<any, string>({
      query: (eventId) => ({
        url: `/events/${eventId}/share`,
        method: "POST",
      }),
    }),

    checkin: builder.mutation<any, string>({
      query: (eventId) => ({
        url: `/events/${eventId}/checkin`,
        method: "POST",
      }),
    }),

    rsvp: builder.mutation<
      any,
      {
        eventId: string;
        status: "CONFIRMED" | "WAITLIST" | "CANCELLED";
        ticketTierId?: string;
      }
    >({
      query: ({ eventId, status, ticketTierId }) => ({
        url: `/v1/events/${eventId}/rsvp`,
        method: "POST",
        body: { status, ...(ticketTierId ? { ticketTierId } : {}) },
      }),
      invalidatesTags: (_, __, { eventId }) => [{ type: "Event", id: eventId }],
    }),

    getMyCreatedEvents: builder.query<
      {
        success: boolean;
        /**
         * Double-nested, and deliberately typed that way. The handler returns
         * `{ data, meta }` for pagination and the global ResponseInterceptor
         * wraps *that* in `{ success, data }` — so the array lives at
         * `response.data.data`. Reading `response.data` gives the envelope, not
         * a list, and `.length` on it is silently `undefined`.
         */
        data: {
          data: { id: string; name: string }[];
          meta: {
            total: number;
            page: number;
            limit: number;
            hasNext: boolean;
          };
        };
      },
      void
    >({
      // A high limit because this feeds an event picker, not a paged list —
      // the default page size would hide events past the first page.
      query: () => "/v1/events/me/created?limit=100",
      // Shares the "Events" tag with createEvent/deleteEvent, so a newly
      // created event shows up here immediately. Without this the list had
      // nothing to invalidate it and served a stale copy.
      providesTags: ["Events"],
    }),

    /**
     * GET /v1/events/me/managed
     * Returns all events where the user is OWNER, SUPER_ADMIN, or accepted CO_ORGANIZER
     * Each event includes myRole, attendingCount, checkedInCount, hasGame, hasVibetag
     */
    getManagedEvents: builder.query<
      {
        success: boolean;
        data: Array<{
          id: string;
          name: string;
          myRole: "OWNER" | "SUPER_ADMIN" | "CO_ORGANIZER";
          attendingCount: number;
          checkedInCount: number;
          hasGame: boolean;
          hasVibetag: boolean;
          startsAt: string;
          endsAt: string;
          status: string;
          flierUrl?: string;
        }>;
      },
      void
    >({
      query: () => "/v1/events/me/managed",
      providesTags: ["Events"],
    }),

    uploadGalleryMedia: builder.mutation<
      any,
      { eventId: string; media: File | Blob }
    >({
      query: ({ eventId, media }) => {
        const formData = new FormData();
        formData.append("media", media);
        formData.append("type", "image");
        formData.append("tags", `"event","gallery"`);

        return {
          url: `/events/${eventId}/gallery`,
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["Gallery"],
    }),

    getUserGalleryMedia: builder.query<any, string>({
      query: (eventId) => `/events/${eventId}/gallery`,
      providesTags: ["Gallery"],
    }),

    getPromotedGalleryItems: builder.query<
      { message: string; data: IGalleryItem[]; status: string },
      void
    >({
      query: () => "/events/gallery/promoted",
    }),

    sendCustomInvite: builder.mutation<
      any,
      {
        eventId: string;
        subject: string;
        message: string;
        recipientFilter?: string;
      }
    >({
      query: ({ eventId, ...body }) => ({
        url: `/events/${eventId}/messages/invite`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Messages"],
    }),

    getEventMessages: builder.query<any, string>({
      query: (eventId) => `/events/${eventId}/messages`,
      providesTags: ["Messages"],
    }),

    deleteScheduledMessage: builder.mutation<
      any,
      { eventId: string; messageId: string }
    >({
      query: ({ eventId, messageId }) => ({
        url: `/events/${eventId}/messages/${messageId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Messages"],
    }),

    /** POST /v1/events/checkin  { qrCode: event.qrCode } */
    checkinEvent: builder.mutation<any, { qrCode: string; eventId: string }>({
      query: ({ qrCode }) => ({
        url: `/v1/events/checkin`,
        method: "POST",
        body: { qrCode },
      }),
      invalidatesTags: (_, __, { eventId }) => [
        { type: "Event", id: eventId },
        { type: "Event", id: `game-status-${eventId}` },
      ],
    }),

    /** GET /v1/events/:eventId/attendees */
    getEventAttendees: builder.query<
      any,
      { eventId: string; page?: number; limit?: number }
    >({
      query: ({ eventId, page = 1, limit = 20 }) =>
        `/v1/events/${eventId}/attendees?page=${page}&limit=${limit}`,
      providesTags: (_, __, { eventId }) => [{ type: "Event", id: eventId }],
    }),

    createVibeTag: builder.mutation({
      query: ({ eventId, name, imageKey, activityTiming }) => {
        const formData = new FormData();
        formData.append("eventId", eventId as string);
        formData.append("name", name);
        formData.append("imageKey", imageKey);
        formData.append("activityTiming", activityTiming);
        return {
          url: "/v1/vibe-tags",
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: (_, __, { eventId }) => [
        { type: "Gallery", id: `vibetags-${eventId}` },
        { type: "VibeTag", id: `list-${eventId}` },
        { type: "PublishPreview", id: eventId },
      ],
    }),

    getEventVibeTags: builder.query<
      { data: VibeTag[] },
      { eventId: string; activityTiming?: string }
    >({
      query: ({ eventId }) => `/v1/vibe-tags?eventId=${eventId}`,
      providesTags: (_, __, { eventId }) => [
        { type: "Gallery", id: `vibetags-${eventId}` },
        { type: "VibeTag", id: `list-${eventId}` },
      ],
    }),

    /**
     * PATCH /v1/vibe-tags/:id
     * Update a VibeTag's name, phase, or overlay image.
     * Only available to OWNER, SUPER_ADMIN, or CO_ORGANIZER when
     * _count.postcards === 0 and the event is not ENDED/CANCELLED.
     */
    updateVibeTag: builder.mutation<
      VibeTag,
      {
        vibeTagId: string;
        eventId: string;
        name?: string;
        activityTiming?: string;
        imageFile?: File | null;
      }
    >({
      query: ({ vibeTagId, name, activityTiming, imageFile }) => {
        const formData = new FormData();
        if (name !== undefined) formData.append("name", name);
        if (activityTiming !== undefined)
          formData.append("activityTiming", activityTiming);
        if (imageFile) formData.append("imageKey", imageFile);
        return {
          url: `/v1/vibe-tags/${vibeTagId}`,
          method: "PATCH",
          body: formData,
        };
      },
      invalidatesTags: (_, __, { eventId, vibeTagId }) => [
        { type: "Gallery", id: `vibetags-${eventId}` },
        { type: "VibeTag", id: `list-${eventId}` },
        { type: "VibeTag", id: vibeTagId },
        { type: "Event", id: eventId },
      ],
    }),

    /** POST /v1/events/:id/tags/add — add vibe tags to an event (organizer only, locked once started) */
    addEventTags: builder.mutation<any, { eventId: string; tagIds: string[] }>({
      query: ({ eventId, tagIds }) => ({
        url: `/v1/events/${eventId}/tags/add`,
        method: "POST",
        body: { tagIds },
      }),
      invalidatesTags: (_, __, { eventId }) => [{ type: "Event", id: eventId }],
    }),

    /** POST /v1/events/:id/tags/remove — remove vibe tags from an event (organizer only, locked once started) */
    removeEventTags: builder.mutation<
      any,
      { eventId: string; tagIds: string[] }
    >({
      query: ({ eventId, tagIds }) => ({
        url: `/v1/events/${eventId}/tags/remove`,
        method: "POST",
        body: { tagIds },
      }),
      invalidatesTags: (_, __, { eventId }) => [{ type: "Event", id: eventId }],
    }),

    /**
     * GET /v1/discover/decembizzy?page=1&limit=20
     * Returns published, public, Decembizzy-tagged events that haven't ended yet.
     * No authentication required — works for signed-out visitors too.
     */
    getDecembizzyEvents: builder.query<
      {
        success: boolean;
        data: {
          data: Array<{
            id: string;
            name: string;
            description: string;
            flierUrl: string | null;
            category: string;
            mode: string;
            locationName: string;
            latitude: string;
            longitude: string;
            startsAt: string;
            endsAt: string | null;
            status: string;
            isPublic: boolean;
            organizer: {
              id: string;
              username: string;
              displayName: string;
              avatarUrl: string | null;
            };
            tags: Array<{ id: string; name: string; phase: string }>;
            attendingCount: number;
          }>;
          meta: { total: number; page: number; limit: number; hasNext: boolean };
        };
      },
      { page?: number; limit?: number }
    >({
      query: ({ page = 1, limit = 20 } = {}) =>
        `/v1/discover/decembizzy?page=${page}&limit=${limit}`,
      providesTags: ["Events"],
    }),

    // ── Publish Preview ───────────────────────────────────────────────────────
    /**
     * GET /v1/organizer-payments/publish-preview/:eventId
     * Returns valid plan options + prices before publishing.
     * Invalidated automatically when games or vibetags are created.
     */
    getPublishPreview: builder.query<any, string>({
      query: (eventId) => `/v1/organizer-payments/publish-preview/${eventId}`,
      providesTags: (_, __, eventId) => [
        { type: "PublishPreview", id: eventId },
      ],
    }),

    /**
     * @deprecated Use `useRequestPayoutMutation` from `./payoutApi` instead.
     *
     * POST /v1/events/:eventId/withdrawals
     */
    requestWithdrawal: builder.mutation<
      { data: WithdrawalRecord },
      {
        eventId: string;
        bankName: string;
        accountNumber: string;
        accountName: string;
      }
    >({
      query: ({ eventId, bankName, accountNumber, accountName }) => ({
        url: `/v1/events/${eventId}/withdrawals`,
        method: "POST",
        body: { bankName, accountNumber, accountName },
      }),
      invalidatesTags: (_, __, { eventId }) => [
        { type: "Withdrawals", id: eventId },
      ],
    }),

    /**
     * @deprecated Use `useGetMyPayoutsQuery` from `./payoutApi` instead.
     *
     * GET /v1/events/:eventId/withdrawals
     */
    getWithdrawals: builder.query<{ data: WithdrawalRecord[] }, string>({
      query: (eventId) => `/v1/events/${eventId}/withdrawals`,
      providesTags: (_, __, eventId) => [{ type: "Withdrawals", id: eventId }],
    }),
  }),
});

export const {
  useGetEventsQuery,
  useGetMyCreatedEventsQuery,
  useGetManagedEventsQuery,
  useGetEventDetailsQuery,
  useDeleteEventMutation,
  useUpdateEventMutation,
  useUpdateEventStatusMutation,
  useCreateEventMutation,
  useToggleLikeEventMutation,
  useToggleBookmarkEventMutation,
  useShareEventMutation,
  useCheckinMutation,
  useRsvpMutation,
  useUploadGalleryMediaMutation,
  useGetUserGalleryMediaQuery,
  useGetPromotedGalleryItemsQuery,
  useSendCustomInviteMutation,
  useGetEventMessagesQuery,
  useDeleteScheduledMessageMutation,
  useCheckinEventMutation,
  useCreateVibeTagMutation,
  useGetEventVibeTagsQuery,
  useUpdateVibeTagMutation,
  useGetEventAttendeesQuery,
  useGetPublishPreviewQuery,
  useAddEventTagsMutation,
  useRemoveEventTagsMutation,
  useRequestWithdrawalMutation,
  useGetWithdrawalsQuery,
  useGetDecembizzyEventsQuery,
} = eventsApi;
