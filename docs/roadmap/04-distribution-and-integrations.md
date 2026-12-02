# 04 · Distribution & integrations ("use it in my website")

This is the part that makes Glyph sticky for developers: the shortest path from "I like this icon" to "it's in production".

## 1. Export formats

| Format | Use | Priority | Notes |
| --- | --- | --- | --- |
| SVG file | Everywhere | ✅ done | Already `currentColor`, no fixed size |
| PNG (1×/2×/3×, chosen size) | Mockups, email | partly (single size) | Add size picker, transparent/solid background |
| React component (`.tsx`) | Next/Vite apps | **P0** | `forwardRef`, `size`, `color`, `strokeWidth` props, `aria-hidden` default |
| Vue / Svelte / Solid / Angular | Other stacks | P1 | Generated from the same IR |
| SVG sprite (`<symbol>`) | Static sites | P1 | One request for the whole pack |
| Icon font (woff2) | Legacy/CMS | P2 | Via svgtofont-style pipeline |
| Web component `<glyph-icon>` | Any HTML page | P1 | Tiny runtime, loads from CDN |
| Figma-pasteable SVG / plugin | Designers | P1 | See §4 |
| Lottie JSON | Animated icons | P2 | |
| JSON manifest | Tooling | P0 | `{ name, tags, grid, stroke, files }` |

**Pack download:** zip with `/svg`, `/react`, `/sprite.svg`, `manifest.json`, `README.md`, `LICENSE`.

The IR (internal representation) should be a normalized SVG + metadata so every exporter is a small pure function and is unit-testable. Exporters live in `lib/export/*`.

## 2. CLI

```
npx glyph login
npx glyph add <pack-or-icon-url> --framework react --out src/icons
npx glyph sync            # pulls updates for icons listed in glyph.json
npx glyph generate "rocket" --kit my-brand --out src/icons
```
- `glyph.json` pins packs and versions; `sync` is idempotent and prints a diff.
- Mirrors the proven `npx quiverai add` workflow; ours adds **kits** and **versioned packs**.

## 3. CDN & embeds
- Versioned immutable URLs: `https://cdn.<domain>/p/{packId}/{version}/{name}.svg`.
- `<script src=".../glyph.js">` + `<glyph-icon name="rocket" pack="abc">`; lazy-loads and caches a sprite.
- Signed URLs for private packs; hotlink limits on the free tier.

## 4. Editor plugins
- **Figma plugin:** insert from a pack, generate in-canvas, apply Brand Kit to selected vectors.
- **VS Code extension:** browse packs, insert component at cursor, generate from a comment.
- **Framework presets:** Tailwind plugin (`icon-[glyph--rocket]` style classes) and a shadcn-style registry entry.

## 5. Public API
```
POST /v1/generate        { prompt, kit?, style?, count?, tier? }  → jobId
GET  /v1/jobs/:id        → status, results[]
POST /v1/vectorize       multipart image
POST /v1/edit            { svg, instruction }
GET  /v1/packs, /v1/icons
```
- API keys (hashed at rest, shown once), per-key scopes, **sandbox keys** (deterministic output, unbilled), webhooks (`job.completed`), idempotency keys.
- Rate-limit headers: `X-RateLimit-Limit/Remaining/Reset`, `Retry-After`.
- OpenAPI spec published; generate TypeScript SDK from it.
- Pricing: credits (see `06-business-model.md`); keys cannot spend subscription allowance unless explicitly enabled.

## 6. AI-agent integrations
- **MCP server:** tools `generate_icon`, `generate_set`, `search_packs`, `install_pack` so Cursor/Claude Code can add correct icons while building a UI.
- Agent-friendly docs (`llms.txt`) and examples.

## 7. Licensing (must ship with distribution)
- Generated icons: grant commercial use, no attribution required; user owns outputs _to the extent the law allows_ (legal review required—AI output copyright is unsettled).
- Marketplace packs: per-pack license (MIT-like free, standard commercial, extended/white-label). Machine-readable `LICENSE` in every download.
- Trademark policy: no reproduction of third-party logos.

## 8. Docs site
Quickstart (60 seconds to first icon in a repo), framework guides, API reference, changelog, status page.

## 9. Order
1. React exporter + zip pack + manifest (client/server pure functions, quick win)
2. Sprite + web component + CDN
3. CLI
4. API + keys + SDK + MCP
5. Figma / VS Code plugins
