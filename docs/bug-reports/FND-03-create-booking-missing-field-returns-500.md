# FND-03: POST /booking returns 500 when a required field is missing

| Field | Value |
|---|---|
| ID | FND-03 |
| Component | `POST /booking` |
| Severity | Major (proposed by the tester) |
| Status | Open |
| Environment | Restful-Booker, pinned commit `619d031`, Docker, `http://localhost:3001` |
| Reproduced on | 2026-12-22 (missing `firstname` with curl); other fields observed in the Newman run |
| Found by | TC-CREATE-04 to TC-CREATE-09 (skipped as known issue FND-03 in Newman) |

## Summary

When a required field is missing from the request body, `POST /booking` fails with `500 Internal Server Error`. A request with invalid input is a client error and should be answered with `400 Bad Request`.

## Steps to reproduce

1. Start Restful-Booker locally (Docker, port 3001).
2. Send a create-booking request without the `firstname` field:

```
curl -s -i -X POST http://localhost:3001/booking -H "Content-Type: application/json" -H "Accept: application/json" -d "{\"lastname\":\"Guest\",\"totalprice\":150,\"depositpaid\":true,\"bookingdates\":{\"checkin\":\"2027-01-10\",\"checkout\":\"2027-01-15\"}}"
```

## Expected result

HTTP `400 Bad Request`, and no booking created.

## Actual result

HTTP `500 Internal Server Error` with the plain text body `Internal Server Error`.

```
HTTP/1.1 500 Internal Server Error
Content-Type: text/plain; charset=utf-8
Content-Length: 21

Internal Server Error
```

## Other inputs with the same result

| Test case | Input | Status returned |
|---|---|---|
| TC-CREATE-04 | Missing `firstname` | 500 |
| TC-CREATE-05 | Missing `lastname` | 500 |
| TC-CREATE-06 | Missing `totalprice` | 500 |
| TC-CREATE-07 | Missing `depositpaid` | 500 |
| TC-CREATE-08 | Missing `bookingdates` | 500 |
| TC-CREATE-09 | Empty JSON object | 500 |

## Comparison

`PUT /booking/{id}` with a missing field is rejected with `400` (TC-PUT-05 passes). The validation exists, but `POST /booking` reports the same failure as a server error.

## Impact

A client cannot tell a bad request from a real server fault. Monitoring will count ordinary input mistakes as server errors.

## Evidence

- Newman report: the six cases above appear as skipped tests tagged `[Known issue FND-03]`, with the message `expected 500 to equal 400`.
- Test case definitions: `docs/test-cases/test-cases.md`.