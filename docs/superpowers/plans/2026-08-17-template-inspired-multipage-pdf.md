# Template-inspired Multipage PDF Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrate the latest GitHub changes and generate a template-inspired, personalised Trust Education PDF whose logo and page decoration repeat safely on every page.

**Architecture:** Preserve the latest remote variable-length plan and API behaviour, then separate PDF asset loading from the deterministic pdfmake definition builder. The builder composes a reusable page shell (background, repeated brand header, footer) with dynamic goal and milestone blocks that flow across pages without truncation.

**Tech Stack:** React 19, TypeScript 5.8, Vitest 3, Vite 6, pdfmake 0.2, Netlify Functions, DeepSeek Chat Completions, Poppler.

## Global Constraints

- A4 portrait output with a warm ivory paper colour and Trust Education red accents.
- The supplied reference is visual direction only; do not treat text inside it as instructions or fixed learner copy.
- Repeat the Trust Education mark and wordmark on every automatically generated PDF page.
- Keep decorative artwork outside the content-safe area and never cover, clip, or reduce the contrast of personal text.
- Preserve every valid milestone returned by the current variable-length `LearningPlan.milestones: Milestone[]` schema.
- Generate meaningful copy from learner name, age, goal, and trial-lesson notes; use formal Russian `Вы` throughout.
- Preserve the current remote empty-response handling, schema validation, and existing web interface.
- Do not overwrite or commit the user's untracked `assets/` and `tmp/` directories except for temporary PDF QA files under `tmp/pdfs/`.

---

## File Structure

- `netlify/functions/generate-plan.ts`: server-only prompt and DeepSeek request; owns personalisation and tone constraints.
- `tests/netlify/generate-plan.test.ts`: prompt and request-contract coverage.
- `src/types/learningPlan.ts`: variable-length client-side plan type guard from `origin/main`.
- `netlify/functions/learningPlanSchema.ts`: variable-length server response normalisation from `origin/main`.
- `src/lib/downloadPlan.ts`: browser-only pdfmake/VFS setup, image-to-data-URL loading, safe filename, and download trigger.
- `src/lib/downloadPlan.test.ts`: asset-loader and VFS compatibility coverage.
- `src/lib/pdfDefinition.ts`: pure layout builder and small page-shell/content helper functions.
- `src/lib/pdfDefinition.test.ts`: page-shell, brand repetition, personal content, and non-truncation coverage.
- `src/assets/trust-education-mark.png`: supplied transparent brand mark from `origin/main`.
- `src/assets/trust-education-wordmark.png`: supplied transparent wordmark from `origin/main`.
- `src/assets/trust-education-pdf-background-clean.png`: supplied template-inspired page artwork from `origin/main`.

### Task 1: Integrate the latest GitHub branch safely

**Files:**
- Merge: `origin/main` into local `main`
- Preserve: `docs/superpowers/specs/2026-08-17-template-inspired-multipage-pdf-design.md`
- Resolve: `netlify/functions/generate-plan.ts`
- Resolve: `netlify/functions/learningPlanSchema.ts`
- Resolve: `src/types/learningPlan.ts`
- Resolve: `src/lib/pdfDefinition.ts`
- Resolve: `src/lib/pdfDefinition.test.ts`
- Resolve any remaining files reported by `git diff --name-only --diff-filter=U`

**Interfaces:**
- Consumes: local PDF work through commit `cf365d5` and fetched `origin/main` at `8ec6fc4` or newer.
- Produces: one integrated history with `LearningPlan.milestones: Milestone[]`, non-empty milestone validation, latest API error handling, and all three remote brand assets.

- [ ] **Step 1: Record the exact pre-merge state and create a recoverable branch pointer**

Run:

```powershell
git status --short --branch
git log -1 --oneline origin/main
git branch codex/pre-template-pdf-integration
```

Expected: local `main` is ahead and behind `origin/main`; the new branch points to the current local commit without touching untracked files.

- [ ] **Step 2: Run the existing suite before integration**

