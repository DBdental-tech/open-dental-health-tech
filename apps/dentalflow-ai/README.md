# DentalFlow AI

[Español](README.es.md)

A web app for the front desk of a dental clinic. It answers patients' general questions, collects appointment requests and shows staff what needs their attention.

**Version 0.1 is a working prototype for demonstration and testing. Do not use it with real patient data.** It has no user accounts, and data is stored unencrypted in the browser.

![Dashboard](docs/images/panel.png)

## What it does

- **Dashboard:** pending appointment requests, questions waiting for staff, and activity over the last 14 days. The activity includes simulated numbers, labelled as such.
- **Assistant:** a chat that answers from the clinic's own FAQs and shows which one it used. It passes symptoms, personal cases and possible emergencies to a person.
- **FAQs:** create, edit, delete, categorise, search and deactivate entries. The assistant uses changes immediately.
- **Appointments:** a request form and a list with statuses. It is not connected to any calendar.
- **Settings:** clinic details and opening hours, data export, deletion and demo reset.

The interface is in Spanish and works on desktop, tablet and phone.

## How "intelligent" is the assistant?

It does not use a language model. It matches the patient's words with the clinic's FAQs, tolerating accents, plurals and small typos, and replies with the clinic's exact text. This means:

- It costs nothing to run and sends nothing to anyone.
- It cannot invent an answer. If no FAQ matches, it says so and offers to ask staff.
- It understands less than a chatbot such as ChatGPT or Claude. Unusual wording may need extra keywords in the FAQ.
- Symptom detection is a list of rules. It can miss a message, so it is not a safety system.

The [roadmap](docs/roadmap.md) covers adding a locally run model.

## Getting started

You need [Node.js](https://nodejs.org) 22.12 or later.

```bash
git clone https://github.com/DBdental-tech/open-dental-health-tech.git
cd open-dental-health-tech/apps/dentalflow-ai
npm ci
npm start
```

The app opens at <http://127.0.0.1:5173>. It listens only on your own computer. Stop it with `Ctrl+C`.

| Command | Purpose |
| --- | --- |
| `npm start` | Build and open the app |
| `npm run dev` | Development server with live reload |
| `npm test` | Unit tests |
| `npm run build` | Type check and production build in `dist/` |

If port 5173 is busy, close the other copy of the app. The port is fixed because the browser stores data per address.

## Documentation

- [Architecture](docs/architecture.md)
- [Privacy and regulation](docs/privacy.md)
- [Roadmap](docs/roadmap.md)
- [Contributing](../../CONTRIBUTING.md)

## Notice

The assistant provides general information. It does not diagnose, recommend treatment or replace a healthcare professional.

Released under the [MIT License](../../LICENSE).
