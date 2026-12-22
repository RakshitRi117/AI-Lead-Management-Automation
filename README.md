<p align="center">
  <a href="https://rakshitri117.github.io/AI-Lead-Management-Automation/"><img width="100%" src="assets/leados-preview.svg" alt="LeadOS AI. Every inquiry. A clear next step. Try a fictional marketing lead with a score of 96 out of 100."></a>
</p>

<p align="center">
  <a href="https://rakshitri117.github.io/AI-Lead-Management-Automation/"><strong>Try the interactive demo</strong></a>
  &nbsp; · &nbsp; <a href="guides/CASE-STUDY.md">Read the case study</a>
  &nbsp; · &nbsp; <a href="automation/LeadOS-n8n.json">View the n8n workflow</a>
  &nbsp; · &nbsp; <a href="#work-with-me">Contact Rakshit</a>
</p>

# LeadOS AI

A buyer wants a property consultation this week. A marketing team has a launch in two weeks. A third visitor is exploring prices. **Who gets a call first, and what should the team ask?**

LeadOS AI turns an inquiry into a priority, an editable reply and a follow-up reminder. You can see the points behind the decision, change the priority and assign someone to follow through.

**[Open the demo](https://rakshitri117.github.io/AI-Lead-Management-Automation/)** in your browser. You can try it without an account, installation or API key. All leads are fictional. The demo uses local templates for writing and never sends email.

## Try a handoff in 90 seconds

1. Choose **Marketing** and click **Run Automation**. Marcus has an $8,500 monthly budget and a two-week deadline.
2. Inspect the **96/100** score. The budget earns 30 points, the service 15, urgency 20, timing 16 and business fit 15.
3. Select **Review draft**. Change the question about what counts as a qualified lead and approve the draft locally.
4. In **Manage**, assign a teammate, add an internal note and schedule a follow-up. Open **Activity** to check the handoff.
5. Run the same inquiry again. LeadOS reopens the saved record with your edits intact.

Use **Open workspace** to explore 30 sample leads, filter the inbox, inspect overdue reminders and change the budget target under **Scoring**. New rules apply to future inquiries. Use a new fictional email when testing a different brief.

## What runs where

| Component | What it does |
| --- | --- |
| [React workspace](src/) | Validates input, checks repeated emails, calculates scores and saves changes locally. The charts and preparation times use simulated data. |
| [Shared qualification rules](src/engine.ts) | Score the inquiry independently of the writing assistant. Hot starts at 80 and Warm at 40. The score sets review priority and does not predict a sale. |
| [n8n manual test](automation/LeadOS-n8n.json) | Runs a fictional example through validation, scoring, template drafting and follow-up calculation. No Google or model credentials are needed. |
| [n8n webhook setup](guides/SETUP.md) | After configuration, the workflow can check Google Sheets, reserve a record, create a Gmail draft and queue Hot leads for review. Gemini is optional. Live integrations still need staging tests. |

The browser and n8n workflow run independently. The browser never calls the webhook. Approval in the demo updates the local record only. In the configured workflow a person reviews the draft in Gmail.

## Test the automation

[Download the workflow JSON](https://raw.githubusercontent.com/RakshitRi117/AI-Lead-Management-Automation/main/automation/LeadOS-n8n.json) and import it into n8n as a new inactive workflow. Start with **Test with fictional data** and inspect **Test result**. The included manual fixture is the marketing example.

| Fictional inquiry | Score | Priority | Suggested follow-up |
| --- | ---: | --- | --- |
| [Property consultation](automation/buyer.json) | 100 | Hot | 1 hour |
| [Marketing campaign](automation/agency.json) | 96 | Hot | 1 hour |
| [First appointment](automation/appointment.json) | 64 | Warm | 24 hours |
| [General information](automation/exploring.json) | 0 | Cold | 72 hours |

I imported the 25-node workflow into an isolated n8n 2.50.9 instance and ran the four manual scenarios using the supplied brief and three fixture substitutions. All four finished with template analysis and zero external writes. See the [test record](guides/TESTS.md) for the exact scope.

<details>
<summary><strong>Architecture and recovery</strong></summary>

![How the browser demo, manual n8n test and authenticated webhook differ](guides/architecture.svg)

A live workflow can fail after a draft is created but before its ID is saved. Reserving a row first lets a reviewer recognize an incomplete handoff and check the mailbox before trying again. A spreadsheet alone cannot guarantee uniqueness under concurrent traffic.

- [Scoring, data flow and trust boundaries](guides/ARCHITECTURE.md)
- [Webhook configuration, credential setup and failure recovery](guides/SETUP.md)
- [Lead register](automation/Leads.csv) and [team alert queue](automation/Alerts.csv) headers

</details>

<details>
<summary><strong>Run and maintain the project locally</strong></summary>

Open [docs/index.html](docs/index.html) from a local checkout for the bundled version. To rebuild, use Node.js 22.18 or newer and npm.

```sh
npm ci
npm run build
npm test
npm start
```

Open [the local server](http://127.0.0.1:4187/). Rebuild after edits and reload. The build writes the self-contained page to `docs/index.html`, which GitHub Pages serves from the main branch. Commit the rebuilt page with any interface changes. The original demo lives under `docs/original/`.

For the optional interaction test, install jsdom locally with `npm install --no-save --package-lock=false jsdom@23.0.1`, then run `npm run test:ui`. Run `npm run workflow` after changing the shared engine to regenerate the export and CSV headers. Regeneration creates new node IDs. Recheck the mappings and test before importing into any live environment.

The browser uses local storage when available. Avoid real contact details. **Reset demo** restores the sample state. Third-party software and font notices are in [assets](assets/THIRD-PARTY-NOTICES.txt).

</details>

<details>
<summary><strong>See the original prototype</strong></summary>

The first version focused on three preset inquiries, a 14-field Google Sheets register and draft review. The original demonstration, images and implementation notes remain available.

[Original interactive demo](https://rakshitri117.github.io/AI-Lead-Management-Automation/original/) · [Original Loom walkthrough](https://www.loom.com/share/de6646f275024ca8a25dff9e8751b17d) · [Original README](https://github.com/RakshitRi117/AI-Lead-Management-Automation/blob/5cf0ebf8144dfbb445cfb14c80fc6f5db6f71bda/README.md) · [Project audit](guides/AUDIT.md)

![Original n8n workflow for lead intake, Google Sheets and Gmail draft preparation](assets/workflow-overview.webp)

</details>

## Work with me

I’m **Rakshit Chaudhary**. I build n8n workflows, API integrations and AI-assisted tools for teams that manage incoming inquiries.

Where do your leads arrive, and what makes one urgent? Share an anonymized example and the steps your team takes before the first reply. We can use that to scope a pilot for one intake channel.

**[Email Rakshit](mailto:rakshit.chaudhary2506@gmail.com?subject=LeadOS%20AI%20workflow%20inquiry)** &nbsp; · &nbsp; [GitHub profile](https://github.com/RakshitRi117) &nbsp; · &nbsp; [Try LeadOS AI](https://rakshitri117.github.io/AI-Lead-Management-Automation/)
