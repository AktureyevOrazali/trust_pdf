# Personalised branded Trust Education PDF Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generate concise, formally addressed individual learning plans in a branded Trust Education PDF design.

**Architecture:** The Netlify function keeps the full curriculum as a static cacheable system-prompt prefix and adds strict limits for concise individual output. The browser loads the supplied logo when a PDF is requested, converts it to a data URL and passes it to an extended pdfmake document-definition builder. The builder lays out a readable A4 paper design with red Chinese-inspired framing outside the content column.

**Tech Stack:** React 19, TypeScript, Vitest, pdfmake 0.2, Netlify Functions and DeepSeek Chat Completions.

## Global Constraints

- Preserve the `LearningPlan` JSON schema and exactly three milestones.
- Use formal Russian `Вы` only; never `ты`, `тебе` or `твой`.
- Keep age, goal and trial-lesson notes server-side and in the second, dynamic request message.
- Keep `CURRICULUM_REFERENCE` at the beginning of `SYSTEM_PROMPT`.
- Use the supplied Trust Education logo without modification.
- Decorative PDF elements must not reduce text contrast or overlap a continuation page.

### Task 1: Concise individual DeepSeek instructions

**Files:** Modify `netlify/functions/generate-plan.ts`; modify `tests/netlify/generate-plan.test.ts`.

**Interfaces:** Consumes `CURRICULUM_REFERENCE` and the current learner payload. Produces exported `SYSTEM_PROMPT: string` with JSON-only constraints retained.

- [ ] **Step 1: Write the failing test**

```ts
it('requires concise personal plan copy based on trial data', () => {
  expect(SYSTEM_PROMPT).toContain('имени, возрасту, цели и заметкам пробного урока');
  expect(SYSTEM_PROMPT).toContain('ровно одно короткое предложение');
  expect(SYSTEM_PROMPT).toContain('не более трёх конкретных практик');
  expect(SYSTEM_PROMPT).toContain('только на «Вы»');
});
```

- [ ] **Step 2: Run the focused test to verify it fails**

Run: `npm.cmd test -- tests/netlify/generate-plan.test.ts`

Expected: FAIL because the concise, individual-output rules are absent.

- [ ] **Step 3: Write the minimal prompt change**

Keep `CURRICULUM_REFERENCE` first. Replace the general writing request with explicit limits: short individual title, one-sentence goal, one-sentence encouragement drawn from notes, three chronological milestones with one result sentence and up to three focus practices, then a one-sentence respectful close. State that name, age, goal and notes all change the recommendations and that every learner-facing phrase uses formal `Вы`.

- [ ] **Step 4: Run the focused test to verify it passes**

Run: `npm.cmd test -- tests/netlify/generate-plan.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

Run: `git add netlify/functions/generate-plan.ts tests/netlify/generate-plan.test.ts; git commit -m "feat: make DeepSeek plans concise and personal"`

### Task 2: PDF image-asset loading

**Files:** Create `src/assets/trust-education-logo.png`; modify `src/lib/downloadPlan.ts`; modify `src/lib/downloadPlan.test.ts`.

**Interfaces:** Produces `loadPdfImage(url: string): Promise<string>` returning a data URL. `downloadPlan(plan: LearningPlan): Promise<void>` loads the logo before building the definition.

- [ ] **Step 1: Write the failing test**

```ts
import { loadPdfImage } from './downloadPlan';

