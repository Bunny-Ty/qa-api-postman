# Restful-Booker API Tests

> API test suite for the Restful-Booker booking service: a Postman collection run with Newman, locally and in GitHub Actions, with 60 test cases and 11 confirmed defects documented as bug reports.

## Application Under Test

- App: [Restful-Booker](https://github.com/mwinteringham/restful-booker), a booking REST API built with Node.js and Express. The tests run against a local Docker instance pinned to commit `619d031` (full hash `619d03162c050baae7d22fdcf983a22f9da6faed`). The public hosted instance is not used.
- Scope: Ping, Auth (valid and invalid credentials), and Create, Get, Search, Update (PUT), Partial update (PATCH) and Delete booking. This includes permission checks (token, Basic auth, no token, invalid token) and request body validation.

## Tech Stack

- Postman: collection, environment, pre-request and test scripts
- Newman and `newman-reporter-htmlextra`: command-line runs and HTML reports
- Docker: local Restful-Booker instance
- GitHub Actions and GitHub Pages: CI run and published report
- Node.js: script that builds the report landing page from Newman results

## Project Structure

```
.github/workflows/newman.yml    CI: runs Newman, publishes the report to GitHub Pages
docs/test-plan/                 test plan
docs/test-cases/                60 test cases
docs/bug-reports/               11 bug reports (FND-01 to FND-11)
postman/                        collection and local environment
postman/data/                   data files for the data-driven runs
scripts/build-report-index.js   builds the report landing page from Newman JSON results
```

## How to Run

Prerequisites: Git, Docker, and Node.js (CI uses Node.js 24).

**1. Start Restful-Booker at the pinned commit**

```
git clone https://github.com/mwinteringham/restful-booker.git
cd restful-booker
git checkout 619d03162c050baae7d22fdcf983a22f9da6faed
docker compose up -d --build
```

Check that it is running. The command must print `201`:

```
curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/ping
```

On Windows `cmd`, use `NUL` instead of `/dev/null`. The data is kept in memory, so restarting the container resets it.

**2. Install Newman**

```
npm install -g newman newman-reporter-htmlextra
```

**3. Run the collection from the root of this repository**

All endpoints:

```
newman run postman/Restful-Booker.postman_collection.json -e postman/Restful-Booker-local.postman_environment.json --folder "Ping" --folder "Auth" --folder "Create booking" --folder "Get booking by ID" --folder "Search bookings" --folder "Update booking" --folder "Partial update booking" --folder "Delete booking"
```

Data-driven runs:

```
newman run postman/Restful-Booker.postman_collection.json -e postman/Restful-Booker-local.postman_environment.json --folder "Auth - invalid credentials" -d postman/data/auth-invalid.json
```

```
newman run postman/Restful-Booker.postman_collection.json -e postman/Restful-Booker-local.postman_environment.json --folder "Create booking - body variations" -d postman/data/create-body-cases.json
```

```
newman run postman/Restful-Booker.postman_collection.json -e postman/Restful-Booker-local.postman_environment.json --folder "Update booking - body variations" -d postman/data/put-body-cases.json
```

To use Postman instead, import the collection and the environment from `postman/` and select the environment `Restful-Booker - local`. The environment variable `baseUrl` is `http://localhost:3001`; change it to point the tests at another instance.

## Test Design

- **Independent tests.** Every request creates its own token and booking in its pre-request script, so tests do not depend on each other or on fixed booking IDs.
- **Known issues.** The tests are written for the expected behaviour. When the API behaves differently, the assertion is wrapped with a `knownIssue("FND-xx", ...)` helper. The check is reported as skipped and tagged with the finding code. If the defect is fixed and the check starts passing, the test fails with a message asking to remove the wrapper, so the tag never goes stale.
- **Fake data only.** All data is made up. The only credentials are the public demo account `admin` / `password123` documented by Restful-Booker.

## Results

- Report: https://bunny-ty.github.io/qa-api-postman/
- CI: the workflow in `.github/workflows/newman.yml` runs on every push to `main` and can be started manually. It starts Restful-Booker in Docker, runs the four Newman runs, builds the report page and deploys it to GitHub Pages.
- Latest run (22 Dec 2026): 71 assertions passed, 0 failed, 28 skipped as known issues.

### Confirmed defects

| ID | Defect | Severity |
|---|---|---|
| FND-01 | [`POST /auth` returns 200 for invalid credentials](docs/bug-reports/FND-01-auth-invalid-credentials-return-200.md) | Medium |
| FND-02 | [Booking accepted when check-out is before check-in](docs/bug-reports/FND-02-checkout-before-checkin-accepted.md) | Medium |
| FND-03 | [`POST /booking` returns 500 when a required field is missing](docs/bug-reports/FND-03-create-booking-missing-field-returns-500.md) | Medium |
| FND-04 | [Negative `totalprice` is accepted](docs/bug-reports/FND-04-negative-totalprice-accepted.md) | Medium |
| FND-05 | [`GET /booking` returns 500 for an invalid `checkin` filter](docs/bug-reports/FND-05-search-invalid-checkin-returns-500.md) | Medium |
| FND-06 | [Text `totalprice` is accepted and stored as null](docs/bug-reports/FND-06-text-totalprice-stored-as-null.md) | Medium |
| FND-07 | [Text `depositpaid` is accepted and stored as true](docs/bug-reports/FND-07-text-depositpaid-stored-as-true.md) | Medium |
| FND-08 | [Invalid `checkin` is accepted and stored as `0NaN-aN-aN`](docs/bug-reports/FND-08-invalid-checkin-stored-as-nan.md) | Medium |
| FND-09 | [`POST /booking` returns 500 for a wrong or missing Content-Type](docs/bug-reports/FND-09-wrong-content-type-returns-500.md) | Low |
| FND-10 | [PUT, PATCH and DELETE return 405 for a booking that does not exist](docs/bug-reports/FND-10-nonexistent-booking-returns-405.md) | Medium |
| FND-11 | [`PATCH` with only `checkin` corrupts `checkout`](docs/bug-reports/FND-11-patch-checkin-only-corrupts-checkout.md) | High |

## Commit Convention

Every commit starts with the Jira ticket key: `PROJECT-xx: message`