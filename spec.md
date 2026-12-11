# spec.md: WHAT we are building

## Goal
A small clinic's front desk. Patients crowd the desk and argue about their turn. This page gives every patient a token number, calls the next patient in order, and shows which tokens are waiting, called or cancelled. Nobody argues about whose turn it is, and the desk never loses count.

## Features
- Book a token with the patient's name and phone
- Cancel a waiting token, after asking first
- Mark a called patient as a no-show, after asking first
- Call the next patient
- Show every token with its status: waiting, called or cancelled
- Show which token is now being served

## Rules
- R1: A booking needs a name and a phone number. Tokens start at 1 and go up by 1.
- R1a: The phone is how a patient is recognised. The page accepts only digits, spaces and dashes, and the phone must be exactly 11 digits, like 03001234567. logic.js only demands 5 digits or more, because the given tests use short phones like "0300-1" and tests.js may not be changed. Compare digits only, so "0300-1" and "0300 1" are the same patient. Save the phone as typed, trimmed.
- R1b: The name is trimmed and needs at least 1 letter. Digits are allowed when a letter is present, because the given tests use names like "Patient 1".
- R1c: The next token number is the highest token in the list plus 1. The first booking is 1. Called and cancelled tokens keep their numbers, so a number is never given twice. No separate counter is saved; the number is worked out from the list.
- R2: One phone number cannot have two waiting tokens. After a token is called or cancelled, the same patient can book again.
- R2a: The duplicate check compares digits only (R1a) and looks only at waiting tokens. A called or cancelled token with the same phone does not block a new booking.
- R3: The daily limit is 20 patients. Cancelled tokens do not count. Called tokens do count.
- R3a: A booking is refused when waiting plus called tokens are already at the limit. Cancelled tokens are ignored, so cancelling frees a place. The page uses 20 and has no field to change it, but `createClinic({ limit })` accepts a smaller limit for the tests.
- R4: Only a waiting token can be cancelled. A cancelled number is never used again.
- R4a: Cancel asks first, with a small dialog that names the token and the patient, and has a Keep button and a Cancel token button. Keep, or the Escape key, closes the dialog, changes nothing and shows no message. Only Cancel token cancels.
- R4b: Cancelling a called token, an unknown token, or a token that is already cancelled is refused with a message. A cancelled token stays in the list with status cancelled; it is never removed.
- R5: "Call next" picks the lowest waiting token and marks it called.
- R5a: If no token is waiting, the call is refused with a message. A called or cancelled token is never picked again. The page shows a "Now serving" line with the highest called token number, and "None yet" before the first call.
- R6: If something is refused, or nobody is waiting, nothing changes and the page shows a clear message.
- R6a: There are three message slots: one under the booking form, one beside the Call next button, one under the list. A refusal appears in the slot of the action that was used and stays until the next action. A successful action shows a short confirmation in the same slot. A refused booking keeps the typed name and phone; a successful booking clears the form. Keep or Escape in the cancel dialog is not a refusal and shows no message.
- R7: The data is still there after refreshing the page.
- R7a: All data is saved under one localStorage key, "clinic-tokens-v1", shaped like this:
  `{ version: 1, limit: 20, tokens: [ { token, name, phone, status } ] }`
  where `status` is "waiting", "called" or "cancelled".
- R7b: On the first open nothing is saved yet, so the list is empty and "Now serving" says "None yet". On every normal open the saved tokens are loaded and shown (that is R7). Only if the saved data is damaged or from another version is it thrown away and the app starts empty, so the desk never sees a technical error.
- R8: Only a called token can be marked as a no-show. It becomes cancelled, so it no longer counts toward the daily limit (R3a) and its number is never reused (R4). Marking a waiting, cancelled or unknown token is refused with a message.
- R8a: A No-show button appears only on called rows. It asks first, with a small dialog that names the token and the patient, and has a Keep button and a Mark no-show button. Keep, or the Escape key, closes the dialog, changes nothing and shows no message. Only Mark no-show marks it, and the confirmation appears in the list message slot (R6a).

## Edge cases
(What can go wrong? What should the app do then?)
- Name is empty, only spaces, or has no letter: refused, message under the booking form.
- Phone has letters or symbols, is shorter than 11 digits in the page, or shorter than 5 digits in logic.js: refused.
- The same phone already has a waiting token: refused (R2).
- The limit is reached (waiting + called): refused, nothing is added (R3a).
- Cancel a called token: refused, the status stays called (R4b).
- Cancel a number that does not exist: refused, nothing changes (R4b).
- Cancel a token that is already cancelled: refused, the status stays cancelled.
- Keep or Escape in the cancel dialog: nothing is cancelled, no message.
- Mark a waiting token as a no-show: refused, the status stays waiting (R8).
- Mark a token that is already cancelled as a no-show: refused, the status stays cancelled.
- Mark a number that does not exist as a no-show: refused, nothing changes.
- Keep or Escape in the no-show dialog: nothing is marked, no message.
- After a no-show the same phone can book again and the freed place can be taken (R2a, R3a).
- Call next while nobody is waiting: refused with a message, the list is unchanged (R5a).
- A cancelled token's number is not reused: after tokens 1 to 3 exist and 2 is cancelled, the next booking is 4 (R1c, R4).
- Refresh while typing: typed values are lost, saved tokens are not.
- Saved data is damaged or from another version: start empty (R7b).

## Not included
(What are we NOT building?)
- Login, accounts, SMS or WhatsApp messages.
- Automatic new day, or a reset at midnight. This version is for one day only.
- Editing a booking (name or phone) after it is made.
- Deleting a token, or hiding cancelled tokens from the list.
- More than one clinic, doctor or room.
- Printing, reports, estimated waiting time, or a sound announcement.

## Change log
- Version 1 (2026-12-10): first version, R1 to R7 written from client-brief.md.
- Version 2 (2026-12-11): R1b changed to allow digits when the name has a letter, so the given tests (names like "Patient 1") can pass unchanged.
- Version 3 (2026-12-11): client change added R8 and R8a (mark a called patient as a no-show), with new tests T9 and T10.
