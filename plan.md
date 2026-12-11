# plan.md: HOW we will build it

## Files
(What does each file do?)

| File | Job |
|---|---|
| index.html | The page. Tailwind CDN link, then three script tags in order: content.js, logic.js, ui.js. Holds the booking form (name, phone), a Call next button with the "Now serving" line, the token list, three message slots, and two dialogs (cancel and no-show) that stay hidden until they are used. No text written by hand, only keys into content.js. |
| content.js | One object with the static text: headings, labels, buttons (Book, Cancel, Call next, Keep, Cancel token), column titles, status words, placeholders, success messages, "No tokens yet.", "None yet". It does **not** hold refusal text: refusals are printed exactly as logic.js returns them (AGENTS.md). |
| logic.js | The rules only. No page, no localStorage, no content.js. Returns `{ ok: true, ... }` or `{ ok: false, error: "plain English" }`. Holds the phone, name, limit and status checks so they can be tested. |
| ui.js | Reads the form, calls logic.js, draws the list and the Now serving line, opens the cancel dialog, writes messages into the right slot, and saves/loads localStorage under the key `clinic-tokens-v1`. Enforces the 11-digit phone (R1a). |
| test-tool.js, tests.html, tests.js | Given files. Not touched. T1 to T8 stay as they are; T9 and T10 are added at the bottom after the client change. |

Why logic.js never reads content.js: `tests.html` loads only test-tool.js, logic.js and tests.js. If logic.js needed content.js, every test would crash.

## Data
(What do we save, and what does it look like?)

One localStorage key, `clinic-tokens-v1` (R7a). Nothing else is stored:

    {
      version: 1,
      limit: 20,
      tokens: [
        { token: 1, name: "Ahmed", phone: "0300-1", status: "waiting" },
        { token: 2, name: "Sara", phone: "0300-2", status: "called" },
        { token: 3, name: "Bilal", phone: "0300-3", status: "cancelled" }
      ]
    }

- `status` is exactly `"waiting"`, `"called"` or `"cancelled"`.
- No counter is saved. The next token number is the highest `token` plus 1 (R1c). The limit count is worked out from the statuses every time (R3a).
- `phone` is saved as typed, trimmed, but every comparison uses its digits only (R1a).
- On load: `JSON.parse` inside try/catch, then the page checks `version === 1` and hands `{ limit, tokens }` to `createClinic`. Anything damaged or from another version means `createClinic()` and an empty page (R7b).
- On every accepted action: `save()` writes `{ version: 1, limit: 20, tokens: getTokens() }` back to the key.
- The token waiting for a cancel confirmation (`pendingCancel`) is memory only. Nothing changes until "Cancel token" is pressed (R4a).
- The "Now serving" number is not saved either: it is the highest token with status `"called"` (R5a).

## Functions
(Which function follows which rule?)

| Function | Rules | What it does |
|---|---|---|
| `normalizePhone(value)` | R1a | Digits only: removes spaces and dashes. Used by the duplicate check and by the patient lookup, so a saved phone is found however it is typed. |
| `isNameText(text)` | R1b | Trimmed, at least 1 letter; digits are allowed when a letter is present. |
| `isStatus(value)` | R7a | True only for "waiting", "called" or "cancelled". |
| `createClinic(savedData)` | R7b | Returns the object of functions. `limit` defaults to 20 and must be a whole number of 1 or more; `tokens` must be an array of `{ token: whole number > 0, name: string, phone: string, status: valid }` with no repeated token numbers. Any bad part means start empty. Always deep-copies. |
| `nextTokenNumber()` | R1c | Highest saved token + 1, or 1 when the list is empty. |
| `countTaken()` | R3a | How many tokens are waiting or called. Cancelled tokens are not counted. |
| `book({ name, phone })` | R1, R1a, R1b, R2, R2a, R3, R3a | Trims name and phone. Refuses a bad name, a phone under 5 digits, a phone that already has a waiting token, or a full clinic. Otherwise pushes `{ token: nextTokenNumber(), name, phone, status: "waiting" }` and returns `{ ok: true, token }`. |
| `cancel(token)` | R4, R4b | Finds the token by number. Refuses an unknown number and any status other than waiting. Otherwise sets the status to "cancelled" and returns `{ ok: true }`. |
| `markNoShow(token)` | R8 | Finds the token by number. Refuses an unknown number and any status other than called. Otherwise sets the status to "cancelled" and returns `{ ok: true }`. |
| `callNext()` | R5, R5a | Finds the waiting token with the lowest number. Refuses when none is waiting. Otherwise sets it to "called" and returns `{ ok: true, token }`. |
| `getTokens()` | R7a | A deep copy of the token list, so nothing outside can change the saved data by reference. |

