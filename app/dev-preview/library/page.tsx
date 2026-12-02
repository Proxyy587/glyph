// Visual-QA harness for the Library with seeded data (dev only).
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LibraryScreen } from "@/components/community/library-screen";
import type { CommentView, PostSummary } from "@/lib/community/types";

const w = (inner: string, extra = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${extra ? "none" : "currentColor"}" ${extra}>${inner}</svg>`;
const stroke =
  'stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
const heart = w(
  '<path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z"/>',
);
const star = w(
  '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
);
const bolt = w('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>');
const cloud = w(
  '<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5 4 4 0 0 1 17.5 18z"/>',
);
const home = w(`<path d="M4 11 12 4l8 7v9H4zM10 20v-5h4v5"/>`, stroke);
const bell = w('<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>', stroke);
const search = w(
  '<circle cx="11" cy="11" r="6"/><path d="m16 16 5 5"/>',
  stroke,
);
const gear = w(
  '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
  stroke,
);
const rocket = w(
  '<path fill-rule="evenodd" d="M12 2.5c3.2 2.1 5 5.3 5 9.2l2.2 3.3v3.2l-3-1.4c-.6 1.7-1.2 3.1-1.7 4.7h-5c-.5-1.6-1.1-3-1.7-4.7l-3 1.4V15l2.2-3.3c0-3.9 1.8-7.1 5-9.2zm0 5.3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4z"/>',
);

const ago = (m: number) => new Date(Date.now() - m * 60_000).toISOString();
const au = (id: string, name: string) => ({ id, name, image: null });

const posts: PostSummary[] = [
  {
    id: "p1",
    title: "Rocket taking off",
    prompt: "rocket taking off",
    kind: "icon",
    style: "solid",
    items: [{ prompt: "rocket taking off", svg: rocket }],
    createdAt: ago(35),
    author: au("u1", "Maya Chen"),
    likes: 128,
    comments: 14,
    likedByMe: true,
  },
  {
    id: "p2",
    title: "App toolbar set",
    prompt: "home\nsearch\nbell\nsettings gear",
    kind: "set",
    style: "rounded",
    items: [
      { prompt: "home", svg: home },
      { prompt: "search", svg: search },
      { prompt: "bell", svg: bell },
      { prompt: "settings gear", svg: gear },
    ],
    createdAt: ago(180),
    author: au("u2", "Jonas Weber"),
    likes: 342,
    comments: 31,
    likedByMe: false,
  },
  {
    id: "p3",
    title: "Storm cloud",
    prompt: "cloud with lightning bolt",
    kind: "icon",
    style: "duotone",
    items: [{ prompt: "cloud", svg: cloud }],
    createdAt: ago(60 * 26),
    author: au("u3", "Priya Nair"),
    likes: 57,
    comments: 4,
    likedByMe: false,
  },
  {
    id: "p4",
    title: "Love and stars",
    prompt: "heart\nstar\nbolt",
    kind: "set",
    style: "solid",
    items: [
      { prompt: "heart", svg: heart },
      { prompt: "star", svg: star },
      { prompt: "bolt", svg: bolt },
    ],
    createdAt: ago(60 * 50),
    author: au("u4", "Tomás Rivera"),
    likes: 1240,
    comments: 88,
    likedByMe: false,
  },
  {
    id: "p5",
    title: "Notification bell",
    prompt: "bell",
    kind: "icon",
    style: "outline",
    items: [{ prompt: "bell", svg: bell }],
    createdAt: ago(60 * 72),
    author: au("u1", "Maya Chen"),
    likes: 9,
    comments: 0,
    likedByMe: false,
  },
  {
    id: "p6",
    title: "Home",
    prompt: "home",
    kind: "icon",
    style: "outline",
    items: [{ prompt: "home", svg: home }],
    createdAt: ago(60 * 24 * 9),
    author: au("u5", "Akira Sato"),
    likes: 76,
    comments: 6,
    likedByMe: true,
  },
  {
    id: "p7",
    title: "Spark",
    prompt: "star",
    kind: "icon",
    style: "solid",
    items: [{ prompt: "star", svg: star }],
    createdAt: ago(60 * 24 * 12),
    author: au("u2", "Jonas Weber"),
    likes: 23,
    comments: 2,
    likedByMe: false,
  },
  {
    id: "p8",
    title: "Quick search",
    prompt: "search",
    kind: "icon",
    style: "rounded",
    items: [{ prompt: "search", svg: search }],
    createdAt: ago(60 * 24 * 20),
    author: au("u3", "Priya Nair"),
    likes: 311,
    comments: 19,
    likedByMe: false,
  },
];

const comments: Record<string, CommentView[]> = {
  p2: [
    {
      id: "c1",
      body: "The stroke weight is consistent across all four. This is what I keep failing to get by hand.",
      createdAt: ago(120),
      author: au("u1", "Maya Chen"),
      mine: false,
    },
    {
      id: "c2",
      body: "Remixed it with a 32px grid for our dashboard, works great.",
      createdAt: ago(45),
      author: au("u5", "Akira Sato"),
      mine: false,
    },
    {
      id: "c3",
      body: "Would love a filled version of the bell.",
      createdAt: ago(8),
      author: au("u9", "You"),
      mine: true,
    },
  ],
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ s?: string }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const { s } = await searchParams;
  const seed = s === "empty" ? { posts: [] } : { posts, comments };
  return (
    <Suspense fallback={null}>
      <LibraryScreen seed={seed} />
    </Suspense>
  );
}
