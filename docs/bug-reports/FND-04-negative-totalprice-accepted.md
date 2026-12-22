# FND-04: Negative totalprice is accepted

| Field | Value |
|---|---|
| ID | FND-04 |
| Component | `POST /booking`, `PUT /booking/{id}`, `PATCH /booking/{id}` |
| Severity | Major (proposed by the tester) |
| Status | Open |
| Environment | Restful-Booker, pinned commit `619d031`, Docker, `http://localhost:3001` |
| Reproduced on | 2026-12-22 (POST with curl); PUT and PATCH observed in the Newman run |
| Found by | TC-CREATE-10, TC-PUT-06, TC-PATCH-06 (skipped as known issue FND-04 in Newman) |

## Summary

The API does not check that `totalprice` is a valid amount. A negative price is accepted when creating a booking and when updating one.

## Steps to reproduce

1. Start Restful-Booker locally (Docker, port 3001).
2. Create a booking with `totalprice` set to `-100`:

```
curl -s -i -X POST http://localhost:3001/booking -H "Content-Type: application/json" -H "Accept: application/json" -d "{\"firstname\":\"Test\",\"lastname\":\"Guest\",\"totalprice\":-100,\"depositpaid\":true,\"bookingdates\":{\"checkin\":\"2027-01-10\",\"checkout\":\"2027-01-15\"}}"
```

## Expected result

HTTP `400 Bad Request`. A booking price cannot be negative, so the request should be rejected and no booking created.

## Actual result

HTTP `200 OK`. A booking is created and returned with the negative price.

```
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 167

{"bookingid":12,"booking":{"firstname":"Test","lastname":"Guest","totalprice":-100,"depositpaid":true,"bookingdates":{"checkin":"2027-01-10","checkout":"2027-01-15"}}}
```

## Same behaviour on update

| Test case | Request | Status returned | Expected |
|---|---|---|---|
| TC-CREATE-10 | `POST /booking` with a negative `totalprice` | 200 | 400 |
| TC-PUT-06 | `PUT /booking/{id}` with a negative `totalprice` | 200 | 400 |
| TC-PATCH-06 | `PATCH /booking/{id}` with a negative `totalprice` | 200 | 400 |

## Impact

Bookings with a negative price can be stored, which makes any total or revenue calculation wrong.

## Evidence

- Newman report: the three cases above appear as skipped tests tagged `[Known issue FND-04]`, with the message `expected 200 to equal 400`.
- Test case definitions: `docs/test-cases/test-cases.md`.