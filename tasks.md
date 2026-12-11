# tasks.md: small steps in order

Eight tasks for version 1, plus two for the client change. Each one names its rule numbers and how to check it. Tick a task only after its check passes.

- [x] **Task 1 (R7a, R7b) — file: logic.js.** Add `createClinic(savedData)` with the `limit` and `tokens` checks, a deep copy, and `getTokens()`. Bad or missing data means an empty clinic with limit 20.
  Check: `createClinic().getTokens()` is `[]`. A valid saved token comes back. `limit: 3` is accepted. A bad status, a repeated token number, or `limit: 0` gives an empty clinic. Tests still show 0 of 8, because `book` does not exist yet.

- [x] **Task 2 (R1, R1a, R1b, R1c, R2, R2a) — file: logic.js.** Add `book({ name, phone })`: name and phone checks, next token number, and the waiting-phone duplicate check.
  Check: tests T1, T2 and T3 pass (**3 of 8**). In the console, a name with no letter is refused, a 3-digit phone is refused, and the same phone twice is refused with a clear message.

- [x] **Task 3 (R3, R3a) — file: logic.js.** Add the limit count (waiting + called) and refuse a booking at the limit.
  Check: T4 passes (**4 of 8**). With `limit: 3`, the fourth booking is refused and the list still has 3 tokens.

- [x] **Task 4 (R4, R4b) — file: logic.js.** Add `cancel(token)`: only a waiting token can be cancelled, unknown numbers refused, the record stays as cancelled.
  Check: T5 and T6 pass (**6 of 8**). Cancelling the same token twice is refused, and cancelling a called token is refused with the status unchanged.

- [x] **Task 5 (R5, R5a) — file: logic.js.** Add `callNext()`: lowest waiting token, refused when nobody is waiting.
  Check: T7 and T8 pass (**8 of 8**). Calling next twice gives the two lowest waiting numbers, and a cancelled number is skipped.

- [x] **Task 6 (R1a, R6a, R7, R7a) — files: index.html, content.js, ui.js.** Build the page: Tailwind, the booking form with the 11-digit phone rule, the token list with the three status badges, three message slots, load/save, "No tokens yet.".
  Check: booking Ahmed and Sara shows tokens 1 and 2 as waiting. A 10-digit phone is refused under the form. A refresh keeps both tokens. Tests still show 8 of 8.

- [x] **Task 7 (R4, R4a, R4b, R6a) — files: index.html, content.js, ui.js.** Add a Cancel button only on waiting rows, the confirmation dialog (Keep / Cancel token, Escape closes), saving and the list message.
  Check: cancelling token 2 asks first; Keep changes nothing and shows no message; Cancel token marks it cancelled, says so under the list, and a refresh keeps it cancelled. A called row has no Cancel button. Tests still 8 of 8.

- [x] **Task 8 (R5, R5a, R6a) — files: index.html, content.js, ui.js.** Add the Call next button, the "Now serving" line, the called-row highlight, and the refusal when nobody is waiting.
  Check: Call next picks the lowest waiting token, the line says "Now serving token 1", and the row is marked called. Calling again moves to the next waiting token. With none waiting, the call slot shows a message and the list does not change. The line still shows the right token after a refresh. Tests still 8 of 8.

---

After Task 8: open index.html and use the app like the desk would, refresh, then commit "2 Version 1". Tasks 9 and 10 add the client change (R8, R8a).

## Client change tasks

- [x] **Task 9 (R8) — files: logic.js, tests.js.** Add `markNoShow(token)`: only a called token can be marked, unknown and non-called tokens are refused, the record stays as cancelled. Add T9 and T10 at the bottom of tests.js.
  Check: T9 and T10 pass (**10 of 10**). In the console, marking a waiting token as a no-show is refused and the status stays waiting. A no-show frees a place under the limit.

- [ ] **Task 10 (R8, R8a, R6a) — files: index.html, content.js, ui.js.** Add a No-show button only on called rows, the confirmation dialog (Keep / Mark no-show, Escape closes), saving and the list message.
  Check: marking a called token asks first; Keep changes nothing and shows no message; Mark no-show cancels it, says so under the list, and a refresh keeps it cancelled. A waiting or cancelled row has no No-show button. Tests still 10 of 10.

---

## Rule coverage

| Rule | Tasks |
|---|---|
| R1 | 2, 6 |
| R1a | 2, 6 |
| R1b | 2 |
| R1c | 2, 4, 6 |
| R2, R2a | 2 |
| R3, R3a | 3 |
| R4 | 4, 7 |
| R4a | 7 |
| R4b | 4, 7 |
| R5 | 5, 8 |
| R5a | 5, 8 |
| R6 | 2, 3, 4, 5, 6, 7, 8, 9, 10 |
| R6a | 6, 7, 8, 10 |
| R7 | 6 |
| R7a | 1, 6 |
| R7b | 1, 6 |
| R8 | 9, 10 |
| R8a | 10 |
