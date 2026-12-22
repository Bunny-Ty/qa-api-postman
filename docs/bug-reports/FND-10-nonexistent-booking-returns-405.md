# FND-10: PUT, PATCH and DELETE return 405 for a booking that does not exist

| Field | Value |
|---|---|
| ID | FND-10 |
| Component | `PUT /booking/{id}`, `PATCH /booking/{id}`, `DELETE /booking/{id}` |
| Severity | Minor (proposed by the tester) |
| Status | Open |
| Environment | Restful-Booker, pinned commit `619d031`, Docker, `http://localhost:3001` |
| Reproduced on | 2026-12-22 (curl, all three methods) |
| Found by | TC-PUT-09, TC-PATCH-07, TC-DEL-04 (skipped as known issue FND-10 in Newman) |

## Summary

When the booking ID does not exist, the update and delete endpoints answer `405 Method Not Allowed`. The method is supported, only the resource is missing, so the correct answer is `404 Not Found`.

## Steps to reproduce

1. Start Restful-Booker locally (Docker, port 3001).
2. Send each request to an ID that does not exist (`999999`). The requests use the public demo account `admin` / `password123` documented by Restful-Booker.

Delete:

```
curl -s -i -X DELETE http://localhost:3001/booking/999999 -u admin:password123
```

Partial update:

```
curl -s -i -X PATCH http://localhost:3001/booking/999999 -u admin:password123 -H "Content-Type: application/json" -H "Accept: application/json" -d "{\"firstname\":\"Updated\"}"
```

Full update:

```
curl -s -i -X PUT http://localhost:3001/booking/999999 -u admin:password123 -H "Content-Type: application/json" -H "Accept: application/json" -d "{\"firstname\":\"Updated\",\"lastname\":\"Guest\",\"totalprice\":150,\"depositpaid\":true,\"bookingdates\":{\"checkin\":\"2027-01-10\",\"checkout\":\"2027-01-15\"}}"
```

## Expected result

HTTP `404 Not Found` for all three requests.

## Actual result

HTTP `405 Method Not Allowed` for all three requests, with the plain text body `Method Not Allowed`.

```
HTTP/1.1 405 Method Not Allowed
Content-Type: text/plain; charset=utf-8
Content-Length: 18

Method Not Allowed
```

## Results by method

| Test case | Request | Status returned | Expected |
|---|---|---|---|
| TC-DEL-04 | `DELETE /booking/999999` | 405 | 404 |
| TC-PATCH-07 | `PATCH /booking/999999` | 405 | 404 |
| TC-PUT-09 | `PUT /booking/999999` | 405 | 404 |

## Impact

A client cannot tell "this booking does not exist" from "this method is not supported". It may conclude that the endpoint itself is unavailable.

## Evidence

- Newman report: the three cases above appear as skipped tests tagged `[Known issue FND-10]`, with the message `expected 405 to equal 404`.
- Test case definitions: `docs/test-cases/test-cases.md`.