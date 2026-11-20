# CircuLens Design System

## Product and Surface

**Product:** CircuLens batch produce quality review.  
**Surface kind:** Software application.  
**Mode:** Operate. The visitor records a batch, submits its images when inference is available, and reads the returned analysis.  
**Primary action:** Analyze a batch.  
**Product truth:** The backend source defines a batch image-classification workflow and rule-based calculations. The dataset and checkpoint are absent from this checkout, so inference, dataset classes, supported commodities, and model performance are unverified.

The interface must say what the system actually returns. It must not imply commodity-specific recognition, object localization, persistent records, or executable circular-economy services.

## Direction

Reading this as: an operations interface for people entering produce batch context and reviewing an analysis, in a precise agricultural field-record style, dial **ENERGY 2 / RHYTHM 2 / MOTION 1**.

CircuLens should feel like a practical inspection ledger shaped for agricultural work: grounded, composed, and legible under routine use. Warm materials belong in the page ground and editorial headings; dense operational information stays in a clear sans-serif interface. Composition varies between overview, input, and result views to follow each task, while navigation, labels, and data semantics stay consistent.

The workspace contains no inspectable Stitch screenshot or design file. The written brief's agricultural technology direction is the current visual reference: deep forest green, muted emerald, warm off-white, charcoal, and restrained earthy accents. If a Stitch reference is made available during implementation, use it for visual cues while keeping the product scope and data claims in this document authoritative.

## Visual System

### Color roles

Keep the active palette to three core colors and one accent. Charcoal and neutral grays are text/surface neutrals.

| Token | Proposed value | Role |
| --- | --- | --- |
| `--color-paper` | `#F4F2E9` | Main warm off-white canvas. |
| `--color-forest` | `#193D32` | Primary navigation, primary action, and high-emphasis headings. |
| `--color-sage` | `#829381` | Secondary data marks and quiet supporting surfaces. |
| `--color-clay` | `#A85F3D` | Restrained warning/high-risk accent, paired with a text label. |
| `--color-ink` | `#252B27` | Primary body text. |
| `--color-muted` | `#626A63` | Secondary text, only where contrast remains accessible. |
| `--color-line` | `#D5D5C9` | Dividers and input borders. |
| `--color-white` | `#FFFFFF` | Form and result surfaces when separation from the canvas helps. |

Color communicates hierarchy and the backend's returned risk labels; text always names a state so color is never the only signal. Contrast must be measured and corrected during implementation. Do not use gradients, glow, background grids, or decorative colored edge stripes.

### Typography

- **Display and page titles:** Georgia or the platform's available bookish serif. It supplies an editorial note without turning operational labels into decoration.
- **Interface and data:** system sans-serif (`Segoe UI`, then platform sans-serif fallbacks) for forms, navigation, values, and long reading.
- **Numeric values:** same interface face, tabular numerals where supported. Never present decorative sample metrics.
- Keep headings sentence case and concise. Avoid wide-tracked all-caps labels and monospace display typography.

### Shape, spacing, and surface

- Use a small consistent radius scale: 3px for inputs and compact controls, 6px for grouped surfaces; reserve square corners for rules and dividers.
- Use a measured 4px spacing base, with larger gaps between task regions than within field groups.
- Use thin borders and flat surfaces. A shadow is reserved for a raised overlay if one is needed, not applied to every panel.
- Avoid repeated equal-sized statistic cards. Layout follows the current task: overview status and action, a form-led analysis page, and result pages led by the returned output.
- Establish the CircuLens motif through an **evidence rail**: compact source labels that consistently mark each result as `Model output`, `Calculated`, or `Rule-based`. This is functional provenance, not ornament.

## Information Architecture

The application has five destinations. Navigation reflects the user's current task; **History is intentionally absent** because no persistence endpoint or database exists.

| Destination | Purpose and content | Availability |
| --- | --- | --- |
| **Overview** | Explain batch review in one sentence, show the current inference-unavailable notice, summarize the real workflow, and link to Batch Analysis. No fabricated counts, charts, or success claims. | Always available. |
| **Batch Analysis** | Collect the exact multipart fields accepted by `/api/analyze`; allow multiple image selections; explain that crop type is recorded but not validated by the model. | Always available as a form. Submission shows the known missing-checkpoint blocker until inference can run. |
| **Analysis Results** | Display per-image labels and confidence separately from batch-level aggregates, with the exact returned distribution and findings. | Empty state before a successful response; otherwise current in-memory result only. |
| **Risk Assessment** | Show `risk_level`, `risk_score`, `risk_factors`, and the at-risk estimate as backend-derived calculations. | Empty state before a successful response; otherwise current in-memory result only. |
| **Circular Options** | Show only the strings returned in `circular_options`, describing them as rule-derived handling options. No links that imply a sale, processor, recovery partner, or execution service. | Empty state before a successful response; otherwise current in-memory result only. |

