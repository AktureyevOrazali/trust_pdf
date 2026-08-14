# Trust Education MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Netlify-hosted Trust Education landing page that generates, edits, and downloads a personal Russian-language learning-plan PDF.

**Architecture:** A Vite React app renders the centered Trust Education landing and opens a manager-only planning modal. A Netlify Function validates a request and calls DeepSeek with a JSON-only contract. The browser owns draft editing and PDF creation; no interview data is persisted.

**Tech Stack:** React, TypeScript, Vite, Vitest, Testing Library, Netlify Functions, DeepSeek OpenAI-compatible API, pdfmake.

## Global Constraints

- Public landing is a single centered hero with no top links and no duplicate top CTA.
- Use light colors with Trust red accents and `prefers-reduced-motion` support.
- Do not use the word «клиент» in visible copy.
- Use `DEEPSEEK_API_KEY` only in a Netlify Function.
- Do not persist interview text or plans.
- Generate a Cyrillic-capable PDF after manager edits.

---

## File Structure

- `package.json`: frontend, test, and build commands.
- `vite.config.ts`: Vite and Vitest configuration.
- `netlify.toml`: production build and function settings.
- `src/types/learningPlan.ts`: shared `LearningPlan`, `Milestone`, and request types.
- `src/lib/validation.ts`: client-side form validation.
- `src/lib/pdfDefinition.ts`: pure PDF document definition builder.
- `src/services/planApi.ts`: browser request to the Netlify Function.
- `src/components/Hero.tsx`: centered landing hero and sole CTA.
- `src/components/PlanForm.tsx`: planning input form.
- `src/components/PlanEditor.tsx`: editable result.
- `src/components/PlanModal.tsx`: workflow state and error/loading UI.
- `src/App.tsx`: app composition.
- `src/styles.css`: light red responsive style system and animations.
- `netlify/functions/generate-plan.ts`: protected DeepSeek call.
- `netlify/functions/learningPlanSchema.ts`: server-side JSON validation and normalization.
- `src/**/*.test.ts(x)`: unit and component tests.

## Task 1: Bootstrap and shared plan contract

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `netlify.toml`
- Create: `src/types/learningPlan.ts`
- Test: `src/types/learningPlan.test.ts`

- [ ] Write a failing contract test requiring exactly three milestones and non-empty plan fields.

```ts
import { isLearningPlan } from './learningPlan';

test('accepts a complete three-milestone plan', () => {
  expect(isLearningPlan({ title: 'Путь Алины', objective: 'HSK 4', encouragement: 'Цель достижима.', milestones: [{ timeframe: '2 месяца', outcome: 'Диалог', focus: 'Речь' }, { timeframe: '6 месяцев', outcome: 'HSK 3', focus: 'Грамматика' }, { timeframe: '12 месяцев', outcome: 'HSK 4', focus: 'Подготовка' }], closing: 'Trust Education рядом.' })).toBe(true);
});
```

- [ ] Run `npm test -- src/types/learningPlan.test.ts` and verify the test fails because the module is absent.
- [ ] Add the `LearningPlan` and `Milestone` types plus a minimal `isLearningPlan(value: unknown): value is LearningPlan` guard.
- [ ] Run the same test and verify it passes.
- [ ] Commit the bootstrap and contract.

## Task 2: Form validation and centered landing

**Files:**
- Create: `src/lib/validation.ts`, `src/lib/validation.test.ts`
- Create: `src/components/Hero.tsx`, `src/components/PlanForm.tsx`
- Create: `src/App.tsx`, `src/main.tsx`, `src/styles.css`
- Test: `src/components/Hero.test.tsx`, `src/components/PlanForm.test.tsx`

- [ ] Write a failing validation test requiring an entered student name and at least 20 non-whitespace characters of interview text.

```ts
import { validatePlanRequest } from './validation';

test('rejects an empty interview text', () => {
  expect(validatePlanRequest({ studentName: 'Алина', goal: '', interviewText: '   ' })).toEqual({ interviewText: 'Добавьте текст собеседования.' });
});
```

- [ ] Run `npm test -- src/lib/validation.test.ts` and verify it fails because the validator is absent.
- [ ] Add the minimal validator and run the test until it passes.
- [ ] Write failing component tests proving the hero contains only one «Составить план обучения» CTA and that the form remains hidden until it is clicked.
- [ ] Implement the centered hero, animated modal opening, accessible close control, and form error display. Use only light surfaces, Trust red accent, and reduced-motion fallback.
- [ ] Run `npm test -- src/components/Hero.test.tsx src/components/PlanForm.test.tsx` and verify it passes.
- [ ] Commit landing and form behavior.

