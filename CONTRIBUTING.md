# Contributing

[Español](CONTRIBUTING.es.md)

Contributions are welcome from developers, dental professionals and translators. You can write issues in Spanish, Catalan or English.

## Rules for every project here

- **Never include real patient data**, not even in issues, tests or screenshots.
- Do not add features that diagnose, triage or recommend treatment.
- Discuss in an issue first anything that sends data to another service, adds a dependency or costs money.

## Making a change

1. Fork the repository and create a branch.
2. Set up the app by following its README, for example [DentalFlow AI](apps/dentalflow-ai/README.md).
3. Make a focused change. Add a test when you change the assistant or the domain functions.
4. Run `npm test` and `npm run build`.
5. Open a pull request that explains what changes for the user and how you checked it. Include screenshots for visual changes.

Code and comments are in English. Interface text lives in `src/i18n/`, never inside components. Update the English and Spanish documentation together.

## Reporting a safety or privacy problem

If the assistant answers something it should have handed to a person, open an issue with the exact phrase, without personal details. For a vulnerability that could expose data, do not open a public issue: contact the maintainers privately through the [DBdental-tech](https://github.com/DBdental-tech) profile.
