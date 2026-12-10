# F1 Predictor

The F1 Predictor is an application where players predict podium and the champions of a Formula 1 season and compete in a season ranking.

## Tech stack

React + Vite, Node + Express, SQLite (better-sqlite3), TypeScript, Vitest, Playwright, GitHub Actions

## Getting started

**Requirements:**

- Node.js version 24

**Run:**

Run the server and the client in separate terminals.

```
npm ci
```
```
npm run dev --workspace server
```
```
npm run dev --workspace client
```

- Server: port 3000
- Client: port 5173
- Data in memory - data disappears after restart

## Tests

- Unit tests (Vitest): scoring, database, ranking, hashing and `isLocked`
- Route tests with an injected clock (Vitest)
- API tests (Playwright, `request` fixture, no browser)
- E2E tests with the Page Object pattern: planned 
- CI: GitHub Actions on every PR

**Commands**

- Vitest running - `npm test --workspace server`
- Playwright - `npx playwright test`

## Documentation

- `docs/spec.md` - the rules of the application, with status codes and messages
- `docs/database.md` - tables, columns and design decisions of the database
- `docs/test-strategy.md` - how the tests are organised

## Design decisions

- The PIN is stored as a salted hash, so it can never be read back
- The clock is injected, so time rules are tested without waiting
- `NULL` means "no value", so there is no magic value like 0 for "not locked"
- One endpoint serves both login and account creation, because the client has a single form: the server decides what to do by checking whether the nickname exists.
- The server is stateless: nothing is kept between the two steps of account creation, so the PIN is never stored before it is confirmed.

## Status and roadmap

**Done**

- Account creation and login
- Lockout after five wrong PINs
- Validation of the nickname and PIN
- CI

**Planned**

- E2E tests
- Ranking of logged-in users
- Account form in the client (UI)
- Production build and a file-based database

## How this project is built

The application code is written with the help of an AI assistant; tests, CI configuration, SQL queries, Issues, the specification and the test strategy are written by me; the AI assistant reviewed these documents and helped translate them into English.
