# Privacy and regulation

[Español](privacy.es.md)

This describes how version 0.1 handles data and what is missing before real use. It is a technical starting point, not legal advice, and it does not claim compliance with any regulation.

## What the app does today

- **Stays local.** Data is kept in the browser. There is no server, analytics or external font, and the production build blocks connections to other servers.
- **Collects little.** Appointment requests have no free-text, phone or email field. The reason is chosen from a closed list. The form asks for a fictional name.
- **Does not save conversations.** They disappear when the page is reloaded.
- **Does not save recognised health messages.** Only the fact that someone needs attention is recorded.
- **Hides some identifiers.** Emails, long numbers and Spanish ID numbers are removed from questions passed to staff.
- **Is transparent.** The assistant states that it is automatic and informational, and shows the source of each answer.
- **Lets you export and delete** all records from Settings.

## Known limits

- Anyone with access to the browser profile can read the data. There are no accounts, encryption or access log.
- Health detection uses rules and will miss some messages. A question that slips through and is sent to staff is stored as text. The chat warns about this.
- Names are not removed from questions.
- An appointment reason linked to a real person could itself be health data.

## Before using real patient data

Work through these with a data protection adviser:

- **GDPR and Spanish LOPDGDD:** legal basis, the extra conditions for health data (GDPR article 9), patient information, retention periods, patients' rights, records of processing, and probably a data protection impact assessment.
- **Security:** a server with accounts, roles, encryption, access logs and backups.
- **Suppliers:** processing agreements with any provider, including AI providers, and checks on international transfers.
- **EU AI Act:** which obligations apply, particularly telling people they are talking to an automated system.
- **Medical devices (EU Regulation 2017/745):** the app is meant for administration and general information. Adding triage, diagnosis or treatment advice could make it a medical device.
