import type {
  CommentView,
  FeedPage,
  FeedSort,
  PostSummary,
  ReportReason,
} from "./types";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public needsSetup = false,
  ) {
    super(message);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new ApiError(
      data.error ?? "Request failed",
      res.status,
      Boolean(data.needsSetup),
    );
  return data as T;
}

export const communityApi = {
  feed: (p: { sort: FeedSort; q: string; mine: boolean; offset: number }) =>
    request<FeedPage>(
      `/api/community/posts?${new URLSearchParams({
        sort: p.sort,
        offset: String(p.offset),
        ...(p.q ? { q: p.q } : {}),
        ...(p.mine ? { mine: "1" } : {}),
      })}`,
    ),
  post: (id: string) =>
    request<{ post: PostSummary }>(`/api/community/posts/${id}`),
  publish: (generationId: string, title?: string) =>
    request<{ id: string; alreadyPublished?: boolean }>(
      "/api/community/posts",
      {
        method: "POST",
        body: JSON.stringify({ generationId, title }),
      },
    ),
  report: (id: string, reason: ReportReason) =>
    request<{ ok: true }>(`/api/community/posts/${id}/report`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),
  unpublish: (id: string) =>
    request<{ ok: true }>(`/api/community/posts/${id}`, { method: "DELETE" }),
  like: (id: string) =>
    request<{ liked: boolean; likes: number }>(
      `/api/community/posts/${id}/like`,
      { method: "POST" },
    ),
  comments: (id: string) =>
    request<{ comments: CommentView[] }>(`/api/community/posts/${id}/comments`),
  addComment: (id: string, body: string) =>
    request<{ comments: CommentView[] }>(
      `/api/community/posts/${id}/comments`,
      {
        method: "POST",
        body: JSON.stringify({ body }),
      },
    ),
  deleteComment: (id: string) =>
    request<{ ok: true }>(`/api/community/comments/${id}`, {
      method: "DELETE",
    }),
};