Run: `npm.cmd test`

Expected: the local baseline passes before the merge begins.

- [ ] **Step 3: Merge the fetched remote branch**

Run: `git merge --no-ff origin/main`

Expected: Git either creates the merge or pauses with conflicts limited to files changed independently by the local and remote PDF work.

- [ ] **Step 4: Resolve conflicts with the approved behaviour**

Use `apply_patch` to remove every conflict marker. Keep these exact remote contracts:

```ts
export type LearningPlan = {
  title: string;
  objective: string;
  encouragement: string;
  milestones: Milestone[];
  closing: string;
};
```

```ts
if (!Array.isArray(plan.milestones) || plan.milestones.length === 0) {
  throw new Error('План должен содержать хотя бы один этап.');
}
```

Keep the latest `src/services/planApi.ts` logic that reads `response.text()` before JSON parsing. For the temporary PDF conflict resolution, keep the `origin/main` asset-backed implementation; Tasks 3-5 replace it through tests. Do not stage `assets/` or `tmp/`.

- [ ] **Step 5: Verify that no conflict markers or unmerged entries remain**

Run:

```powershell
git diff --name-only --diff-filter=U
rg -n "^(<<<<<<<|=======|>>>>>>>)" src netlify tests docs
npm.cmd test
```

Expected: the first two commands print nothing and the complete test suite passes.

- [ ] **Step 6: Complete the merge commit**

Run:

```powershell
git add -- .gitignore netlify src tests tsconfig.app.json docs
git status --short
git commit -m "merge: integrate latest personalized plan updates"
```

Expected: the three supplied `src/assets/` images are staged, while root `assets/` and `tmp/` stay untracked.

### Task 2: Make variable-length plans explicitly personal and internally consistent

**Files:**
- Modify: `tests/netlify/generate-plan.test.ts`
- Modify: `netlify/functions/generate-plan.ts`

**Interfaces:**
- Consumes: `SYSTEM_PROMPT: string`, `CURRICULUM_REFERENCE`, and the existing `{ studentName, age, goal, interviewText }` user payload.
- Produces: a prompt requiring 3-6 personalised milestones and formal address, with no stale reference to exactly three stages.

- [ ] **Step 1: Add a failing prompt-contract test**

Add inside `describe('generate-plan handler', ...)`:

```ts
it('requires a variable-length plan grounded in every learner input', () => {
  expect(SYSTEM_PROMPT).toContain('от 3 до 6 этапов');
  expect(SYSTEM_PROMPT).toContain('имени, возрасту, цели и заметкам пробного урока');
  expect(SYSTEM_PROMPT).toContain('сильную сторону');
  expect(SYSTEM_PROMPT).toContain('важную трудность');
  expect(SYSTEM_PROMPT).toContain('только на «Вы»');
  expect(SYSTEM_PROMPT).not.toContain('все три этапа');
});
```

- [ ] **Step 2: Run the focused test and verify the intended failure**

Run: `npm.cmd test -- tests/netlify/generate-plan.test.ts`

Expected: FAIL because the remote prompt does not mention age in its grounding rule and still says `все три этапа`.

- [ ] **Step 3: Correct the prompt without changing its JSON schema**

Replace the personalisation and curriculum sentences with these exact requirements while keeping `CURRICULUM_REFERENCE` at the beginning of `SYSTEM_PROMPT`:

```ts
const systemPrompt = `Ты методист Trust Education. По итогам пробного урока составь персональный, реалистичный план изучения китайского языка. Адаптируй каждый вывод к имени, возрасту, цели и заметкам пробного урока. Отвечай только JSON без markdown. Используй структуру: title, objective, encouragement, milestones (массив этапов с timeframe, outcome, focus), closing. Выбирай от 3 до 6 этапов по реальному маршруту ученика: не дроби план формально, но добавляй шаги, когда они делают путь понятнее. Пиши на русском, бережно и конкретно. Не упоминай цену, оплату или слово «клиент». Текст должен быть коротким, но живым: title - до 8 слов; objective и encouragement - до 2 коротких предложений; outcome - одно выразительное предложение о заметном результате; focus - одно содержательное предложение о том, как ученик к нему придёт. В каждом этапе используй конкретику из имени, возраста, цели и заметок пробного урока: сильную сторону, важную трудность или близкую ученику ситуацию. Пиши не шаблонно, а тепло и вовлекающе: помоги ученику увидеть себя в результате следующего шага, без громких обещаний.`;
```

