export type PostItem = { prompt: string; svg: string };

export type PostAuthor = { id: string; name: string; image: string | null };

/** What the feed and cards render. `items[0]` is the cover. */
export type PostSummary = {
  id: string;
  title: string;
  prompt: string;
  kind: "icon" | "set" | "logo";
  style: string;
  items: PostItem[];
  createdAt: string;
  author: PostAuthor;
  likes: number;
  comments: number;
  likedByMe: boolean;
};

export type CommentView = {
  id: string;
  body: string;
  createdAt: string;
  author: PostAuthor;
  mine: boolean;
};

export type FeedSort = "trending" | "new";

export type FeedPage = {
  posts: PostSummary[];
  nextOffset: number | null;
  /** True when the community tables have not been created yet. */
  needsSetup?: boolean;
};

export const MAX_TITLE = 80;
export const MAX_COMMENT = 500;
