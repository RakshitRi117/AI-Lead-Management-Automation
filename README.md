# AI Lead Management & Qualification System

**An AI-powered automation system that transforms incoming business enquiries into structured, prioritized leads and personalized follow-up drafts.**

**Technology Stack:** n8n | JavaScript | Google Gemini | Google Sheets | Gmail | OAuth 2.0 | Workflow Automation

[View Project Demonstration](https://www.loom.com/share/de6646f275024ca8a25dff9e8751b17d)

> **Project Status:** Functional local prototype, developed and tested using demonstration data.

## Overview

Businesses receive customer enquiries through websites, forms, and other communication channels. Processing these requests often involves multiple manual steps: reviewing customer requirements, assessing lead quality, recording information, prioritizing opportunities, and preparing responses.

I developed an end-to-end automation system to streamline this process.

The solution combines rule-based lead qualification, AI-assisted analysis, automated data management, and email workflows into a single coordinated pipeline.

The system is designed to reduce repetitive administrative tasks while keeping customer-facing communication under human control.

## System Architecture

The application follows an event-driven workflow:

**Customer Enquiry → Lead Qualification → AI Analysis → Data Validation → Google Sheets → Personalized Email Draft → Priority Notification**

A separate error-monitoring workflow detects execution failures and generates notifications.

### Core Components

**1. Enquiry Collection**

A structured form captures essential customer information, including contact details, company information, service requirements, estimated budget, and project expectations.

**2. Automated Lead Qualification**

A JavaScript-based scoring component evaluates incoming enquiries using configurable business rules.

Leads are classified into three categories:

- **Hot:** High-priority opportunities requiring attention.
- **Warm:** Potential opportunities requiring further qualification.
- **Cold:** Lower-priority enquiries.

The scoring system is deterministic and can be adjusted to match different business requirements.

**3. AI-Powered Lead Analysis**

Google Gemini processes each enquiry and generates structured insights:

- A concise summary of the customer's requirements.
- An assessment of the customer's intent.
- Recommended next actions.
- A personalized response draft.

This information helps users understand enquiries without repeatedly reviewing unstructured submissions.

**4. Centralized Lead Management**

Google Sheets serves as the initial structured data store.

The workflow maintains records containing customer information, qualification scores, priority classifications, and AI-generated insights.

A connected dashboard provides visibility into enquiry patterns, lead categories, requested services, and budget distribution.

**5. Personalized Email Automation**

The system generates context-aware Gmail drafts based on customer requirements.

These drafts are saved for human review rather than automatically sent to customers.

This design maintains human oversight while reducing repetitive email preparation.

**6. Priority Notifications**

High-priority enquiries trigger internal email notifications, allowing the responsible team to identify potentially valuable opportunities.

**7. Error Handling and Monitoring**

The implementation includes retry behavior, fallback handling for AI processing failures, and a dedicated error-monitoring workflow.

These mechanisms improve the visibility of failures and help preserve usable enquiry information.

## Engineering Decisions

Several design decisions shaped the implementation.

**Explainable qualification:** Rule-based scoring provides a transparent alternative to relying entirely on an AI model for prioritization.

**Structured AI output:** AI-generated information is processed into defined fields, making it easier to store, validate, and use throughout the workflow.

**Fault tolerance:** A fallback mechanism allows the workflow to continue processing enquiries when AI-generated output is unavailable or invalid.

**Human oversight:** Personalized messages are prepared as drafts so users can review responses before contacting customers.

**Modular architecture:** Qualification, AI processing, data storage, communication, and monitoring are organized as distinct workflow components.

These decisions prioritize maintainability, transparency, and operational control.

## Testing and Validation

The prototype was tested using simulated business enquiries with different qualification outcomes.

Testing included:

- Processing Hot, Warm, and Cold leads.
- Verifying lead records in Google Sheets.
- Checking personalized email draft generation.
- Testing high-priority notifications.
- Validating fallback behavior when AI processing fails.
- Reviewing error-monitoring functionality.

The tests established that the core workflow operates as intended in the local development environment.

Production-scale performance, uptime, and business conversion outcomes have not yet been measured.

## Technologies

| Technology | Purpose |
|---|---|
| **n8n** | Workflow orchestration |
| **JavaScript** | Lead scoring and data processing |
| **Google Gemini** | AI-powered analysis and response generation |
| **Google Sheets** | Structured lead storage and reporting |
| **Gmail** | Personalized drafts and internal notifications |
| **Google OAuth 2.0** | Authentication for Google services |
| **Webhooks and APIs** | Event-driven processing and service integration |

## Development and Deployment

The project currently runs on a local n8n instance.

Deploying it for a business would require additional configuration, including persistent hosting, credential management, access controls, monitoring, and client-specific integrations.

Before publishing workflow exports, all credentials, private information, and environment-specific configuration must be removed.

## Project Demonstration

A walkthrough of the implementation is available here:

[Watch the AI Lead Management System Demo](https://www.loom.com/share/de6646f275024ca8a25dff9e8751b17d)

The demonstration illustrates the workflow architecture and its main functional components.

## Key Takeaways

This project strengthened my practical experience in:

- Designing event-driven automation systems.
- Integrating AI services into business workflows.
- Processing structured and unstructured information.
- Developing configurable business logic.
- Implementing API-based integrations.
- Building error-handling and monitoring mechanisms.
- Designing automation that preserves human decision-making.

It demonstrates how software engineering and AI capabilities can be combined to address real-world business processes.

---

**Developed by Rakshit Chaudhary**

Computer Science Undergraduate | AI & Automation Developer

**Core Interests:** Software Engineering, AI Systems, Backend Development, API Integrations, and Business Process Automation
