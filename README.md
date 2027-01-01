# F1 Predictor

The F1 Predictor is an application where players predict podium and the champions of a Formula 1 season and compete in a season ranking.

## Tech stack

React + Vite, Node + Express, SQLite (better-sqlite3), TypeScript, Vitest, Playwright, GitHub Actions

## Getting started

**Requirements:**

- Node.js version 24

**Run:**

Run the server and the client in separate terminals. The server needs the `TOKEN_SECRET` environment variable (any text is fine locally). Without it, the server stops with "`TOKEN_SECRET` is not set. Set it before starting the server."

```
npm ci
```
**Server (first terminal):**
**cmd command:**
```
set TOKEN_SECRET=dev-secret&& npm run dev --workspace server
```
**PowerShell command:**
```
$env:TOKEN_SECRET="dev-secret"
npm run dev --workspace server
```
**Client (second terminal):**
```
npm run dev --workspace client
```

- Server: port 3000
- Client: port 5173
- Data in memory - data disappears after restart
- Address: `http://localhost:5173`

Once, install the browser used by the E2E tests:

```
npx playwright install chromium
```

Run the API and E2E tests:

```
npx playwright test
```


## Tests

- Unit tests (Vitest): scoring, database, ranking, hashing, token and `isLocked`
- Route tests with an injected clock (Vitest)
- API tests (Playwright, `request` fixture, no browser)
- E2E tests with the Page Object pattern
- CI: GitHub Actions on every PR

**Commands**

- Vitest - `npm test --workspace server`
- Playwright - `npx playwright test`
- API tests - `npx playwright test --project=api`
- E2E tests - `npx playwright test --project=e2e`

## Documentation

- `docs/spec.md` - the rules of the application, with status codes and messages
- `docs/database.md` - tables, columns and design decisions of the database
- `docs/test-strategy.md` - how the tests are organised

## Design decisions

- The PIN is stored as a salted hash, so it can never be read back
- The clock is injected, so time rules are tested without waiting
- `NULL` means "no value", so there is no magic value like 0 for "not locked"
- One endpoint serves both login and account creation, because the client has a single form: the server decides what to do by checking whether the nickname exists
- The server is stateless: nothing is kept between the two steps of account creation, so the PIN is never stored before it is confirmed
- After login the server issues a signed token that expires after one hour, so it can stay stateless between requests

## Status and roadmap

**Done**

- Account creation and login
- Account form in the client (UI)
- Lockout after five wrong PINs
- Validation of the nickname and PIN
- CI
- E2E tests for login, account creation, wrong PIN, unavailable server and sending the token
- Error message when the server is unavailable
- Vitest - 54 tests, API tests - 28 tests, E2E tests - 5 tests
- Token returned by login
- Token check in the ranking
- The client sends the token with the ranking request

**Planned**

- Client handling of an expired or wrong token (back to the login form with a message)
- Ranking of logged-in users
- Production build and a file-based database

**Not covered yet**

- Tests in browsers other than Chromium

## How this project is built

The application code is written with the help of an AI assistant; tests, CI configuration, SQL queries, Issues, the specification and the test strategy are written by me; the AI assistant reviewed these documents and helped translate them into English.