### Navigation and result lifetime

- Overview and Batch Analysis are always reachable.
- Analysis Results, Risk Assessment, and Circular Options open after a successful API response. Before then, their navigation affordances lead to a clear empty state or remain unavailable with an accessible explanation.
- Keep the active result in application memory only. A refresh clears it; do not write analyses to local storage or present temporary data as persistent history.
- A new successful analysis replaces the current in-memory result.

## Page Structure

### Shared application shell

1. A compact, persistent navigation rail with the product name and the five destinations.
2. A main content region with one clear heading, one primary task, and content-specific supporting regions.
3. A small service status area that distinguishes API connectivity from inference evidence. A successful `/api/health` response is not described as a model-readiness check.
4. A persistent, dismissible only when safe, model availability notice on Overview and Batch Analysis. Dismissal must not hide the blocker permanently or enable submission.

### Overview

- Page title and brief statement of the supported batch-review task.
- A prominent **Inference unavailable** state naming the absent expected checkpoint and explaining that predictions cannot be produced in this checkout.
- A short workflow explanation: provide batch context and images, receive classifications if model inference is available, then review backend calculations and suggestions.
- One specific action to open the batch form.

### Batch Analysis

- Form groups: batch context, storage context, images, notes.
- Exact request field names: `crop_type`, `quantity`, `harvest_age`, `storage_location`, `temperature`, `humidity`, `notes`, and repeated `images`.
- Required per backend: crop type, numeric quantity, harvest age, at least one image. Other fields are optional.
- Do not invent accepted image extensions, size limits, image-count limits, crop options, or units. The active API declares no upload allowlist or limits. The response calls its at-risk estimate kilograms, but the request's quantity unit is not validated; state this ambiguity next to the estimate rather than silently implying a verified unit contract.
- Keep file names and selected image count as user-provided form state, not as analysis results.
- Show the current missing-checkpoint state beside the submit control. Do not fabricate a successful result, and do not imply that submission is available while the audited model artifact is absent.

### Analysis Results

- Show every valid returned `predictions[]` item with filename, predicted `quality`, and its returned `confidence`.
- Mark each item **Model output**. Explain confidence as the API's maximum softmax score, not a calibrated probability.
- Present `analysis.quality`, `analysis.confidence`, `distribution`, `distribution_percentage`, and `findings` as aggregate/derived output, not as independent model predictions.
- If a response includes no valid predictions or an error, show the backend error state rather than an empty success view.

### Risk Assessment

- Mark quality score, risk score/level, risk factors, and `estimated_at_risk_kg` as **Calculated by backend rules**.
- Present returned values and reasons without inventing a chart, benchmark, confidence interval, or measured loss.
- Keep the at-risk quantity's unit caveat visible because the API names the response in kilograms but does not validate the request quantity unit.

### Circular Options

- Render the exact returned `circular_options` as **Rule-based options**.
- Explain that they are generated from class presence (ripe, damaged, old, dried) and do not trigger transactions, processing, preservation, or recovery.
- Show the backend's `recommendations` separately as rule-based suggestions, with no fabricated priority ranking or outcome status.

## Component Hierarchy

```text
App
└── AppShell
    ├── AppNavigation
    ├── ServiceStatus
    └── RouteView
        ├── OverviewPage
        │   ├── ModelAvailabilityNotice
        │   └── WorkflowSummary
        ├── BatchAnalysisPage
        │   ├── BatchContextForm
        │   ├── StorageContextFields
        │   ├── ImageUploadField
        │   ├── NotesField
        │   └── SubmissionState
        ├── AnalysisResultsPage
        │   ├── BatchSummary
        │   ├── PredictionList
        │   ├── DistributionSummary
        │   └── FindingsList
        ├── RiskAssessmentPage
        │   ├── CalculatedScore
        │   ├── RiskFactorsList
        │   └── AtRiskEstimate
        └── CircularOptionsPage
            ├── CircularOptionsList
            └── RuleBasedRecommendations
```

