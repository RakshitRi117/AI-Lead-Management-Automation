# AI Lead Management & Qualification System

**An n8n-based workflow that turns incoming business enquiries into structured, prioritized leads and review-ready follow-ups.**

**Stack:** n8n · JavaScript · Google Sheets · Gmail · Google Gemini · Google OAuth 2.0

[Watch the working demo](https://www.loom.com/share/de6646f275024ca8a25dff9e8751b17d)

> **Status:** Working local prototype, tested with sample leads. This project is not presented as a production deployment or a system with measured client outcomes.

## The problem

An enquiry form is only the beginning of a sales workflow. After someone submits it, a team still needs to review the request, assess priority, record the details, prepare a relevant reply, and ensure high-value opportunities are noticed.

When these steps are handled separately, they create repetitive administrative work and increase the chance of inconsistent follow-up.

## What I built

I designed and implemented an event-driven lead-processing workflow that combines **deterministic qualification**, **LLM-assisted analysis**, and **human-reviewed communication**.

The system accepts a structured enquiry, assigns a priority, asks Gemini to produce an actionable summary, records the result in Google Sheets, and creates a personalized Gmail draft. High-priority enquiries also trigger an internal alert. A separate monitoring workflow reports execution errors.

### System architecture

```mermaid
flowchart TD
    A[Business enquiry form] --> B[Normalize and score lead<br/>JavaScript]
    B --> C[Gemini: summarize and assess intent]
    C --> D[Validate AI output<br/>fallback if needed]
    D --> E[Append structured record<br/>Google Sheets]
    E --> F[Create personalized Gmail draft]
    E --> G{Hot lead?}
    G -->|Yes| H[Send internal priority alert]
    G -->|No| I[No priority alert]
    J[Workflow execution error] --> K[Separate error monitor] --> L[Send error notification]
```

### Workflow overview

![n8n workflow showing enquiry intake, JavaScript lead scoring, Gemini AI analysis, Google Sheets storage, Gmail draft creation, and hot-lead notifications](assets/workflow-overview.webp)

*Figure 1 — Main n8n workflow. The error-monitoring workflow is configured separately and is not shown in this screenshot.*

## Key engineering decisions

| Design choice | Reason |
| --- | --- |
| **Rule-based priority scoring** | Makes qualification deterministic, explainable, and easy to adjust for a business. |
| **Gemini for language understanding** | Produces concise summaries, intent assessments, suggested next actions, and draft responses. |
| **Structured output validation and fallback** | Keeps the lead record usable when an AI response is malformed or unavailable. |
| **Gmail drafts instead of automatic customer replies** | Preserves human approval before customer-facing communication. |
| **Separate error monitoring** | Makes failed executions visible rather than silently ignoring them. |
| **Google Sheets as the initial system of record** | Provides a simple, inspectable way to review leads and build a lightweight dashboard. |

## Features

**1. Enquiry intake** — Captures name, email, company, website, requested service, monthly budget, and project requirements from a business enquiry form.

**2. Lead qualification** — Uses a configurable budget-based scoring heuristic and three priority groups:

| Priority | Score rule |
| --- | --- |
| Hot | 80–100 |
| Warm | 40–79 |
| Cold | Below 40 |

These thresholds are **business rules, not a trained prediction model**. They can be adapted to a client's sales process.

**3. AI-assisted enrichment** — Gemini generates four structured fields: `summary`, `intent`, `recommended_action`, and `personalized_response`.

**4. Lead register** — Appends a 14-column record to Google Sheets, combining the original enquiry, qualification results, and AI-generated analysis.

**5. Human-in-the-loop follow-up** — Creates a personalized Gmail draft for review. The workflow does **not** automatically send the AI-written response to the prospect.

**6. Priority escalation** — Sends an internal email alert for Hot leads.

**7. Dashboard and monitoring** — A Google Sheets dashboard shows lead distribution and service/budget patterns. A separate n8n error-trigger workflow sends failure notifications.

### Example lead records

![Google Sheets lead register showing demo enquiries, lead scores, qualification status, AI summaries, intent, and draft responses](assets/lead-records.png)

*Figure 2 — Structured lead register with 14 fields. Entries shown are illustrative test data, not actual customer records.*

### Sales dashboard

![Google Sheets dashboard showing three demonstration leads, lead-priority distribution, service categories, and budget bands](assets/sales-dashboard.webp)

*Figure 3 — Dashboard calculated from sample submissions. The displayed counts and scores are test results, not client KPIs or demonstrated revenue impact.*

## Reliability and testing

The prototype was exercised with **Hot, Warm, and Cold** sample enquiries. I verified the resulting lead records and relevant email actions, and tested the fallback path used when AI processing cannot provide a usable response.

The Gemini step is configured with retry behavior; the workflow also has a fallback path so an AI failure does not automatically discard the entire enquiry.

**Not yet measured:** production uptime, end-to-end latency under load, delivery rates, and customer conversion impact. No business ROI is claimed from the sample-data dashboard.

## Demo and implementation notes

- **Demo:** [3-minute workflow walkthrough](https://www.loom.com/share/de6646f275024ca8a25dff9e8751b17d)
- **Execution environment:** Local n8n instance.
- **Integrations:** Google Sheets and Gmail through Google OAuth; Gemini through an API credential.
- **Persistence:** Google Sheets stores lead records; Gmail stores reviewable drafts.

The repository documentation describes the implementation. A **sanitized workflow export** should be added only after removing credentials, private email addresses, sample personal data, and environment-specific webhook URLs.

## Repository structure

```text
.
├── README.md
└── assets/
    ├── workflow-overview.webp
    ├── lead-records.png
    └── sales-dashboard.webp
```

The screenshots document the prototype interface and use demonstration data. They do not represent a production deployment.

## Production considerations

Before using this system for a real business, the deployment would need:

- Persistent hosting and an appropriate n8n backup/recovery strategy.
- Protected credentials, scoped OAuth permissions, and secure webhook access.
- Data-retention and access-control rules appropriate to the information collected.
- Validation of service/API quotas, email deliverability, duplicate submissions, and retry behavior.
- Client-specific qualification criteria and acceptance tests.

## Scope and lessons learned

This project demonstrates how to combine workflow orchestration, API integrations, structured AI output, and human oversight into a coherent business process. The most important design principle was **keeping automation useful even when the AI component fails**—while ensuring customer-facing messages remain reviewable.

**Built by Rakshit Chaudhary** · Computer Science undergraduate · Python, JavaScript, AI systems, and workflow automation
