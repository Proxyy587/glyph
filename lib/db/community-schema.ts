import { relations } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "@/lib/db/auth-schema";

export type CommunityItem = { prompt: string; svg: string };

/**
 * A creation a user chose to share. Copied from their history at publish time,
 * so deleting the private generation later does not break the public post.
 */
export const communityPost = pgTable(
  "community_post",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    /** Origin generation; unique so one creation is published once. */
    generationId: uuid("generation_id"),
    title: text("title").notNull(),
    prompt: text("prompt").notNull(),
    kind: text("kind").$type<"icon" | "set" | "logo">().notNull(),
    style: text("style").notNull().default("outline"),
    items: jsonb("items").$type<CommunityItem[]>().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("community_post_created_idx").on(t.createdAt),
    index("community_post_user_idx").on(t.userId, t.createdAt),
    uniqueIndex("community_post_generation_uidx").on(t.generationId),
  ],
);

export const communityLike = pgTable(
  "community_like",
  {
    postId: uuid("post_id")
      .notNull()
      .references(() => communityPost.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.postId, t.userId] }),
    index("community_like_user_idx").on(t.userId),
  ],
);

export const communityComment = pgTable(
  "community_comment",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    postId: uuid("post_id")
      .notNull()
      .references(() => communityPost.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("community_comment_post_idx").on(t.postId, t.createdAt)],
);

/** One report per user per post. Posts are hidden from the feed once enough distinct users report them. */
export const communityReport = pgTable(
  "community_report",
  {
    postId: uuid("post_id")
      .notNull()
      .references(() => communityPost.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    reason: text("reason")
      .$type<"spam" | "inappropriate" | "copyright" | "other">()
      .notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.postId, t.userId] })],
);

export const communityPostRelations = relations(
  communityPost,
  ({ one, many }) => ({
    author: one(user, {
      fields: [communityPost.userId],
      references: [user.id],
    }),
    likes: many(communityLike),
    comments: many(communityComment),
  }),
);
