import { cn } from "@/lib/utils";
import type { PostAuthor } from "@/lib/community/types";

/** Square avatar: the product's edge is square, so the avatar is too. */
export function UserMark({
  author,
  size = 24,
  className,
}: {
  author: Pick<PostAuthor, "name" | "image">;
  size?: number;
  className?: string;
}) {
  const initial = (author.name.trim()[0] ?? "?").toUpperCase();
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: Math.round(size * 0.46) }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden border border-g-line-strong bg-g-hover font-pixel text-g-ink",
        className,
      )}
    >
      {author.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={author.image}
          alt=""
          className="size-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        initial
      )}
    </span>
  );
}