Shared primitives should be limited to what improves consistency: page heading, source/provenance label, form field, status notice, empty/error state, and result section. Avoid a generic card for every value.

## Data Provenance and Copy Rules

Every displayed datum belongs to one of these sources:

| Source label | Fields/content | UI language |
| --- | --- | --- |
| **Model output** | Per-image `predictions[].quality` and `predictions[].confidence` | “Classified as …” and “Model confidence …” only after a successful real response. The five code labels are not evidence of verified dataset classes or commodity support. |
| **Calculated** | Batch condition, distribution, average confidence, quality score, risk level/score/factors, at-risk estimate, and findings | “Calculated from returned image labels and submitted context.” |
| **Rule-based** | Recommendations and circular options | “Suggested by backend rules.” Do not imply model reasoning or execution. |
| **User-entered** | Crop type, quantity, harvest age, storage context, temperature, humidity, notes, filenames | “Provided for this batch.” Do not imply every field affects the model; crop type and notes are echoed only. |

Never invent sample results, percentages, dataset counts, model metrics, supported commodities, testimonials, history, customer claims, or analysis records. If example payloads are needed in development, they must remain clearly labeled as synthetic and never be shown as a successful live analysis.

## Interaction and State Contract

### Application states

- **Initial:** show the audited missing-checkpoint notice. API connectivity may be checked through `GET /api/health`, but label that result as API connection only; the route returns static health information and does not report model readiness.
- **Inference unavailable:** state that `models/circulens_quality_efficientnet_b0_finetuned.pth` is absent in this checkout and analysis is unavailable. Keep the form inspectable, but block submission while this known condition holds.
- **Loading:** show an in-progress state only while an actual health or analysis request is pending. Prevent duplicate submissions.
- **Success:** accept only the actual JSON response from `POST /api/analyze`; then expose the three result destinations.
- **Validation error:** show field-level errors for required form values and explain backend validation responses. Do not map an unknown server failure to a fabricated model result.
- **Network/backend error:** state that no analysis was returned. Keep form inputs available for correction/retry when the backend is available.
- **Empty result routes:** explain that a successful current-session analysis is needed and provide a working route to Batch Analysis.
- **Session reset:** refresh/new session clears the active result; communicate that results are temporary and not saved.

### API boundary

- Base URL comes from `VITE_API_BASE_URL`, with the development value `http://127.0.0.1:8000`.
- Only use the existing `GET /api/health` and `POST /api/analyze` routes.
- Send images and fields with `FormData`; preserve field names exactly and do not set a JSON content type for multipart uploads.
- The backend CORS allowlist currently permits `http://localhost:5173`; run the frontend on that origin for local development unless backend configuration changes are separately approved.
- Do not call the backup API module or rely on a response field that the active endpoint does not return.

## Responsive, Accessible, and Motion Rules

- Wide screens use a steady navigation rail and a readable content measure; narrow screens move navigation into a labeled, keyboard-operable menu and stack form/result regions in reading order.
- Inputs have visible labels, associated errors, and keyboard focus. Buttons use native semantics, show focus/disabled/loading states, and state what they do.
- Result provenance labels remain visible at every breakpoint. Risk colors are paired with text and never carry the meaning alone.
- Respect `prefers-reduced-motion`. Motion is limited to quiet hover/focus transitions and short state changes; no parallax, scroll reveals, looping charts, or animated fake predictions.
- Avoid horizontal overflow, preserve text zoom, maintain WCAG AA contrast, and reserve image dimensions when previews are added.

## Anti-Slop Direction

- **ENERGY 2 / RHYTHM 2 / MOTION 1**: a composed operating tool with a few deliberate layout changes between input and result pages, and motion limited to control feedback.
- Each route has one focal task; no repeated KPI tiles, bento mosaic, fake terminal, fictional trust bar, generic marketing copy, or decorative AI badges.
- No analytical chart before real response data exists. Any later distribution visualization must use the current response only and include a clear text equivalent.
- Use a visible source distinction as the signature detail; color and layout must support the work rather than decorate empty areas.
- No image-generation or stock assets are required for this product workflow. Show the actual interface and submitted user images when present; never substitute illustrative produce or fictional analysis data.