it('turns a supplied image URL into a PDF data URL', async () => {
  global.fetch = vi.fn().mockResolvedValue(new Response(new Blob(['logo'], { type: 'image/png' })));
  const dataUrl = await loadPdfImage('/trust-logo.png');
  expect(dataUrl).toMatch(/^data:image\/png;base64,/);
});
```

- [ ] **Step 2: Run the focused test to verify it fails**

Run: `npm.cmd test -- src/lib/downloadPlan.test.ts`

Expected: FAIL because `loadPdfImage` does not exist.

- [ ] **Step 3: Write the minimal implementation**

Copy the user-supplied full Trust Education logo to `src/assets/trust-education-logo.png`. Implement and export `loadPdfImage` with `fetch`, `Blob` and `FileReader`. Resolve the Vite asset URL with `new URL('../assets/trust-education-logo.png', import.meta.url).href`; load it in parallel with pdfmake and the VFS. Pass the resulting data URL to `buildPlanPdfDefinition`.

- [ ] **Step 4: Run the focused test to verify it passes**

Run: `npm.cmd test -- src/lib/downloadPlan.test.ts`

Expected: PASS, including existing VFS coverage.

- [ ] **Step 5: Commit**

Run: `git add src/assets/trust-education-logo.png src/lib/downloadPlan.ts src/lib/downloadPlan.test.ts; git commit -m "feat: load Trust Education branding for PDFs"`

### Task 3: Branded concise PDF definition

**Files:** Modify `src/lib/pdfDefinition.ts`; modify `src/lib/pdfDefinition.test.ts`.

**Interfaces:** Consumes `buildPlanPdfDefinition(plan: LearningPlan, assets: { logo: string })`. Produces a pdfmake definition with `images`, `background`, `header`, `footer`, `content`, `styles`, `defaultStyle` and A4 `pageSize`.

- [ ] **Step 1: Write the failing test**

```ts
const definition = buildPlanPdfDefinition(plan, { logo: 'data:image/png;base64,logo' });
const output = JSON.stringify(definition);

expect(output).toContain('data:image/png;base64,logo');
expect(output).toContain('Ваша цель');
expect(output).toContain('Этап 1');
expect(output).toContain('Диалог');
expect(definition.pageSize).toBe('A4');
```

- [ ] **Step 2: Run the focused test to verify it fails**

Run: `npm.cmd test -- src/lib/pdfDefinition.test.ts`

Expected: FAIL because the builder does not accept assets or create the branded structure.

- [ ] **Step 3: Write the minimal implementation**

Add `PdfBrandAssets` and require the logo data URL. Use a pale ivory page background and lightweight pdfmake `canvas` artwork for a top lattice motif, margin patterns and a red lower brush-wave. Use the supplied logo in a header. Structure content as a personal title, red goal callout, three numbered milestone blocks (period, outcome, focus) and a short final block. Set a readable content column, A4 page size and small continuation-page header/footer. Keep visual decoration outside the text column.

- [ ] **Step 4: Run the focused test to verify it passes**

Run: `npm.cmd test -- src/lib/pdfDefinition.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

Run: `git add src/lib/pdfDefinition.ts src/lib/pdfDefinition.test.ts; git commit -m "feat: design branded personal learning-plan PDF"`

### Task 4: Rendered-PDF verification and handoff

**Files:** Modify `README.md` only if configuration instructions change; create temporary files under `tmp/pdfs/` and remove them after review.

- [ ] **Step 1: Generate a representative plan PDF**

Before the first PDF authoring command, run `node container_tools/mark_artifact_operation_started.mjs --operation-kind create --expected-output-count 1 --output-format pdf` once. Write a representative preview only under `tmp/pdfs/`.

- [ ] **Step 2: Render and inspect each page**

Run `pdftoppm -png tmp/pdfs/trust-plan-preview.pdf tmp/pdfs/trust-plan-preview`; inspect all rendered PNGs. Verify logo clarity, crop-safe decorative edges, adequate contrast, no overlap, correct Russian glyphs and clean continuation-page treatment.

- [ ] **Step 3: Run full automated verification**

Run: `npm.cmd test` then `npm.cmd run build`.

Expected: all tests pass and Vite builds `dist/` without TypeScript errors.

- [ ] **Step 4: Commit and publish**

Run: `git add README.md docs/superpowers/specs/2026-08-14-personalized-branded-pdf-design.md docs/superpowers/plans/2026-08-14-personalized-branded-pdf.md; git commit -m "docs: describe branded personalised PDF"; git push origin main`

## Plan self-review

- Individual recommendations, formal tone and concise output are implemented by Task 1.
- Authentic Trust Education branding is loaded by Task 2.
- The approved Chinese-inspired visual treatment and clear single-document structure are implemented by Task 3.
- Visual PDF inspection, test suite, production build and deployment are covered by Task 4.
- The plan contains no unresolved placeholders and its exported interfaces are consistent across all tasks.
