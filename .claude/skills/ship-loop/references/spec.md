# Spec from idea

The spec is the single source of truth that fresh agents read. Keep it **≤ 2 pages**; link out for detail.

## Steps
1. Gather inputs: the user's idea, `docs/decisions.md` if it exists (else run `/grill-me` first when key decisions are open), any pasted ChatGPT/Claude brainstorm, reference images (note them for design step (`references/design.md`)).
2. **Verify the stack against current docs** (versions, APIs, limits, pricing) with search/docs tools; don't rely on memory. Record versions.
3. Write `docs/SPEC.md` with exactly these sections:
   - **Problem & user** (2–3 lines) and the one job-to-be-done.
   - **Core flows** (numbered user journeys, happy path first, then key failure paths).
   - **v1 scope**: Must / Should / Later, with a visible **cut line**. Everything below the line is out until v1 ships.
   - **Non-goals**.
   - **Data model** sketch (entities, key fields, relations) and **external integrations**.
   - **Architecture & stack** with one-line reason per choice; module list (few, deep; see ledger step (`references/ledger.md`)).
   - **Quality bars**: performance, privacy/security, accessibility, platforms.
   - **Risks & open questions** (each with an owner or a spike).
   - **Product-level acceptance**: 5–10 observable statements that mean "v1 works".
4. Show the spec; ask for corrections on the cut line and risks only. Then suggest next steps: design step (`references/design.md`) (if UI) → ledger step (`references/ledger.md`).

## Don'ts
No implementation detail beyond interfaces. No feature not traceable to a flow. No "enhanced prompt" prose: the spec replaces it.
