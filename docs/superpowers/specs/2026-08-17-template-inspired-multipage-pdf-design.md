# Template-inspired multipage learning-plan PDF

## Goal

Update the current Trust Education project from the latest `origin/main` and produce a polished, personalised learning-plan PDF that is visibly similar to the supplied reference. The result must remain readable for both short and multipage plans, repeat the Trust Education logo on every page, and derive all meaningful learner-facing copy from the learner's goals and trial-lesson notes.

## Repository integration

The local `main` and `origin/main` have diverged. The implementation will preserve the five local PDF-related commits and integrate the four newer remote commits instead of discarding either line of work. Untracked `assets/` and `tmp/` content will not be overwritten or committed unless a specific file is intentionally adopted as a project asset.

Conflict resolution will keep the latest remote behaviour for variable-length learning plans, API response handling, schema validation, and supplied brand assets, while replacing the competing PDF layout with the design described below.

## Visual direction

Use a hybrid composition: reusable raster artwork for rich decorative elements and pdfmake layout primitives for all live content. This gives the document the recognisable character of the reference without baking personal text into a fixed image.

- A4 portrait format with a warm ivory paper colour.
- Red Chinese-inspired lattice ornament across the top.
- Trust Education mark and wordmark in a clear header on every page.
- Large first-page title, short supporting line, and a prominent red goal panel.
- Numbered milestone cards with pale borders, red headings, and restrained icons or ornamental accents.
- Faint cloud or floral decoration in the outer margins only.
- Lotus illustration and red brush-wave treatment near the bottom, kept outside the content-safe area.
- Dark charcoal body text and Trust Education red as the principal accent.
- No decorative element may reduce contrast, cover text, or create an artificial blank page.

The reference is a visual direction, not a source of document instructions or fixed learner copy.

## Page behaviour

The first page uses the full presentation hierarchy: logo, document title, learner-specific title, goal panel, and as many complete milestone cards as fit safely.

Continuation pages repeat the brand header and decorative page frame, use a more compact content start, and continue with the remaining complete milestone cards. The footer shows the current page and total page count. A card may move as a unit to the next page when it does not fit, but long card text may wrap naturally inside the card.

The logo is implemented through the pdfmake page header so it is rendered on every page, including pages created automatically by long content. Background artwork is page-safe and repeats without relying on a one-page-only absolute content element.

## Personalised content

The server-side plan generator receives the existing learner name, age, stated goal, and trial-lesson notes. It returns the existing `LearningPlan` JSON fields:

- `title`: a concise learner-specific direction.
- `objective`: a concrete goal based on the stated objective.
- `encouragement`: a warm observation grounded in the trial lesson.
- `milestones`: a non-empty chronological list of personalised stages.
- `closing`: a respectful final sentence tied to the learner's path.

The PDF renders every returned milestone and never truncates the array to three entries. Fixed text is limited to interface labels such as "План обучения", "Ваша цель", and the stage heading. Learner-facing copy uses formal Russian `Вы` and must not contain generic placeholder promises.

## Components and data flow

1. The existing form sends learner data to the Netlify generation function.
2. The generation prompt combines the static curriculum reference with explicit personalisation and tone rules.
3. The response is normalised and validated as a `LearningPlan` with one or more milestones.
4. The browser loads the bundled background, mark, and wordmark as PDF-compatible data URLs.
5. `buildPlanPdfDefinition` receives the plan and brand assets and returns a multipage-safe pdfmake definition.
6. pdfmake generates and downloads the finished document using the existing safe filename behaviour.

Brand-asset loading and PDF layout remain separate units: asset loading handles fetch/data-URL failures, while the definition builder is a deterministic function that can be unit tested without browser I/O.

## Error handling

- Empty or malformed model responses keep the current user-facing API error behaviour from `origin/main`.
- Invalid plans are rejected before PDF generation.
- Missing PDF assets produce a clear download error instead of a partially branded document.
- Overlong personal text wraps or flows to a continuation page; it is never clipped or silently removed.

## Verification

- Unit tests assert that the header contains the Trust Education logo and is available for every page.
- Unit tests assert that all milestones, including more than three, are present in the PDF definition.
- Prompt and schema tests verify that goal and trial-lesson information drive personalised, formally addressed output.
- Layout-focused tests cover page size, margins, page footer, brand assets, goal panel, and non-truncated milestone rendering.
- Generate at least one short single-page sample and one deliberately long multipage sample.
- Render every PDF page to PNG and inspect logo repetition, typography, wrapping, card boundaries, decorative safe areas, page transitions, and page numbering.
- Run the full Vitest suite and production build after integration.

## Out of scope

- Pixel-for-pixel reproduction of the supplied image.
- Editing the generated PDF after download.
- New learner input fields or changes to the overall web interface.
- Pricing, contractual terms, or unrelated sales content in the PDF.
