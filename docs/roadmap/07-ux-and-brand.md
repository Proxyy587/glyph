# 07 · UX, brand & growth

## 1. UI status (done)
First redesign shipped (see git diff): nav rail, "What do you want to create?" hero, rounded composer (mode, style, model, fine-tune), ideas to try, canvas + inspector, Library slide-over.

Verified against the competitor? **Only partially.** Quiver's app is login-gated; we matched documented structure (Create / Discover / Library, prompt-first, model chip, "ideas to try"), not pixels. Do not claim visual parity.

## 2. UX backlog

### Create flow
- Prompt suggestions as you type; "enhance prompt" button; examples gallery that fills the composer (partly done).
- Streaming results: cards appear as they finish (needs job queue).
- Compare view (A/B two variants or two models), favorites, and "more like this".
- Empty/loading/error states with specific recovery actions (rate limited → show reset time and upgrade).
- Onboarding: first-run tour, sample prompt that generates instantly from cache.

### Library
- Search, filter by style/kit/date, multi-select, drag into projects, restore deleted (soft delete).

### Mobile
- Composer docks above keyboard; inspector becomes a bottom sheet; large tap targets. Test on real devices.

### Accessibility
- Full keyboard path, visible focus, ARIA live region for generation progress, color-contrast audit, reduced motion everywhere (spinner, hover scale).

### Theming
- Currently forced dark. Add light theme and system preference with tokens (the CSS variables already exist in `globals.css` but components use fixed colors; migrate to tokens first).

### Performance
- Virtualize large packs, lazy-render thumbnails, avoid `dangerouslySetInnerHTML` for lists (use `<img>` data URLs or sprites), prefetch history.

## 3. Brand & naming
- **"Glyph" is generic** and likely conflicts with existing marks; run a trademark/domain search (USPTO/EUIPO, .com/.app/.ai) before paying for marketing.
- Identity needs: logo mark, wordmark, type pairing, motion language, voice (confident, plain, developer-friendly).
- Keep the model brand consistent: Glyph 1 / Glyph 1 Pro.

## 4. Marketing site
- Landing: live demo above the fold (cached prompts for instant results), "set that matches your brand" story, install snippet, marketplace teaser, pricing, FAQ.
- Pages for SEO: per-pack pages, per-category galleries ("outline icons for dashboards"), comparison pages ("Glyph vs Lucide/Heroicons/AI generators"), docs, blog/changelog.
- Social proof: logos, testimonials, "made with Glyph" gallery. Do not invent any—only publish real ones.

## 5. Growth plan
1. **Build in public:** weekly changelog, before/after quality threads, open-sourced engine docs.
2. **Product Hunt / Hacker News launch** once Brand Kit + React export + CLI work end to end.
3. **Free packs as lead magnets** on GitHub (MIT) linking back to pack pages.
4. **Creator program** for marketplace supply.
5. **Integrations as distribution** (Figma/VS Code/MCP directories).

## 6. Support & trust
Status page, public roadmap, clear data policy (what we store, training consent), transparent credits usage page, responsive support channel.