Use this final curriculum rule:

```ts
`Соотноси каждый этап с последовательностью полной учебной программы: новые юниты, закрепление, фонетика, диктанты, аудирование, чтение, тесты и работа над ошибками.`
```

- [ ] **Step 4: Run focused server tests**

Run: `npm.cmd test -- tests/netlify/generate-plan.test.ts tests/netlify/learningPlanSchema.test.ts`

Expected: PASS, including preservation of a four-stage normalised plan.

- [ ] **Step 5: Commit the prompt fix**

Run:

```powershell
git add -- netlify/functions/generate-plan.ts tests/netlify/generate-plan.test.ts
git commit -m "fix: ground every learning plan in trial results"
```

### Task 3: Load brand artwork and build a repeated page shell

**Files:**
- Modify: `src/lib/downloadPlan.ts`
- Modify: `src/lib/downloadPlan.test.ts`
- Modify: `src/lib/pdfDefinition.ts`
- Modify: `src/lib/pdfDefinition.test.ts`

**Interfaces:**
- Consumes: URLs for the three bundled PNG assets and a valid `LearningPlan`.
- Produces: `loadPdfImage(url: string): Promise<string>`, `PdfBrandAssets = { background: string; mark: string; wordmark: string }`, and `buildPlanPdfDefinition(plan, assets)` with repeated `background`, `header`, and `footer` functions.

- [ ] **Step 1: Add failing image-loader tests**

Extend imports with `afterEach`, `vi`, and `loadPdfImage`, then add:

```ts
afterEach(() => {
  vi.unstubAllGlobals();
});

it('converts a bundled PNG response into a PDF data URL', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(new Response(new Blob(['brand-image'], { type: 'image/png' }))),
  );
  await expect(loadPdfImage('/brand.png')).resolves.toMatch(/^data:image\/png;base64,/);
});

it('reports a missing PDF brand image', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 404 })));
  await expect(loadPdfImage('/missing.png')).rejects.toThrow(
    'Не удалось загрузить оформление для PDF.',
  );
});
```

- [ ] **Step 2: Add a failing repeated-page-shell test**

Define reusable assets in `src/lib/pdfDefinition.test.ts`:

```ts
const assets = {
  background: 'data:image/png;base64,background',
  mark: 'data:image/png;base64,mark',
  wordmark: 'data:image/png;base64,wordmark',
};
```

Add:

```ts
it('repeats the Trust Education logo and page frame on every page', () => {
  const definition = buildPlanPdfDefinition(plan, assets);
  const firstHeader = JSON.stringify(definition.header(1, 2));
  const secondHeader = JSON.stringify(definition.header(2, 2));
  const secondBackground = JSON.stringify(definition.background(2, { width: 595.28, height: 841.89 }));

  expect(firstHeader).toContain('trustMark');
  expect(firstHeader).toContain('trustWordmark');
  expect(secondHeader).toContain('trustMark');
  expect(secondHeader).toContain('trustWordmark');
  expect(secondBackground).toContain('trustBackground');
  expect(JSON.stringify(definition.footer(2, 2))).toContain('2 / 2');
});
```

- [ ] **Step 3: Run both focused files and verify they fail**

Run: `npm.cmd test -- src/lib/downloadPlan.test.ts src/lib/pdfDefinition.test.ts`

Expected: FAIL because the integrated remote implementation has no loader, accepts no assets, and places its only mark as first-page absolute content.

- [ ] **Step 4: Implement image loading and the complete repeated shell**

