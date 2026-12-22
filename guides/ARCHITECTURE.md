# Architecture and scoring

![LeadOS architecture showing separate browser, manual and webhook paths](architecture.svg)

## Three execution paths

- The offline React app uses the shared engine and local storage. There is no outbound data connection. It commits the local record at submission and animates the steps. Skipping the animation preserves the record.
- The n8n manual trigger supplies a fixed fictional payload. It exercises normalization, qualification, template preparation and follow-up calculation, then exits before all Google and model nodes.
- The authenticated POST path strips transport metadata and forces live routing independently of the request body. Invalid requests stop before Sheets. The lookup checks both request ID and normalized email. A clear request proceeds to the shared rules, optional model, reservation, draft creation and a Hot-only alert queue. The final lead row records the Gmail draft ID and review state.

The browser visualizes an internal flag before draft review. The n8n workflow writes the team queue after confirming a draft ID so a reviewer has something to open. The in-browser approval record is independent of Gmail. The export calculates a due timestamp and leaves reminder delivery to a future scheduler.

## Priority rubric

| Factor | Values and points |
| --- | --- |
| Budget | At least the target 30, at least half 20, other positive amount 8, absent or zero 0. Default target is USD 5,000. |
| Service | Specific service 15, general information 0 |
| Urgency | Urgent 20, standard 10, exploring 0 |
| Timeline | Three days 20, two weeks 16, 30 days 12, later 5, undecided 0 |
| Fit | Service on the team’s configured list 15, otherwise 0 |

Hot begins at 80 and suggests one hour. Warm begins at 40 and suggests 24 hours. Cold suggests 72 hours. These are review intervals. The score has no probabilistic interpretation. A manual override changes queue priority and suggested timing. Previously scheduled reminders remain in place until the user changes them.

## Trust and data

The UI stores fictional state on one device. Changes across tabs can overwrite each other. Email is the demo’s contact key. Reusing it with a new request requires review. A real CRM should distinguish contact identity from the request ID and support separate inquiries from the same person.

The model receives service, urgency, timeline and free text only if enabled. Free text can still contain personal information. The model cannot set priority, recipients, review state or delivery. Strict output selection limits the fields accepted from the model. A reviewer still needs to check the substance and any suggested commitments.

The Sheets mapping uses raw cell values. For downstream CSV exports apply spreadsheet-safe escaping before opening user-supplied cells in another tool. For concurrent traffic, replace spreadsheet-based reservation with a database unique constraint, transaction and durable job queue. Store external IDs and reconcile uncertain writes before retrying.