| Page function (ui.js) | Rules | What it does |
|---|---|---|
| `render()` | R1, R2, R3, R4, R5a, R8a | Rebuilds the list (token, name, phone, status) in token order, with a Cancel button only on waiting rows and a No-show button only on called rows, sets the Now serving line from the highest called token, and shows "No tokens yet." when empty. Uses `textContent`, never `innerHTML`, for saved values. Shows waiting/called/cancelled as three different badges. |
| `buildActionCell(token)` | R4, R8a | A Cancel button when the status is waiting, a No-show button when the status is called; otherwise an empty cell, so the columns stay aligned. |
| `openCancelDialog(token)` / `closeCancelDialog()` | R4a | Fills the dialog with "Token 2" and the patient name, remembers the token in `pendingCancel`, shows the dialog and focuses Keep. Closing hides it and clears `pendingCancel`. |
| `cancelToken(token)` | R4, R4a, R6a | Runs only after confirmation. Refuses with the logic.js error if it is no longer waiting; otherwise saves, redraws, closes the dialog and shows the confirmation in the list slot. |
| `openNoShowDialog(token)` / `closeNoShowDialog()` | R8a | Fills the dialog with "Token 2" and the patient name, remembers the token in `pendingNoShow`, shows the dialog and focuses Keep. Closing hides it and clears `pendingNoShow`. |
| `markTokenNoShow(token)` | R8, R8a, R6a | Runs only after confirmation. Refuses with the logic.js error if it is not called; otherwise saves, redraws, closes the dialog and shows the confirmation in the list slot. |
| `callNextPatient()` | R5, R5a, R6a | Calls `callNext`, saves, redraws, and shows "Now serving token 3." in the call slot, or the refusal when nobody is waiting. |
| `showMessage(slotName, text, isError)` | R6a | Clears all three slots (booking, call, list), then writes into the slot that was used. Errors come from `result.error` exactly as returned. Success text comes from content.js. |
| `save()` / `load()` | R7a, R7b | `save()` writes the shape above; `load()` parses with try/catch, checks `version`, and hands `{ limit, tokens }` to `createClinic`. |
| `pendingCancel` | R4a | The token the cancel dialog is asking about. Memory only, cleared on close and on refresh. |
| `pendingNoShow` | R8a | The token the no-show dialog is asking about. Memory only, cleared on close and on refresh. |

Every rule from R1 to R8a appears in these tables at least once.

## How we will test
- Open `tests.html` in the browser, or run the Node runner. It must show **8 of 8 tests passed** at the end of version 1. No build, no server, no install.
- Re-open the tests after every task, so a logic change can never quietly break an old test.
- Manual checks are listed task by task in tasks.md, with the rule number and what to look at.
- Refresh the page after each manual step to prove R7 (data survives).
- After the client change: T9 and T10 are added at the bottom of tests.js, then the page must show **10 of 10**.
- Final check: book a few tokens, cancel one (Keep once, then Cancel token), call next twice, mark one called token as a no-show (Keep once, then Mark no-show), refresh, and confirm the list, statuses and Now serving line are still right.
