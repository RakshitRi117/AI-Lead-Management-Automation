# A lead handoff that the team can explain

**Rakshit Chaudhary · Independent portfolio project · Fictional demonstration**

## The problem

A launch brief, a buyer asking for a viewing and a request for general information can look equally urgent in an inbox. By the time someone decides which to open, another person may already be preparing a reply. The business needs an answer to three questions. What deserves attention, who owns it and what happens next?

## Design decision

I put a runnable inquiry on the landing page. A prospective client can test their own fictional example without registration. The result shows the original brief and each point contribution beside it. A reviewer can disagree with the priority without rewriting the original score.

Rules decide priority. A separate assistant prepares the wording. If the model fails, the workflow still has a service-specific draft and a suggested next step. A person remains responsible for outbound communication.

## One inquiry through the system

Marcus wants advertising and lead generation for a launch in two weeks. His $8,500 monthly budget earns 30 points. A specific service adds 15, urgent timing adds 20, a two-week deadline adds 16 and supported service fit adds 15. The resulting 96 routes him to Hot review. A useful next question is how the business defines a qualified lead. The reviewer can adjust that question, assign a colleague and schedule the next contact.

The same rules can mislead across sectors. A property purchase price and a monthly advertising budget have different meanings. The demo uses one threshold for simplicity. In a client project I would define separate thresholds and budget units by service and review ambiguous cases with the business.

## Architecture choices

- React and TypeScript keep the inbox, draft editor and dashboard on the same state. Native charts keep the offline download small. The interface includes Tailwind utilities, Lucide icons and Geist typography.
- A dependency-free rules module is compiled into the n8n Code nodes. Tests compare its results with the generated export.
- n8n makes routing and credential boundaries visible. A protected webhook and a separate manual entry point support different kinds of testing.
- Google Sheets gives a small pilot an inspectable register. Gmail drafts fit an existing review process. An optional Gemini request can assist with writing. No component in this package sends mail.
- A reserved row marks the start of external work. After ambiguous failures, a person reconciles the draft before replaying anything.

## What I verified

The new project passed its TypeScript build, eight automated logic and workflow checks, and an interaction test against the generated HTML. I imported the export into an isolated n8n 2.50.9 database and executed the manual marketing example. It reached the test result with 96 points, Hot priority, template analysis and zero external writes. Three test copies with the other fictional inputs returned 100 for the buyer, 64 for the appointment and 0 for the exploratory inquiry.

## What remains open

Live OAuth calls, authenticated HTTP delivery, concurrent requests, retry recovery, model output quality and end-to-end latency still need a controlled pilot. Browser rendering at desktop and phone widths needs visual review. This is a portfolio demonstration without customer outcome data. The dashboard uses simulated records and illustrative preparation times.

## Adapting it to a client

For an agency, qualify by channel, target audience, retainer and launch window. For real estate, distinguish purchase budget from service fees and route requests by area and availability. For appointment teams, check calendars and time zones before suggesting a slot. Add real identity, role-based access, a durable queue and an atomic unique key before handling concurrent submissions. Start in shadow mode with manual review and compare decisions against the team’s own rubric.