# Full curriculum reference and prompt caching

## Goal

Make every generated learning plan follow Trust Education's complete weekly Chinese-language curriculum while preserving a formal, respectful Russian tone that addresses the learner as «Вы».

## Source of truth

The source workbook `план обучения.xlsx`, sheet `Распорядок дня`, is the curriculum authority. Its populated weeks 1–43 define the programme. Weeks 44–47 are blank and are not instructional content.

The server will store a normalized textual copy of every populated week in source code. The browser will never receive the curriculum file or its text.

## Curriculum principles preserved from the workbook

- Weeks 1–5: introduction/new units, Pinyin and tones, Chinese-character work, revision, phonetics, dictation and listening.
- Week 6: reading for units 1–5, test for units 1–5, error correction.
- Weeks 7–11: units 6–10 with the same learning/revision/phonetics/dictation/listening rhythm.
- Week 12: reading for units 5–10, test for units 5–10, error correction.
- Weeks 13–17: units 11–15 with the same rhythm.
- Week 18: reading for five units, cumulative test, error correction.
- Week 19: oral student presentation homework and activity/reserve time.
- Weeks 20–43: units 16–30, revision, phonetics, dictation/listening, activity/reserve lessons and regular reading/tests/error correction checkpoints exactly as listed in the workbook.

The normalized reference will retain each week and its listed activities, rather than only these summaries.

## Prompt design

`CURRICULUM_REFERENCE` is a static string that starts the system prompt and never changes between requests. The dynamic learner payload follows it in a separate user message.

The prompt will require the model to:

1. Address the learner only with formal «Вы» forms. Do not use «ты», «тебе», «твой», or informal imperatives.
2. Base milestones on the full curriculum, retaining its sequencing of units, review, phonetics, dictation, listening, reading, tests and error correction.
3. Adapt language and pace to the learner's age, starting level, goal and trial-lesson notes without inventing classes or guarantees outside the programme.
4. Return only the already-required JSON schema.

No learner notes are included in the static prefix. This keeps the repeated portion stable and protects each learner's details from being part of a shared reference.

## Caching and privacy

DeepSeek's context cache can only reuse an identical prefix. The function will therefore place the static curriculum and stable instructions first, followed by the per-learner data. The API remains stateless: caching improves cost and latency but is not permanent storage and may expire after inactivity.

The Excel workbook is used once during implementation to create the static server reference. It is not uploaded to the public site, sent to the browser, or committed as a downloaded artifact.

## Scroll correction

The modal shell will clip to its rounded border. A new inner content area will own vertical scrolling and reserve space for its scrollbar. Its scrollbar will remain inside the modal padding, so its rail and thumb never overlap or extend past the rounded card border. The close button remains in the modal shell.

## Verification

- Unit tests verify formal-tone prompt constraints and the presence of representative curriculum checkpoints.
- A UI test verifies the modal renders a dedicated inner scroll area.
- Full tests and production build must pass.
- Browser inspection confirms the scrollbar remains inside the rounded dialog and content can reach the PDF button.
