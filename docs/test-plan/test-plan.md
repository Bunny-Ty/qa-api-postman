# Test Plan: Restful-Booker API
 
## 1. Overview
 
Restful-Booker is a REST API for hotel bookings. It supports creating, reading, updating and deleting bookings, with token authentication for changes to existing bookings.
 
This project tests the API with Postman and runs the same collection from the command line with Newman.
 
## 2. Objectives
 
- Verify that each endpoint behaves as documented.
- Verify that invalid input is rejected.
- Verify that bookings cannot be changed or deleted without authorization.
- Run the tests automatically in CI and publish a report.
 
## 3. Scope
 
### In scope
 
| Method | Endpoint | Purpose | Authorization |
| --- | --- | --- | --- |
| GET | `/ping` | Health check | No |
| POST | `/auth` | Get a token | Username and password |
| GET | `/booking` | List and search booking IDs | No |
| GET | `/booking/{id}` | Get one booking | No |
| POST | `/booking` | Create a booking | No |
| PUT | `/booking/{id}` | Update a whole booking | Required |
| PATCH | `/booking/{id}` | Update part of a booking | Required |
| DELETE | `/booking/{id}` | Delete a booking | Required |
 
Request and response format: JSON.
 
### Out of scope
 
- XML and URL-encoded formats.
- Performance and load testing.
- Penetration testing.
 
## 4. Test approach
 
| Type | What is checked |
| --- | --- |
| Smoke | The service is up and the main flow works |
| Functional | Create, read, update, delete and search |
| Negative | Missing fields, wrong types, invalid values, unknown IDs |
| Authorization | Requests with no token or an invalid token |
| Data-driven | The same request run with several data sets |
| Response checks | Status code, body fields and data types |
 
The test basis is the official API documentation. Where the documentation does not define a behavior, common HTTP conventions are used, and the report says so.
 
## 5. Test environment
 
| Item | Value |
| --- | --- |
| Default environment | Local, in Docker, `http://localhost:3001` |
| Source commit | `619d03162c050baae7d22fdcf983a22f9da6faed` |
| Alternative environment | Public site, `https://restful-booker.herokuapp.com` |
| Tools | Postman, Newman, GitHub Actions |
 
The local environment is the reference for test results. It can be restarted and nobody else changes its data. Results on the public site may differ.
 
## 6. Test data
 
- Only fake data is used.
- The login is the public demo account from the API documentation.
- Each run creates the bookings it needs and does not rely on existing IDs.
 
## 7. Entry and exit criteria
 
**Entry**
 
- The API is running and `GET /ping` returns `201`.
- The Postman environment is selected.
 
**Exit**
 
- All planned test cases have been run.
- Each failure is reported as a bug or explained.
- The CI report is published.
 
## 8. Defect severity
 
| Severity | Meaning |
| --- | --- |
| Major | Invalid data is stored, the server fails, or access control is broken |
| Minor | Behavior is unexpected, but no data or access is affected |
 
## 9. Risks
 
| Risk | Mitigation |
| --- | --- |
| Data is kept in memory and is lost on restart | Each run creates its own data |
| The public site is shared and changes over time | Use the local environment as the reference |
| A token stops working after a restart | Request a new token at the start of each run |
 
## 10. Deliverables
 
- Test plan and test cases.
- Postman collection and environment files.
- Newman report from CI.
- Bug reports.
- README.
 
## 11. Confirmed findings

The tests were run against the local instance (commit `619d031`) on 2026-12-22. Eleven defects are confirmed and documented as bug reports in `docs/bug-reports/`. Severity follows section 8.

| ID | Finding | Severity |
|---|---|---|
| [FND-01](../bug-reports/FND-01-auth-invalid-credentials-return-200.md) | `POST /auth` returns 200 for invalid credentials | Minor |
| [FND-02](../bug-reports/FND-02-checkout-before-checkin-accepted.md) | Booking accepted when check-out is before check-in | Major |
| [FND-03](../bug-reports/FND-03-create-booking-missing-field-returns-500.md) | `POST /booking` returns 500 when a required field is missing | Major |
| [FND-04](../bug-reports/FND-04-negative-totalprice-accepted.md) | Negative `totalprice` is accepted | Major |
| [FND-05](../bug-reports/FND-05-search-invalid-checkin-returns-500.md) | `GET /booking` returns 500 for an invalid `checkin` filter | Major |
| [FND-06](../bug-reports/FND-06-text-totalprice-stored-as-null.md) | Text `totalprice` is accepted and stored as null | Major |
| [FND-07](../bug-reports/FND-07-text-depositpaid-stored-as-true.md) | Text `depositpaid` is accepted and stored as true | Major |
| [FND-08](../bug-reports/FND-08-invalid-checkin-stored-as-nan.md) | Invalid `checkin` is accepted and stored as `0NaN-aN-aN` | Major |
| [FND-09](../bug-reports/FND-09-wrong-content-type-returns-500.md) | `POST /booking` returns 500 for a wrong or missing Content-Type | Major |
| [FND-10](../bug-reports/FND-10-nonexistent-booking-returns-405.md) | PUT, PATCH and DELETE return 405 for a booking that does not exist | Minor |
| [FND-11](../bug-reports/FND-11-patch-checkin-only-corrupts-checkout.md) | `PATCH` with only `checkin` corrupts `checkout` | Major |

Passed: `PATCH` without a token returns 403.

Note: `GET /ping` and `DELETE /booking/{id}` return `201`, while creating a booking returns `200`. This is the documented behavior, so it is not a defect.
 