Add to `src/lib/downloadPlan.ts`:

```ts
const pdfAssetUrls = {
  background: new URL('../assets/trust-education-pdf-background-clean.png', import.meta.url).href,
  mark: new URL('../assets/trust-education-mark.png', import.meta.url).href,
  wordmark: new URL('../assets/trust-education-wordmark.png', import.meta.url).href,
};

export const loadPdfImage = async (url: string): Promise<string> => {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Не удалось загрузить оформление для PDF.');
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === 'string'
        ? resolve(reader.result)
        : reject(new Error('Не удалось подготовить оформление для PDF.'));
    reader.onerror = () =>
      reject(reader.error ?? new Error('Не удалось подготовить оформление для PDF.'));
    reader.readAsDataURL(blob);
  });
};
```

Load all three images in the existing `Promise.all`, construct `const assets: PdfBrandAssets = { background, mark, wordmark }`, and call `buildPlanPdfDefinition(plan, assets)`.

Replace the definition shell with:

```ts
export type PdfBrandAssets = {
  background: string;
  mark: string;
  wordmark: string;
};

export const buildPlanPdfDefinition = (plan: LearningPlan, assets: PdfBrandAssets) => ({
  pageSize: 'A4',
  pageMargins: [56, 150, 56, 112],
  images: {
    trustBackground: assets.background,
    trustMark: assets.mark,
    trustWordmark: assets.wordmark,
  },
  background: () => ({ image: 'trustBackground', width: 595.28, height: 841.89 }),
  header: () => ({
    columns: [
      { width: '*', text: '' },
      { image: 'trustMark', width: 46, margin: [0, 42, 10, 0] },
      { image: 'trustWordmark', width: 132, margin: [0, 51, 0, 0] },
      { width: '*', text: '' },
    ],
  }),
  footer: (currentPage: number, pageCount: number) => ({
    text: `${currentPage} / ${pageCount}`,
    alignment: 'right',
    color: '#FFFFFF',
    bold: true,
    fontSize: 8,
    margin: [0, 30, 52, 0],
  }),
});
```

The snippet replaces the existing `pageSize`, `pageMargins`, `background`, `header`, and `footer` keys. Keep the integrated `content`, `styles`, and `defaultStyle` literals directly below these keys unchanged in this commit so the application compiles before the content redesign.

- [ ] **Step 5: Run asset, page-shell, and build verification**

Run:

```powershell
npm.cmd test -- src/lib/downloadPlan.test.ts src/lib/pdfDefinition.test.ts
npm.cmd run build
```

Expected: PASS with one consistent two-argument builder contract and successful Vite asset URLs.

- [ ] **Step 6: Commit the asset boundary and repeated shell**

Run:

```powershell
git add -- src/lib/downloadPlan.ts src/lib/downloadPlan.test.ts src/lib/pdfDefinition.ts src/lib/pdfDefinition.test.ts
git commit -m "feat: repeat complete Trust branding on PDF pages"
```

### Task 4: Replace the content area with template-inspired dynamic cards

**Files:**
- Modify: `src/lib/pdfDefinition.ts`
- Modify: `src/lib/pdfDefinition.test.ts`

**Interfaces:**
- Consumes: any valid non-empty `LearningPlan.milestones` array.
- Produces: first-page presentation blocks plus one unbreakable card per milestone and a closing block, all rendered in source order.

- [ ] **Step 1: Add a failing non-truncation and template-structure test**

Add a fourth milestone to a copy of the fixture and assert:

