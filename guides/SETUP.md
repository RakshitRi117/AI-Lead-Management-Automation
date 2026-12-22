# n8n setup and recovery

## Start with a local test

The export targets n8n 2.50.9. Import **automation/LeadOS-n8n.json** as a new workflow and leave it inactive. Choose **Test with fictional data** as the starting node. Run it and inspect **Test result**. The marketing example should give 96, Hot, template analysis, a review draft, a follow-up one hour after intake and zero external writes. This branch bypasses Sheets, Gmail and Gemini. It does not test those services.

The CLI alternative uses an isolated test profile. From the extracted project root in PowerShell, start a fresh shell and run these commands. Use a new directory for each test session so you don’t mix data with an existing n8n profile.

```powershell
$env:N8N_USER_FOLDER = Join-Path $env:TEMP ("leados-test-" + [guid]::NewGuid())
$env:N8N_DIAGNOSTICS_ENABLED = "false"
$env:N8N_RUNNERS_BROKER_PORT = "5898"
n8n.cmd import:workflow --input=automation/LeadOS-n8n.json
n8n.cmd list:workflow
```

Run `n8n.cmd execute --id=IMPORTED_ID` with the returned workflow ID. Close that shell when finished. Keep runtime databases, logs and config outside any shared project. If the broker port is already in use, select an unused local port.

## Configure a private staging workspace

Use a test workbook and a test mailbox. Only use fictional data until the full path has passed review.

1. Create a restricted Google spreadsheet. Create **Leads** and **Alerts** tabs. Put the matching CSV header from the automation folder in row 1 of each tab. Use exactly the supplied column names. Keep requestId and email as plain text. Keep these columns continuous with no blank headers.
2. In **Find prior inquiry**, **Reserve lead**, **Queue team alert** and **Record review state**, choose the Sheets OAuth credential and replace REPLACE_WITH_SPREADSHEET_ID. Verify **Leads** for all except **Queue team alert**, which uses **Alerts**. Check that the lookup joins filters with OR and returns all matches. Recheck mappings if the editor refreshes the schema. Writes use requestId as the matching column and RAW cell formatting.
3. In **Create review draft**, choose a Gmail OAuth credential with draft access. Keep the resource as Draft, the action as Create, and the format as plain text. Confirm Options → To Email points to the normalized lead. This export contains no Gmail send operation.
4. In **Receive inquiry**, select a dedicated Header Auth credential, for example with header name X-LeadOS-Key and a randomly generated secret stored only on the server. Restrict access to a trusted sender. Use the test URL shown by n8n while listening for a test event. Leave production activation off.
5. The template path requires no model credential. For Gemini, replace REPLACE_WITH_SUPPORTED_MODEL with a supported model ID in **Optional Gemini analysis** and choose a separate HTTP Header Auth credential for x-goog-api-key. Check data processing approval and usage costs first. Change `const enableGemini=false` in **Qualify lead** to true only after setup. Keep the local test path model-free. The service request contains the service, timeline, urgency and free-text inquiry. Remove personal data from free text before enabling this in a client environment.
6. The hot-lead alert is a row in a team review queue. Give the appropriate reviewers access to the Alerts tab. No internal email or push notification is sent. In Gmail a human decides whether to edit, discard or send a draft. The export records a due date but does not poll for overdue reminders.

## Test a request

The four ready-to-use JSON bodies are buyer, agency, exploring and appointment. Keep requestId stable for a retry. Use a new ID and a new example email for an independent test. From a trusted terminal with the webhook test URL and shared key already supplied through a secure environment, run the following.

```powershell
$headers = @{ "X-LeadOS-Key" = $env:LEADOS_WEBHOOK_KEY }
$body = Get-Content -LiteralPath automation/agency.json -Raw -Encoding UTF8
Invoke-RestMethod -Method Post -Uri $env:LEADOS_TEST_URL -Headers $headers -Body ([Text.Encoding]::UTF8.GetBytes($body)) -ContentType "application/json"
```

Do not put a webhook key in the browser app or a public form. If a real form is required, put a server-side endpoint in front of n8n with authentication, payload limits, throttling and replay protection.

| Result | Meaning | Operator action |
| --- | --- | --- |
| 201 review | A draft ID and review state were recorded. | Inspect Leads, Gmail and Alerts for a Hot case. |
| 200 already_recorded | A completed request matches the same ID, email and normalized brief. | Keep the first draft. |
| 409 review_required | Changed details, reused email, multiple matches or a partial record. | Reconcile with the existing row before proceeding. |
| 422 | Input failed validation. | Correct the field indicated by the response. |
| Auth failure | n8n rejects a missing or wrong key before the workflow. | Check the sender and credential. |
| Timeout or server failure | The last write may have succeeded. | Check the workbook and draft mailbox before retrying. |

## Failure handling

- A Sheets lookup can retry up to three attempts. A lookup error must stop the workflow. Missing or malformed model output falls back to a template. Credential or configuration errors can still halt execution.
- A reservation is written before draft creation. Automatic Gmail retries are off. A failure after reservation leaves that row for reconciliation. Inspect the mailbox by recipient, subject and time. If a matching draft exists, record its ID, add any missing Hot task and mark the existing row review. If no draft exists and the failure is confirmed, an operator can create just that draft from the saved text and complete the same row. Preserve the original request ID.
- Google Sheets cannot provide an atomic unique reservation across parallel executions. Serialize staging submissions. Before live concurrent use, adopt a transactional store with unique request IDs, a durable outbox and a worker that reconciles uncertain provider results.
- The export minimizes saved execution data. Attach a separate n8n Error Trigger workflow before deployment. Record timestamp, failed node, execution ID, sanitized reason and request ID when available. Avoid raw payloads, headers, OAuth tokens and message text. Test error notifications independently. No error-monitor service has been provisioned.
- Restrict access to the workbook and mailbox. Review OAuth scopes, credential rotation, storage encryption, retention, backups and deletion requirements. Test service quotas and cancellation. The demo has no role-based access, shared audit database or production availability target.

## Version notes and references

I checked the installed node definitions against the official operation guides. The export pins Webhook 2.2, Respond to Webhook 1.5, Code 2, If 2.4, Manual Trigger 1, Google Sheets 4.7, Gmail 2.2 and HTTP Request 4.5. Installed n8n 2.50.9 supplied the exact serialized parameters. A newer editor may offer different defaults.

- [Webhook](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/) and [Respond to Webhook](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.respondtowebhook/)
- [Google Sheets operations](https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.googlesheets/sheet-operations/) and [Gmail drafts](https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.gmail/draft-operations/)
- [Code](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.code/), [If](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.if/), [Manual Trigger](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.manualworkflowtrigger/) and [HTTP Request](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest/)
- [n8n CLI](https://docs.n8n.io/hosting/cli-commands/) and [Gemini structured responses](https://ai.google.dev/gemini-api/docs/structured-output)