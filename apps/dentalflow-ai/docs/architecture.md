# Architecture

[Español](architecture.es.md)

DentalFlow AI is a single-page app with no backend: React, TypeScript, Tailwind CSS and Vite. Apart from React, the only runtime dependencies are an icon set and a self-hosted font.

## Layout

```
src/
  domain/       Types and pure functions: dates, clinic hours, activity, redaction
  data/         Storage, the app's stores and the fictional demo data
  assistant/    Decision engine and one language pack per language
  i18n/         Interface text and date formatting
  components/   Shared interface pieces and the two forms
  pages/        One file per screen
  router.ts     Hash-based navigation
```

`domain/` and `assistant/` do not import React, so they can be tested alone or moved to a server.

## Data

`data/storage.ts` is the only file that touches `localStorage`. `createStore` returns an object with `get`, `set`, `reset` and `subscribe`; screens read it with `useStore`. To move to an API, reimplement that interface.

Each value is saved under `dentalflow.<name>` with a version number and is validated when read. Data that cannot be read is copied to `dentalflow.<name>.unreadable` before the demo data replaces it. If you change a stored type, raise `VERSION` and add a migration in `read()`.

| Store | Contents |
| --- | --- |
| `clinic` | Name, phone and opening hours |
| `faqs` | Questions and answers |
| `appointments` | Appointment requests |
| `handoffs` | Questions passed on to staff |
| `activity` | Daily counters, without messages |

The chat itself lives in memory only. The simulated activity on the dashboard comes from `demoActivity` and is never saved.

## Assistant

`decide(message, faqs, languagePack)` returns a decision, not text. `AssistantPage` turns it into a message. The first rule that matches wins:

1. Crisis, urgent and clinical rules, which hand over to a person.
2. Questions about whether it is a robot, and requests to talk to staff.
3. Greetings and thanks.
4. Requests for an appointment.
5. FAQ search. Each FAQ scores from 0 to 1 by how many of the message's words it covers, with rare words counting more. A clear winner is answered, a weak or tied result is offered as suggestions, and anything else is "no answer".

When changing a rule, add the phrase that motivated it to `engine.test.ts`.

FAQ answers may contain `{clinica}`, `{telefono}` and `{horario}`, which are filled in from Settings.

## Adding a language

1. Copy `src/i18n/es.ts` to, for example, `ca.ts`, type it as `Messages` and translate it. TypeScript reports missing text.
2. Copy `src/assistant/languages/es.ts` and adapt its stopwords, suffixes and rules. **Have the safety rules reviewed by a native speaker** and write tests for them.
3. Register both in `src/i18n/index.ts` and add a language selector. `locale` is currently a constant and will need to become state.
4. Set `<html lang>` to match and decide how to store FAQs per language. They are currently Spanish only.

## Security

The production build includes a Content-Security-Policy that blocks connections to any other server. If you add an external service, you must change it in `vite.config.ts`, which makes the decision visible in review.

## Testing

`npm test` covers the assistant and the domain functions. The screens have been checked by hand and with a one-off script in the browser; there is no automated interface suite yet.