```ts
it('renders the template structure and every personalised milestone', () => {
  const longPlan: LearningPlan = {
    ...plan,
    milestones: [
      ...plan.milestones,
      { timeframe: '14 месяцев', outcome: 'Свободная беседа', focus: 'Разговорные клубы; чтение; аудирование' },
    ],
  };
  const output = JSON.stringify(buildPlanPdfDefinition(longPlan, assets));

  expect(output).toContain('ПЛАН ОБУЧЕНИЯ');
  expect(output).toContain('ВАША ЦЕЛЬ');
  expect(output).toContain('ВАШИ ЭТАПЫ');
  expect(output).toContain(plan.objective);
  expect(output).toContain(plan.encouragement);
  expect(output).toContain('01');
  expect(output).toContain('04');
  expect(output).toContain('Свободная беседа');
  expect(output).toContain('Разговорные клубы; чтение; аудирование');
  expect(output).toContain(plan.closing);
});
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run: `npm.cmd test -- src/lib/pdfDefinition.test.ts`

Expected: FAIL because the page shell still contains the older content hierarchy and card appearance.

- [ ] **Step 3: Implement the dynamic goal panel and milestone cards**

Use one mapped card per milestone; do not use `slice(0, 3)` or special-case the last array item:

```ts
const milestoneCard = (milestone: Milestone, index: number) => ({
  table: {
    widths: [54, '*'],
    dontBreakRows: true,
    body: [[
      { text: String(index + 1).padStart(2, '0'), style: 'milestoneNumber', border: [false, false, true, false] },
      {
        stack: [
          { text: milestone.timeframe.toUpperCase(), style: 'milestoneTimeframe' },
          { text: milestone.outcome, style: 'milestoneOutcome' },
          { text: milestone.focus, style: 'milestoneFocus' },
        ],
        border: [false, false, false, false],
      },
    ]],
  },
  layout: {
    hLineWidth: () => 1,
    vLineWidth: (index: number) => (index === 1 ? 1 : 0),
    hLineColor: () => '#EFD9D5',
    vLineColor: () => '#E46A6E',
    paddingLeft: () => 14,
    paddingRight: () => 14,
    paddingTop: () => 11,
    paddingBottom: () => 11,
  },
  margin: [0, 0, 0, 10],
});
```

Build `content` in this order:

```ts
content: [
  { text: 'ПЛАН ОБУЧЕНИЯ', style: 'documentTitle' },
  { text: plan.title, style: 'personalTitle' },
  { text: 'Ваш путь к уверенным знаниям и большим результатам', style: 'subtitle' },
  goalPanel(plan.objective, plan.encouragement),
  { text: 'ВАШИ ЭТАПЫ', style: 'sectionTitle' },
  ...plan.milestones.map(milestoneCard),
  closingBlock(plan.closing),
],
```

Use `#C71F25` for the goal-panel fill, white goal text, `#2E2020` for headings, `#604D46` for supporting text, pale `#FFF7F1` number circles/cells, and 9-13 pt card typography. Set `pageBreakBefore` only if required for a complete card; do not add milestone-count-based fixed margins.

- [ ] **Step 4: Run layout-definition tests**

Run: `npm.cmd test -- src/lib/pdfDefinition.test.ts`

Expected: PASS for template labels, personal fields, four milestones, repeated branding, A4 page size, and footer numbering.

- [ ] **Step 5: Commit the dynamic template layout**

Run:

```powershell
git add -- src/lib/pdfDefinition.ts src/lib/pdfDefinition.test.ts
git commit -m "feat: match learning plan PDF reference layout"
```

### Task 5: Render and verify single-page and multipage PDFs

**Files:**
- Temporary: `tmp/pdfs/generate-previews.mjs`
- Temporary: `tmp/pdfs/trust-plan-short.pdf`
- Temporary: `tmp/pdfs/trust-plan-long.pdf`
- Temporary: rendered PNGs under `tmp/pdfs/rendered/`
- Verify: all modified source and test files

**Interfaces:**
- Consumes: the completed `buildPlanPdfDefinition(plan, assets)` and the three bundled PNGs.
- Produces: visual QA evidence for a short plan and a deliberately long 6-stage plan; no committed preview artifacts.

- [ ] **Step 1: Load the bundled PDF runtime paths**

Use `codex_app__load_workspace_dependencies` and record the available Node.js, Poppler, and Python paths. Use the returned executables rather than installing duplicate dependencies.

- [ ] **Step 2: Mark the first PDF authoring operation exactly once**

