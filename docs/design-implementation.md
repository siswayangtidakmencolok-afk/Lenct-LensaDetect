# CircuLens — Stitch design implementation notes

Date: 2026-11-26 · Branch: `feature/circulens-frontend`

Reference: `frontend/design reference/stitch/*.html` (6 Stitch exports).
`docs/Mini Proposal-CircuLens.pdf` was **not present** in the repo when this was written; the product direction
(Condition → Risk → Priority → Action, chili-only MVP, AI as decision support) was taken from the task brief.

## What was taken from Stitch, and what was not

| Taken | Not taken (and why) |
|---|---|
| Material 3 palette (`primary #001f11`, `primary-container #123524`, `background #f2fcf4`, surface tiers, terracotta tertiary) | Tailwind CDN + inline JS — replaced with CSS tokens and `cl-*` classes in `src/styles/globals.css` |
| Playfair Display (headings) + Manrope (UI) | Material Symbols — kept `lucide-react` (already a dependency) |
| Radii 2/4/8 px, dotted-grid forest hero, editorial header with eyebrow, segmented method toggle, dark detection viewport | All Stitch sample content: batch IDs (#CH-2025-089), field names, temperatures (8.5 °C), percentages, "N=428", anthracnose/simulator panels, "Recent lots" table. None is backed by data or a model. |
| Condition → Risk → Priority → Action as the Overview flow | "Field observations" contribution page — needs persistent storage; no database is allowed at this stage |

## Token mapping

Existing component code uses `var(--color-*)` and some hex literals. Token **names were kept** and their
values re-pointed to the Stitch palette, and hex literals were remapped one-to-one, so components re-theme
without rewrites. Condition colours are `--cond-<class>`; `BboxCanvas` duplicates them as hex because canvas
cannot read CSS variables.

## Behaviour decisions

- **Batch Analysis** (rewritten): intake tray (upload + real camera via `getUserMedia`) → per-image inspection
  (A: AI-assisted via `/api/detect`, B: manual) → batch context & submit (existing `BatchContextForm`).
  AI labels are suggestions; the user can correct any of them and the source is tracked as `ai`,
  `ai_corrected` or `manual`.
- These per-image labels are **client-side only**. `/api/analyze` does not accept them, so the contract was
  left unchanged and the backend classifier assesses images independently. Sending them to the backend is a
  future API change for the team to decide.
- Detections with labels outside the 5 dataset classes are shown as ignored, never used as a suggestion.
- **Object Detection** now separates: service not configured · request failed · succeeded with zero
  detections (flagged as *unconfirmed*, because the backend currently maps per-image failures and empty
  workflow outputs to zero detections) · succeeded with detections.
- **Status panel** values come from `/api/health` and `/api/detect/health`. "Configured" means an API key is
  set, not that the model returns predictions. The classifier row reflects only the
  `VITE_INFERENCE_AVAILABLE` build flag (no backend endpoint exists).
- Crop type is fixed to `Chili` (still sent as `crop_type=Chili`).
- Risk Assessment and Circular Options keep their existing bindings to backend `risk_factors`,
  `estimated_at_risk_kg`, `circular_options` and `recommendations`, all labelled rule-based. Only restyled.

## Not verified

- No visual check in a real browser or on a phone was done in this pass; only `tsc -b` and `vite build`.
- Camera capture requires HTTPS or localhost.
