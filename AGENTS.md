# AGENTS.md: rules for AI in this project

## How we work
- Read spec.md, plan.md and tasks.md before any work.
- Do not write app code until these three files are filled in.
- Do one task at a time. Stop after each task so I can check it.
- If a rule is missing or unclear, ask me. Do not guess.
- When a rule changes, update spec.md, plan.md and tasks.md before the code.

## Tech rules
- Use only HTML, CSS and JavaScript. Do not install anything. No build step.
- index.html: the page. Create ui.js for the buttons and for saving data with localStorage.
- content.js: all user-facing text (headings, labels, buttons, messages) in one object. No text anywhere else.
- logic.js: the rules only. It must not touch the page or localStorage.
- Load the files with normal script tags, not type="module", in this order: content.js, logic.js, ui.js.
- Style with Tailwind utility classes in index.html, loaded from its CDN link. No npm, no config file, no separate CSS file, no inline `<style>` block.
- Do not change test-tool.js, tests.html or the given tests T1 to T8 in tests.js.

## Function names in logic.js (the tests use these names)
- `createClinic({ limit, tokens })` returns an object with the functions below. Both are optional. The normal limit is 20. `tokens` is saved data.
- `book({ name, phone })` returns `{ ok: true, token: 1 }`
- `cancel(token)` returns `{ ok: true }`
- `callNext()` returns `{ ok: true, token: 1 }`
- `getTokens()` returns a list like `[{ token: 1, name, phone, status: "waiting" }]`
- Status is "waiting", "called" or "cancelled"
- When something is refused, return `{ ok: false, error: "clear message" }`

## My rules (my own, 5)
- Keep all user-facing text in one strings file, content.js. Do not hardcode text in index.html, ui.js or logic.js (logic.js error messages are the one exception, see Tech rules).
- Before starting a task say which files you will change. After finishing, list what changed and how I can check it.
- Change only the files the task needs. Do not rename, reformat or refactor code I did not ask about.
- Do not add a new file, library or tool without asking me first.
- Ask me about anything you are unsure about instead of guessing.
