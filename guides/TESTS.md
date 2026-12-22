# Verification record

**22 December 2026 · Isolated local workspace**

## Observed results

| Check | Result | Scope |
| --- | --- | --- |
| TypeScript and production build | Pass | Node 24.13.1, React 18.3.1, TypeScript 5.9.3, Tailwind 3.4.19 and esbuild 0.21.5. The generated HTML embeds the app, styles and font. |
| Local server | Pass in the same process | HTTP 200 for the generated page. The separate browser preview could not reach the server. |
| Core checks | 8 passed | Seed validity, thresholds, budget bands, service fit, missing information, invalid input, duplicate matching, workflow graph, template fallback, optional structured output and replay decisions. |
| Built HTML interaction test | Pass in jsdom 23.0.1 | Tour, scenarios, custom inquiry, invalid name, scoring, draft editing, approval, note, owner, contact status, override, reminder, history, repeat, filters, dashboard, workflow, settings and reset. Dialog and scrolling methods are simulated. |
| Import | Pass | Imported the inactive 25-node JSON into a separate n8n 2.50.9 test database. The existing user profile was not used. |
| Manual n8n execution | Pass | Marketing used the delivered export. The other three used isolated copies with their fixture substituted. Each reached Test result with template analysis and zero external writes. |
| Real Google, Gemini or authenticated webhook requests | Untested | No account credentials were supplied. No emails were sent. |
| Visual layout, screen readers and clipboard permission | Unverified | The preview timed out and the browser could not open local files. Narrow and wide CSS layouts are included. jsdom does not render pixels. |
| Fresh online installation | Unverified | The npm registry was unavailable during the local test. Installed local dependencies supplied the build. |

## Scenario evidence

| JSON body | Expected at default rules | n8n result | Suggested follow-up |
| --- | --- | --- | --- |
| buyer.json | Hot | 100 · Hot | 1 hour |
| agency.json | Hot | 96 · Hot | 1 hour |
| appointment.json | Warm | 64 · Warm | 24 hours |
| exploring.json | Cold | 0 · Cold | 72 hours |

An exploratory request can receive zero points because the demo awards no points for general information, missing budget, unknown timing or exploratory urgency. It still receives a draft and reminder.

## Browser verification checklist

- [ ] Open the standalone HTML in Chrome, Edge and Safari. Inspect at 360, 390, 768, 1024 and 1440 pixels and 200% zoom. Confirm no horizontal clipping, trapped focus or inaccessible modal controls.
- [ ] Navigate with Tab, Enter and Escape. Turn on reduced motion. Review touch spacing, chart labels and screen-reader announcements.
- [ ] Change the budget target, submit a new email, refresh, then verify the saved rule and prior score. Test storage denial and clipboard fallback.
- [ ] Verify public contact links and the launch URL in a signed-out browser.

## Before a live integration

- [ ] Confirm missing and incorrect headers fail before any write. Reject malformed, oversized and unexpected input. Test a formula-like message in a disposable workbook and verify it stays text.
- [ ] Send one fictional request at a time. Verify Leads, Hot-only Alerts, the recipient, plain-text draft and draft ID. Verify the Sent folder stays unchanged.
- [ ] Replay an identical completed request. Try a reused ID with changed details and an existing email with a second ID. Confirm one draft, one register row and a conflict on ambiguous cases.
- [ ] Stop the run after reservation and after draft creation. Exercise the operator recovery steps before any replay. Simulate a Sheets quota error, expired OAuth and a model timeout.
- [ ] Run concurrency tests only after adding an atomic reservation system. Verify the error monitor and sanitized retention rules independently. Production throughput and reliability are unmeasured.
