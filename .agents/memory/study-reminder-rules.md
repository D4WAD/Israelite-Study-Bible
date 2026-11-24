---
name: Study reminder rules
description: User-specified scheduling and completion behavior for the chronological study plan
---

Bible study reminders are for all users, at 9:00 AM and 7:00 PM in each user's local timezone. Marking today's study done stops reminders for that local day.

**Why:** The user specified these times, local timezones, all users, and the daily check-in completion rule.

**How to apply:** Keep daily check-ins separate from session completion. The uploaded chronological plan is self-paced; studying today must not automatically finish or advance a session. Phone push still requires a registered browser subscription and permission.

Premium and admin users may skip forward to a later study session.

**Why:** The user requested skip-forward access for these two roles. Skipping changes the study position, not completion, so it must not imply earlier readings were finished.

**How to apply:** Enforce eligibility on the server as well as in the interface. Reminders should use the saved study position, while daily check-ins remain independent.
