# Personalised Trust Education PDF design

## Goal

Turn each approved learning plan into a compact, branded PDF that feels personal, motivating and easy to scan after a trial lesson.

## Design read

This is a sales-support document for a learner and their family, with a contemporary Chinese educational-stationery language. It uses the Trust Education red brand, strong hierarchy and low visual density. The visual direction is an original interpretation of the supplied reference, not a copy of its editable placeholder layout.

## Visual direction

- One A4 portrait page where possible, with automatic continuation to a second page when a plan is longer.
- Pale ivory paper, dark charcoal typography and Trust Education red as the only strong accent.
- A thin Chinese lattice motif at the top, a restrained brush-wave and lotus decoration at the bottom, and only a faint pattern in outer margins.
- The supplied Trust Education logo appears in a clean header area on every page.
- Decorative elements stay outside the main reading column and never sit under body copy.
- The document does not use a separate cover page. The plan and its personal value are visible immediately.

## Personal content

The document must be generated from the existing per-request values: learner name, age, stated goal and trial-lesson notes. These values are sent only to the server-side DeepSeek function.

DeepSeek must return only the existing JSON schema, with the following content limits:

- `title`: 3-8 words, specific to the learner's direction.
- `objective`: one concise sentence focused on the learner's stated goal.
- `encouragement`: one warm sentence based on a strength or motivation from the notes.
- `milestones`: exactly three chronological results. Each has a short period, one result sentence and a short focus line with no more than three concrete practices.
- `closing`: one respectful, motivating sentence.

Every learner-facing phrase must use formal Russian `Вы` forms. The model must not use `ты`, `тебе`, `твой`, generic promises, prices or the word `клиент`.

## PDF structure

1. Trust Education logo and a small document label.
2. Personal title and a single-sentence goal in a red callout.
3. Three numbered result blocks. Each shows the time period, what the learner will be able to do and the focused practices.
4. One short closing sentence above the bottom decoration.

The labels in the visual chrome are stable, but all meaningful results, goals and encouragement are individual to the learner.

## Technical approach

- Add the supplied logo as a project asset and load it as a data URL only when a PDF is requested.
- Extend the PDF-definition builder to accept PDF image assets, define the page background, header/footer and structured blocks through pdfmake.
- Preserve the existing browser-only pdfmake font setup and file-name generation.
- Keep the complete curriculum reference as the first, static part of the DeepSeek prompt so repeated requests retain cache eligibility. Put all learner-specific content in the second user message.

## Verification

- Unit tests prove that the PDF definition contains its Trust Education image asset, goal callout and all three personal milestones.
- Unit tests prove the DeepSeek instruction enforces concise individual output and formal `Вы` address while retaining the curriculum reference.
- Generate a representative PDF, render every page to PNG and inspect margins, logo clarity, line wrapping, background contrast and continuation-page treatment.
- Run the full test suite and production build before deployment.
