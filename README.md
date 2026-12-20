<p align="center">
  <a href="https://rakshitri117.github.io/AI-Lead-Management-Automation/"><img width="100%" src="assets/lead-management.svg" alt="AI Lead Management. From enquiry to first draft. See who to follow up with first and review the reply before it goes out."></a>
</p>

<p align="center">
  <a href="https://rakshitri117.github.io/AI-Lead-Management-Automation/#demo"><strong>Try the interactive demo ↗</strong></a>
  &nbsp; · &nbsp; <a href="https://www.loom.com/share/de6646f275024ca8a25dff9e8751b17d">Watch the 3-minute walkthrough</a>
  &nbsp; · &nbsp; <a href="#inside-the-workflow">See the workflow</a>
  &nbsp; · &nbsp; <a href="#work-with-me">Get in touch</a>
</p>

# AI Lead Management & Qualification

A new enquiry lands while your team is on a call. By the time someone opens the inbox, the request has a priority, a suggested next step and a personalised reply waiting in Gmail.

I built this **n8n workflow** to handle the work between a form submission and a first reply. It records each lead in Google Sheets and alerts the team when a high-priority enquiry arrives. **Your team decides what gets sent to the customer.**

<a href="https://rakshitri117.github.io/AI-Lead-Management-Automation/#demo"><img width="100%" src="assets/enquiry-path.svg" alt="The form captures the brief. Qualification sets priority. Google Sheets records 14 fields. The team reviews the Gmail draft."></a>

The [recorded walkthrough](https://www.loom.com/share/de6646f275024ca8a25dff9e8751b17d) shows the working local prototype with sample leads. The [interactive demo](https://rakshitri117.github.io/AI-Lead-Management-Automation/#demo) uses fictional enquiries and prewritten replies. You can explore it without signing in, calling an AI service or sending email.

## Follow one enquiry

> “We launch our spring range in three weeks. Can your team plan and manage our search ads?”

In the demo, Maya at Fieldnote Studio has a monthly budget above $5,000. Her example starts with a preset score of **92/100**.

| What the team sees | What happens next |
| --- | --- |
| **Hot lead** | An internal email draws attention to the enquiry. |
| **Launch in three weeks** | The summary flags the deadline and the need for campaign management. |
| **Suggested next step** | Arrange a planning call to confirm the launch date, sales target and ad budget. |
| **Gmail draft** | A team member checks the proposed reply, edits it and decides when to send it. |

The draft invites Maya to a short planning call.

> Hi Maya,
>
> With three weeks until launch, I’d start with the products you want to feature and the searches your customers make. Could we spend 20 minutes this week reviewing the range and your sales target?

[Compare Maya’s enquiry with a website proposal and a local SEO request →](https://rakshitri117.github.io/AI-Lead-Management-Automation/#demo)

## Inside the workflow

![The main n8n workflow connects form intake, lead qualification, Gemini analysis and Google Sheets to separate draft and priority alert branches.](assets/workflow-overview.webp)

**JavaScript sets the priority.** It applies configurable rules to the monthly budget. A score tells the team which enquiries to review first. It does not estimate the likelihood of a sale.

| Priority | Score | Internal alert | Customer follow-up |
| --- | ---: | --- | --- |
| Hot | 80–100 | Yes | Gmail draft for review |
| Warm | 40–79 | No | Gmail draft for review |
| Cold | 0–39 | No | Gmail draft for review |

**Gemini helps with the wording.** It summarises the request, identifies intent, recommends a next step and writes a proposed response. The workflow checks the result before combining it with the original enquiry.

**Google Sheets keeps the context together.** Each row holds the original request, its priority and the follow-up material. The dashboard groups enquiries by priority, service and budget.

<details>
<summary><strong>View the 14-field lead register</strong></summary>

![Google Sheets sample register with contact information, service, budget, score, priority and suggested response.](assets/lead-records.png)

| Group | Fields |
| --- | --- |
| Submission | Timestamp, full name, email, company name, website |
| Brief | Service required, monthly budget, project requirements |
| Qualification | Lead score, lead status |
| AI assistance | Summary, intent, recommended action, personalised response |

</details>

<details>
<summary><strong>View the sales dashboard</strong></summary>

![Google Sheets dashboard showing priority, service and monthly budget for three test submissions.](assets/sales-dashboard.webp)

These three sample submissions illustrate the dashboard. Stated budgets reflect what prospects entered. The chart does not measure booked revenue or conversion rates.

</details>

<details>
<summary><strong>Explore the architecture and failure handling</strong></summary>

```mermaid
flowchart TD
    A["Business enquiry form"] --> B["JavaScript normalises and scores the enquiry"]
    B --> C["Gemini summarises the request and suggests a reply"]
    C --> D["Validate the response and apply a fallback if needed"]
    D --> E["Append a 14-field row in Google Sheets"]
    E --> F["Create a Gmail draft for human review"]
    E --> G{"Hot lead?"}
    G -->|Yes| H["Email the team"]
    G -->|No| I["Skip the internal alert"]
    J["Workflow execution error"] --> K["Separate n8n error monitor"]
    K --> L["Send a failure notification"]
```

The local n8n instance connects to Google Sheets and Gmail through Google OAuth 2.0. Gemini uses an API credential and returns four structured fields, `summary`, `intent`, `recommended_action` and `personalized_response`.

The Gemini step can retry. A fallback keeps the original enquiry available for review when the AI response is missing or malformed. A separate n8n workflow reports execution errors. It runs independently of the main workflow shown above.

This repository contains the [browser demo](docs/index.html), [screenshots and diagrams](assets/) and implementation notes. The n8n export is excluded. A shareable export would need credentials, private addresses, personal data and environment-specific webhook URLs removed.

</details>

## What I tested

I ran Hot, Warm and Cold sample enquiries through the local prototype, checked the resulting lead records and email actions, and tested the fallback for unusable AI output.

For a live rollout, I’d agree on scoring rules and acceptance tests with the team, then configure persistent hosting, backups, recovery, scoped access, webhook protection and data retention. I’d also test duplicate submissions, retries, service quotas and email delivery. Production uptime, latency under load, delivery rates and business outcomes remain unmeasured.

## Work with me

Where do new enquiries arrive, and who follows up? Tell me which parts your team handles manually and what makes an enquiry urgent. We can use that to design a workflow around your sales process.

**[Email Rakshit Chaudhary](mailto:rakshit.chaudhary2506@gmail.com?subject=Lead%20management%20automation%20enquiry)** &nbsp; · &nbsp; [GitHub profile](https://github.com/RakshitRi117) &nbsp; · &nbsp; [Explore the demo](https://rakshitri117.github.io/AI-Lead-Management-Automation/)

Computer Science undergraduate working with Python, JavaScript, AI systems and workflow automation.
