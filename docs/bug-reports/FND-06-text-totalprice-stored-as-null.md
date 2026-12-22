# FND-06: A text totalprice is accepted and stored as null

| Field | Value |
|---|---|
| ID | FND-06 |
| Component | `POST /booking`, `PUT /booking/{id}` |
| Severity | Major (proposed by the tester) |
| Status | Open |
| Environment | Restful-Booker, pinned commit `619d031`, Docker, `http://localhost:3001` |
| Reproduced on | 2026-12-22 (POST with curl); PUT observed in the Newman run |
| Found by | TC-CREATE-11, TC-PUT-07 (skipped as known issue FND-06 in Newman) |

## Summary

The API does not check the type of `totalprice`. When the value is text instead of a number, the request is accepted and the price is saved as `null`.

## Steps to reproduce

1. Start Restful-Booker locally (Docker, port 3001).
2. Create a booking with `totalprice` set to the text `abc`:

```
curl -s -i -X POST http://localhost:3001/booking -H "Content-Type: application/json" -H "Accept: application/json" -d "{\"firstname\":\"Test\",\"lastname\":\"Guest\",\"totalprice\":\"abc\",\"depositpaid\":true,\"bookingdates\":{\"checkin\":\"2027-01-10\",\"checkout\":\"2027-01-15\"}}"
```

## Expected result

HTTP `400 Bad Request`, because `totalprice` must be a number. No booking should be created.

## Actual result

HTTP `200 OK`. A booking is created and the price comes back as `null`.

```
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 167

{"bookingid":13,"booking":{"firstname":"Test","lastname":"Guest","totalprice":null,"depositpaid":true,"bookingdates":{"checkin":"2027-01-10","checkout":"2027-01-15"}}}
```

## Same behaviour on update

| Test case | Request | Status returned | Expected |
|---|---|---|---|
| TC-CREATE-11 | `POST /booking` with a text `totalprice` | 200 | 400 |
| TC-PUT-07 | `PUT /booking/{id}` with a text `totalprice` | 200 | 400 |

## Impact

The wrong input is accepted without any error, and the price is silently lost. A booking can exist without a usable price.

## Evidence

- Newman report: the two cases above appear as skipped tests tagged `[Known issue FND-06]`, with the message `expected 200 to equal 400`.
- Test case definitions: `docs/test-cases/test-cases.md`.