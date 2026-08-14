# Curriculum-aware DeepSeek prompt and contained modal scroll Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make formal «Вы»-addressed AI plans follow Trust Education's full weekly programme and keep the editor scrollbar inside the dialog.

**Architecture:** A server-only TypeScript constant holds all populated worksheet rows. It is the stable first section of the DeepSeek system message; learner data stays in the later user message. The modal shell clips its own rounded border and an inner child owns scrolling.

**Tech Stack:** React 19, TypeScript, Vitest, Netlify Functions, DeepSeek Chat Completions.

## Global Constraints

- Keep the API key and full curriculum out of the browser.
- Preserve the JSON plan schema and three milestones.
- Use formal «Вы» only; never «ты», «тебе», «твой».
- Keep the static curriculum first in every system prompt for context-cache eligibility.
- Keep auto-growing textareas and the existing red rounded design.

### Task 1: Server-only curriculum reference

**Files:** Create `netlify/functions/curriculum.ts`; create `tests/netlify/curriculum.test.ts`.

- [ ] Write the failing test:

```ts
import { CURRICULUM_REFERENCE } from '../../netlify/functions/curriculum';

it('contains the programme checkpoints', () => {
  expect(CURRICULUM_REFERENCE).toContain('1 неделя');
  expect(CURRICULUM_REFERENCE).toContain('6 неделя');
  expect(CURRICULUM_REFERENCE).toContain('19 неделя');
  expect(CURRICULUM_REFERENCE).toContain('43 неделя');
  expect(CURRICULUM_REFERENCE).toContain('работа над ошибками');
});
```

- [ ] Run `npm.cmd test -- tests/netlify/curriculum.test.ts`; expect failure because the module does not exist.
- [ ] Implement `CURRICULUM_REFERENCE` as an immutable template literal containing every populated source row for weeks 1–43: units 1–30, Pinyin/tones, Chinese-character practice, revision/phonetics, dictation/listening, reading, tests, error correction and activity/reserve entries. Do not include blank weeks 44–47.
- [ ] Run the focused test; expect pass.
- [ ] Commit with `git add netlify/functions/curriculum.ts tests/netlify/curriculum.test.ts` and `git commit -m "feat: add Trust Education curriculum reference"`.

### Task 2: Formal, curriculum-aware system prompt

**Files:** Modify `netlify/functions/generate-plan.ts`; modify `tests/netlify/generate-plan.test.ts`.

- [ ] Write the failing assertion:

```ts
import { SYSTEM_PROMPT } from '../../netlify/functions/generate-plan';

expect(SYSTEM_PROMPT).toContain('только на «Вы»');
expect(SYSTEM_PROMPT).toContain('Не используй «ты», «тебе», «твой»');
expect(SYSTEM_PROMPT).toContain('1 неделя');
expect(SYSTEM_PROMPT).toContain('43 неделя');
```

- [ ] Run `npm.cmd test -- tests/netlify/generate-plan.test.ts`; expect failure because `SYSTEM_PROMPT` is absent.
- [ ] Import `CURRICULUM_REFERENCE`, export `SYSTEM_PROMPT`, put the curriculum first, then require Russian JSON-only output, three milestones based on programme sequence, formal «Вы» address, and no invented guarantees, pricing or word «клиент».
- [ ] Preserve request order: stable `SYSTEM_PROMPT` as system message first, dynamic name/age/goal/notes as user message second.
- [ ] Run focused tests; expect pass. Commit with message `feat: ground DeepSeek plans in curriculum`.

### Task 3: Inner dialog scroll container

**Files:** Modify `src/components/PlanModal.tsx`, `src/components/PlanModal.test.tsx`, `src/styles.css`.

- [ ] Write the failing UI assertion:

```tsx
render(<PlanModal isOpen onClose={() => undefined} />);
expect(document.querySelector('.plan-modal__scroll')).toBeInTheDocument();
```

- [ ] Run `npm.cmd test -- src/components/PlanModal.test.tsx`; expect failure because the inner scroll container is absent.
- [ ] Keep the close button in `.plan-modal`; wrap the form/editor conditional in `<div className="plan-modal__scroll">`.
- [ ] Change CSS: `.plan-modal { overflow: hidden; padding: 0; }`; `.plan-modal__scroll { max-height: calc(100vh - 40px); overflow-y: auto; padding: 42px 30px 42px 42px; scrollbar-gutter: stable; }`; give only `.plan-modal__scroll` an 8px, rounded red scrollbar track with 16px vertical margin. Mirror its padding in the mobile media query.
- [ ] Run focused test; expect pass. Commit with `fix: contain modal scrollbar`.

### Task 4: Final verification and documentation

**Files:** Modify `README.md`.

- [ ] Add a short note that `netlify/functions/curriculum.ts` is server-only and acts as the stable cacheable prefix; learner data follows it and is not part of the curriculum reference.
- [ ] Run `npm.cmd test`; expect all tests to pass.
- [ ] Run `npm.cmd run build`; expect `dist/` output without TypeScript errors.
- [ ] Open a long plan locally, scroll to the PDF button, and confirm the rail remains inside the rounded dialog.
- [ ] Commit documentation and push the finished branch.