## Task 3: DeepSeek plan generation function

**Files:**
- Create: `netlify/functions/learningPlanSchema.ts`, `netlify/functions/learningPlanSchema.test.ts`
- Create: `netlify/functions/generate-plan.ts`, `netlify/functions/generate-plan.test.ts`
- Create: `src/services/planApi.ts`

- [ ] Write a failing schema test that rejects a DeepSeek response with fewer than three milestones.

```ts
import { normalizeLearningPlan } from './learningPlanSchema';

test('rejects a model response with only two milestones', () => {
  expect(() => normalizeLearningPlan({ title: 'План', objective: 'Цель', encouragement: 'Текст', milestones: [{}, {}], closing: 'Текст' })).toThrow('План должен содержать три этапа.');
});
```

- [ ] Run `npm test -- netlify/functions/learningPlanSchema.test.ts` and verify it fails because the normalizer is absent.
- [ ] Implement `normalizeLearningPlan` with explicit field checks and the exact three-milestone requirement; run the test until it passes.
- [ ] Write failing function tests for a missing API key and a valid mocked DeepSeek JSON response.
- [ ] Implement `POST /.netlify/functions/generate-plan`: validate request, use `DEEPSEEK_API_KEY`, call `https://api.deepseek.com/chat/completions` with `deepseek-v4-flash`, request JSON only, normalize it, and return `{ plan }`.
- [ ] Add `planApi.generatePlan(request)` that maps non-2xx server responses to readable Russian errors.
- [ ] Run all function tests and verify they pass.
- [ ] Commit function and API client.

## Task 4: Editable plan and PDF download

**Files:**
- Create: `src/lib/pdfDefinition.ts`, `src/lib/pdfDefinition.test.ts`
- Create: `src/components/PlanEditor.tsx`, `src/components/PlanEditor.test.tsx`
- Modify: `src/components/PlanForm.tsx`, `src/components/PlanModal.tsx`

- [ ] Write a failing PDF definition test checking the student's title and all three milestone outcomes are present in the generated document content.

```ts
import { buildPlanPdfDefinition } from './pdfDefinition';

test('includes all milestone outcomes in the PDF definition', () => {
  const definition = buildPlanPdfDefinition(planFixture);
  expect(JSON.stringify(definition)).toContain('Диалог');
  expect(JSON.stringify(definition)).toContain('HSK 3');
  expect(JSON.stringify(definition)).toContain('HSK 4');
});
```

- [ ] Run `npm test -- src/lib/pdfDefinition.test.ts` and verify it fails because the builder is absent.
- [ ] Implement the smallest Cyrillic-safe pdfmake document-definition builder and run the test until it passes.
- [ ] Write a failing PlanEditor test showing a changed objective field before download.
- [ ] Implement editable title, objective, encouragement, milestone, and closing fields, plus a «Скачать PDF» button using pdfmake's embedded Roboto fonts.
- [ ] Connect form submission to `planApi.generatePlan`, with loading and retryable error state.
- [ ] Run the editor and complete app tests; verify they pass.
- [ ] Commit editor and PDF flow.

## Task 5: Netlify deployment documentation and verification

**Files:**
- Create: `.env.example`, `README.md`
- Modify: `netlify.toml`, `package.json`

- [ ] Write a failing configuration test or script asserting `npm run build` produces `dist` and the function path is `netlify/functions`.
- [ ] Run the test or script and verify it fails before configuration exists.
- [ ] Add `.env.example` with only `DEEPSEEK_API_KEY=` and README instructions for Netlify environment configuration, local development, testing, and build.
- [ ] Run `npm test`, `npm run build`, and `npx netlify dev` smoke check; verify each succeeds or report any missing user credential as an external prerequisite.
- [ ] Commit deployment documentation and configuration.

## Self-Review

- Scope coverage: Task 2 implements the landing requirement; Task 3 implements protected DeepSeek generation; Task 4 implements editing and PDF; Task 5 implements Netlify handoff.
- Placeholder scan: no task defers validation, error states, PDF Cyrillic support, or tests.
- Type consistency: `LearningPlan` is the shared return contract for the server normalizer, API client, editor, and PDF builder.