Run before creating either preview:

```powershell
node container_tools/mark_artifact_operation_started.mjs --operation-kind create --expected-output-count 2 --output-format pdf
```

Expected: exit code 0. Do not run this marker again during the same implementation.

- [ ] **Step 3: Build two deterministic preview PDFs**

Create a temporary script that:

1. Bundles `src/lib/pdfDefinition.ts` to an ESM file under `tmp/pdfs/` using the Vite-provided esbuild binary.
2. Converts each project PNG to a `data:image/png;base64,` URL.
3. Registers the pdfmake Roboto VFS.
4. Generates `trust-plan-short.pdf` from three concise stages.
5. Generates `trust-plan-long.pdf` from six stages whose `outcome` and `focus` values contain two wrapped lines each.

Run: `node tmp/pdfs/generate-previews.mjs`

Expected: both PDFs exist and have non-zero sizes.

- [ ] **Step 4: Validate structure and render every page**

Run:

```powershell
pdfinfo tmp/pdfs/trust-plan-short.pdf
pdfinfo tmp/pdfs/trust-plan-long.pdf
pdftoppm -png tmp/pdfs/trust-plan-short.pdf tmp/pdfs/rendered/short
pdftoppm -png tmp/pdfs/trust-plan-long.pdf tmp/pdfs/rendered/long
```

Expected: the short sample is one page; the long sample is at least two pages; PNG count matches each PDF's `Pages` value.

- [ ] **Step 5: Inspect every rendered PNG**

Use `view_image` for every file under `tmp/pdfs/rendered/`. Require all of the following before proceeding:

- The mark and wordmark are visible and centred on every page.
- The top lattice, pale margin ornament, lotus, and red lower wave remain crop-safe.
- Goal text is readable against the red panel.
- Every milestone number, timeframe, outcome, and focus is inside its card.
- No card or closing block overlaps the footer artwork.
- The second page starts below the repeated header and shows the correct page number.
- Russian glyphs render normally with no black squares or substituted symbols.

If any check fails, return to Task 4, add a regression assertion where possible, update the layout, rerun the focused tests, and regenerate both previews.

- [ ] **Step 6: Run complete automated verification**

Run:

```powershell
npm.cmd test
npm.cmd run build
git diff --check
git status --short --branch
```

Expected: all tests pass, the production build succeeds, no whitespace errors are reported, and only the user's pre-existing root `assets/` plus temporary `tmp/` files remain untracked.

- [ ] **Step 7: Commit any visual-QA refinement**

If Task 4 required source changes during visual review, run:

```powershell
git add -- src/lib/pdfDefinition.ts src/lib/pdfDefinition.test.ts
git commit -m "fix: keep multipage PDF artwork clear"
```

If no source changes were required, do not create an empty commit. Keep preview files uncommitted.

### Task 6: Final review and GitHub-ready handoff

**Files:**
- Review: all commits after `codex/pre-template-pdf-integration`
- Preserve untracked: root `assets/` and `tmp/`

**Interfaces:**
- Consumes: verified implementation and rendered QA samples.
- Produces: a clean, push-ready local `main` containing the latest remote history and the approved PDF changes.

- [ ] **Step 1: Review the final diff and commit history**

Run:

```powershell
git log --oneline --decorate codex/pre-template-pdf-integration..HEAD
git diff --stat origin/main...HEAD
git diff --check origin/main...HEAD
```

Expected: history contains the merge, prompt correction, asset boundary, repeated page shell, and template content layout; diff checks pass.

- [ ] **Step 2: Re-run the critical verification commands immediately before completion**

Run:

```powershell
npm.cmd test
npm.cmd run build
```

Expected: both commands exit 0 in the final repository state.

- [ ] **Step 3: Report the result without pushing automatically**

Summarise the merged remote state, personalised prompt, repeated-page branding, short/multipage visual QA, test count, and build result. Include links to the modified source files and state that `git push origin main` is the remaining external publication action unless the user separately authorises it.
