# API Test Cases: Restful-Booker
 
60 test cases for 8 endpoints. Expected results describe what the API **should** do (API documentation and common REST conventions), not what it does today. Cases linked to a known issue are expected to fail until the issue is fixed.
 
## Conventions
 
- **Base URL:** `{{baseUrl}}` (local Docker, `http://localhost:3001`).
- **Valid body:** `{"firstname":"Test","lastname":"Guest","totalprice":150,"depositpaid":true,"bookingdates":{"checkin":"2026-12-31","checkout":"2027-12-31"},"additionalneeds":"Breakfast"}`
- **Token:** obtained from `POST /auth` with the public demo credentials. `{{token}}` is sent as `Cookie: token={{token}}`.
- **Booking ID:** never hard-coded. Each test that needs a booking creates one first and uses `{{bookingId}}` from the response.
- **Test data:** fake data only.
- `_` means no input data.
- **Type:** Smoke, Functional or Negative. **Auto:** Yes means it will be automated in Postman and Newman.
- **Known issue:** finding code from the exploratory testing (FND-xx), `-` if none.
 
## Summary
 
| Endpoint | Smoke | Functional | Negative | Total |
| --- | --- | --- | --- | --- |
| GET /ping | 1 | 0 | 0 | 1 |
| POST /auth | 1 | 0 | 6 | 7 |
| GET /booking/{id} | 1 | 1 | 2 | 4 |
| GET /booking | 1 | 4 | 3 | 8 |
| POST /booking | 1 | 5 | 13 | 19 |
| PUT /booking/{id} | 1 | 1 | 7 | 9 |
| PATCH /booking/{id} | 1 | 2 | 4 | 7 |
| DELETE /booking/{id} | 1 | 1 | 3 | 5 |
| **Total** | **8** | **14** | **38** | **60** |
 
## Test cases
 
| No. | ID | Endpoint | Test case | Input data | Expected result | Type | Auto | Known issue |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | TC-PING-01 | GET /ping | Health check returns Created | _ | `201 Created` | Smoke | Yes | - |
| 2 | TC-AUTH-01 | POST /auth | Login with valid credentials | `{"username":"admin","password":"password123"}` | `200`, body has a non-empty `token` | Smoke | Yes | - |
| 3 | TC-AUTH-02 | POST /auth | Login with wrong password | `{"username":"admin","password":"wrong"}` | `401`, no `token` in body | Negative | Yes | FND-01 |
| 4 | TC-AUTH-03 | POST /auth | Login with wrong username | `{"username":"nobody","password":"password123"}` | `401`, no `token` in body | Negative | Yes | FND-01 |
| 5 | TC-AUTH-04 | POST /auth | Login with empty JSON object | `{}` | `401`, no `token` in body | Negative | Yes | FND-01 |
| 6 | TC-AUTH-05 | POST /auth | Password is case sensitive | `{"username":"admin","password":"Password123"}` | `401`, no `token` in body | Negative | Yes | FND-01 |
| 7 | TC-AUTH-06 | POST /auth | Username is case sensitive | `{"username":"Admin","password":"password123"}` | `401`, no `token` in body | Negative | Yes | FND-01 |
| 8 | TC-AUTH-07 | POST /auth | Login with empty password | `{"username":"admin","password":""}` | `401`, no `token` in body | Negative | Yes | FND-01 |
| 9 | TC-GET-01 | GET /booking/{id} | Get an existing booking (sent twice) | Booking created with the valid body; `GET /booking/{{bookingId}}` twice | `200`, body equals the created data, both responses identical | Smoke | Yes | - |
| 10 | TC-GET-02 | GET /booking/{id} | Response fields have correct data types | `GET /booking/{{bookingId}}` | `200`; `firstname` and `lastname` are strings, `totalprice` is a number, `depositpaid` is a boolean, `bookingdates.checkin` and `checkout` are date strings | Functional | Yes | - |
| 11 | TC-GET-03 | GET /booking/{id} | Get a booking that does not exist | `GET /booking/999999` | `404 Not Found` | Negative | Yes | - |
| 12 | TC-GET-04 | GET /booking/{id} | Get a booking with a non-numeric ID | `GET /booking/abc` | `404 Not Found` | Negative | Yes | - |
| 13 | TC-SEARCH-01 | GET /booking | List all booking IDs | Booking created first; `GET /booking` | `200`, array of `{"bookingid": n}`, includes the new `{{bookingId}}` | Smoke | Yes | - |
| 14 | TC-SEARCH-02 | GET /booking | Filter by first name | `?firstname=Test` | `200`, includes the new booking | Functional | Yes | - |
| 15 | TC-SEARCH-03 | GET /booking | Filter by last name | `?lastname=Guest` | `200`, includes the new booking | Functional | Yes | - |
| 16 | TC-SEARCH-04 | GET /booking | Filter by first name and last name | `?firstname=Test&lastname=Guest` | `200`, includes the new booking | Functional | Yes | - |
| 17 | TC-SEARCH-05 | GET /booking | Filter by check-in and check-out dates | `?checkin=2026-12-31&checkout=2027-12-31` | `200`, array is valid; booking dates satisfy the filter | Functional | Yes | - |
| 18 | TC-SEARCH-06 | GET /booking | Filter with a name that matches nothing | `?firstname=Nobody` | `200`, empty array `[]` | Negative | Yes | - |
| 19 | TC-SEARCH-07 | GET /booking | Filter with an invalid date | `?checkin=abc` | `400 Bad Request` | Negative | Yes | FND-05 |
| 20 | TC-SEARCH-08 | GET /booking | Filter with check-in after check-out | `?checkin=2027-12-31&checkout=2026-12-01` | `200`, empty array `[]` | Negative | Yes | - |
| 21 | TC-CREATE-01 | POST /booking | Create a booking with the valid body | Valid body | `200`, response has `bookingid` and `booking` equal to the input | Smoke | Yes | - |
| 22 | TC-CREATE-02 | POST /booking | Create a booking without the optional field | Valid body without `additionalneeds` | `200`, booking created | Functional | Yes | - |
| 23 | TC-CREATE-03 | POST /booking | Create the same booking twice | Valid body sent twice | `200` both times, two different `bookingid` values | Functional | Yes | - |
| 24 | TC-CREATE-04 | POST /booking | Missing `firstname` | Valid body without `firstname` | `400 Bad Request`, no booking created | Negative | Yes | FND-03 |
| 25 | TC-CREATE-05 | POST /booking | Missing `lastname` | Valid body without `lastname` | `400 Bad Request`, no booking created | Negative | Yes | FND-03 |
| 26 | TC-CREATE-06 | POST /booking | Missing `totalprice` | Valid body without `totalprice` | `400 Bad Request`, no booking created | Negative | Yes | FND-03 |
| 27 | TC-CREATE-07 | POST /booking | Missing `depositpaid` | Valid body without `depositpaid` | `400 Bad Request`, no booking created | Negative | Yes | FND-03 |
| 28 | TC-CREATE-08 | POST /booking | Missing `bookingdates` | Valid body without `bookingdates` | `400 Bad Request`, no booking created | Negative | Yes | FND-03 |
| 29 | TC-CREATE-09 | POST /booking | Empty JSON object | `{}` | `400 Bad Request`, no booking created | Negative | Yes | FND-03 |
| 30 | TC-CREATE-10 | POST /booking | Negative `totalprice` | Valid body with `"totalprice":-100` | `400 Bad Request`, no booking created | Negative | Yes | FND-04 |
| 31 | TC-CREATE-11 | POST /booking | `totalprice` is text | Valid body with `"totalprice":"abc"` | `400 Bad Request`, no booking created | Negative | Yes | FND-06 |
| 32 | TC-CREATE-12 | POST /booking | Check-out before check-in | Valid body with `checkin` `2027-12-31`, `checkout` `2026-12-31` | `400 Bad Request`, no booking created | Negative | Yes | FND-02 |
| 33 | TC-CREATE-13 | POST /booking | Invalid `checkin` value | Valid body with `"checkin":"abc"` | `400 Bad Request`, no booking created | Negative | Yes | FND-08 |
| 34 | TC-CREATE-14 | POST /booking | `depositpaid` is text | Valid body with `"depositpaid":"abc"` | `400 Bad Request`, no booking created | Negative | Yes | FND-07 |
| 35 | TC-CREATE-15 | POST /booking | Name with an apostrophe | Valid body with `"lastname":"O'Brien"` | `200`, `lastname` stored as `O'Brien` | Functional | Yes | - |
| 36 | TC-CREATE-16 | POST /booking | Name with Vietnamese accents | Valid body with `"firstname":"Hòa"` | `200`, `firstname` stored as `Hòa` | Functional | Yes | - |
| 37 | TC-CREATE-17 | POST /booking | Spaces around a name are trimmed | Valid body with `"firstname":" Test "` | `200`, `firstname` stored as `Test` | Functional | Yes | - |
| 38 | TC-CREATE-18 | POST /booking | Wrong `Content-Type` | Valid body sent with `Content-Type: text/plain` | `415 Unsupported Media Type` | Negative | Yes | FND-09 |
| 39 | TC-CREATE-19 | POST /booking | No `Content-Type` header | Valid body sent without `Content-Type` | `415 Unsupported Media Type` | Negative | Yes | FND-09 |
| 40 | TC-PUT-01 | PUT /booking/{id} | Full update with a valid token | Booking created first; changed full body (for example `firstname` `Updated`, `totalprice` `200`); `Cookie: token={{token}}` | `200`, response equals the new data; `GET /booking/{{bookingId}}` shows the new data | Smoke | Yes | - |
| 41 | TC-PUT-02 | PUT /booking/{id} | Full update with Basic auth | Changed full body; `Authorization: Basic YWRtaW46cGFzc3dvcmQxMjM=` | `200`, booking updated | Functional | Yes | - |
| 42 | TC-PUT-03 | PUT /booking/{id} | Update without a token | Changed full body, no auth header | `403 Forbidden`, booking unchanged | Negative | Yes | - |
| 43 | TC-PUT-04 | PUT /booking/{id} | Update with an invalid token | Changed full body; `Cookie: token=invalid` | `403 Forbidden`, booking unchanged | Negative | Yes | - |
| 44 | TC-PUT-05 | PUT /booking/{id} | Update with `firstname` missing | Valid token; body without `firstname` | `400 Bad Request`, booking unchanged | Negative | Yes | - |
| 45 | TC-PUT-06 | PUT /booking/{id} | Update with negative `totalprice` | Valid token; full body with `"totalprice":-100` | `400 Bad Request`, booking unchanged | Negative | Yes | FND-04 |
| 46 | TC-PUT-07 | PUT /booking/{id} | Update with `totalprice` as text | Valid token; full body with `"totalprice":"abc"` | `400 Bad Request`, booking unchanged | Negative | Yes | FND-06 |
| 47 | TC-PUT-08 | PUT /booking/{id} | Update with check-out before check-in | Valid token; full body with `checkin` `2027-12-31`, `checkout` `2026-12-31` | `400 Bad Request`, booking unchanged | Negative | Yes | FND-02 |
| 48 | TC-PUT-09 | PUT /booking/{id} | Update a booking that does not exist | Valid token; full body; `PUT /booking/999999` | `404 Not Found` | Negative | Yes | FND-10 |
| 49 | TC-PATCH-01 | PATCH /booking/{id} | Change one field | Valid token; `{"firstname":"Patched"}` | `200`, `firstname` is `Patched`, all other fields unchanged | Smoke | Yes | - |
| 50 | TC-PATCH-02 | PATCH /booking/{id} | Change several fields | Valid token; `{"firstname":"Patched","totalprice":300}` | `200`, both fields changed, others unchanged | Functional | Yes | - |
| 51 | TC-PATCH-03 | PATCH /booking/{id} | Change only `checkin` | Valid token; `{"bookingdates":{"checkin":"2026-11-01"}}` | `200`, `checkin` changed, `checkout` unchanged | Functional | Yes | FND-11 |
| 52 | TC-PATCH-04 | PATCH /booking/{id} | Partial update without a token | `{"firstname":"Patched"}`, no auth header | `403 Forbidden`, booking unchanged | Negative | Yes | - |
| 53 | TC-PATCH-05 | PATCH /booking/{id} | Partial update with an invalid token | `{"firstname":"Patched"}`; `Cookie: token=invalid` | `403 Forbidden`, booking unchanged | Negative | Yes | - |
| 54 | TC-PATCH-06 | PATCH /booking/{id} | Partial update with negative `totalprice` | Valid token; `{"totalprice":-100}` | `400 Bad Request`, booking unchanged | Negative | Yes | FND-04 |
| 55 | TC-PATCH-07 | PATCH /booking/{id} | Partial update of a booking that does not exist | Valid token; `{"firstname":"Patched"}`; `PATCH /booking/999999` | `404 Not Found` | Negative | Yes | FND-10 |
| 56 | TC-DEL-01 | DELETE /booking/{id} | Delete with a valid token | Booking created first; `Cookie: token={{token}}`, no body | `201 Created`; `GET /booking/{{bookingId}}` afterwards returns `404` | Smoke | Yes | - |
| 57 | TC-DEL-02 | DELETE /booking/{id} | Delete without a token | No auth header, no body | `403 Forbidden`, booking still exists | Negative | Yes | - |
| 58 | TC-DEL-03 | DELETE /booking/{id} | Delete with an invalid token | `Cookie: token=invalid`, no body | `403 Forbidden`, booking still exists | Negative | Yes | - |
| 59 | TC-DEL-04 | DELETE /booking/{id} | Delete a booking that does not exist or was already deleted | Valid token, no body; `DELETE /booking/999999` | `404 Not Found` | Negative | Yes | FND-10 |
| 60 | TC-DEL-05 | DELETE /booking/{id} | Deleting one booking keeps another booking | Two bookings created; delete the first | First `GET` returns `404`; second `GET` returns `200` | Functional | Yes | - |
 
## Known issues referenced
 
| Code | Finding | Proposed severity |
| --- | --- | --- |
| FND-01 | Wrong credentials return `200` with `{"reason":"Bad credentials"}` | Minor |
| FND-02 | Check-out before check-in is stored (POST, PUT) | Major |
| FND-03 | Missing required field returns `500` (POST; PUT correctly returns `400`) | Major |
| FND-04 | Negative `totalprice` is stored (POST, PUT, PATCH) | Major |
| FND-05 | `GET /booking?checkin=abc` returns `500` | Major |
| FND-06 | `totalprice` as text is stored as `null` (POST, PUT) | Major |
| FND-07 | `depositpaid` as text is coerced to `true` (POST, PUT) | Major |
| FND-08 | Invalid `checkin` is stored as `0NaN-aN-aN` (POST) | Major |
| FND-09 | Wrong or missing `Content-Type` returns `500` | Minor |
| FND-10 | Nonexistent ID returns `405` instead of `404` (PUT, PATCH, DELETE) | Minor |
| FND-11 | `PATCH` with only `checkin` corrupts `checkout` to `0NaN-aN-aN` | Major |
 