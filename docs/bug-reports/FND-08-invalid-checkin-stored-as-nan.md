# FND-08: An invalid checkin date is accepted and stored as 0NaN-aN-aN

| Field | Value |
|---|---|
| ID | FND-08 |
| Component | `POST /booking` |
| Severity | Medium |
| Status | Open |
| Environment | Restful-Booker, pinned commit `619d031`, Docker, `http://localhost:3001` |
| Reproduced on | 2026-12-22 (curl) |
| Found by | TC-CREATE-13 (skipped as known issue FND-08 in Newman) |

## Summary

The API does not check that `bookingdates.checkin` is a valid date. When the value is text such as `abc`, the request is accepted and the date is saved as the broken string `0NaN-aN-aN`.

## Steps to reproduce

1. Start Restful-Booker locally (Docker, port 3001).
2. Create a booking with `checkin` set to the text `abc`:

```
curl -s -i -X POST http://localhost:3001/booking -H "Content-Type: application/json" -H "Accept: application/json" -d "{\"firstname\":\"Test\",\"lastname\":\"Guest\",\"totalprice\":150,\"depositpaid\":true,\"bookingdates\":{\"checkin\":\"abc\",\"checkout\":\"2027-01-15\"}}"
```

## Expected result

HTTP `400 Bad Request`, because `checkin` must be a valid date. No booking should be created.

## Actual result

HTTP `200 OK`. A booking is created and the check-in date comes back as `0NaN-aN-aN`.

```
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 166

{"bookingid":15,"booking":{"firstname":"Test","lastname":"Guest","totalprice":150,"depositpaid":true,"bookingdates":{"checkin":"0NaN-aN-aN","checkout":"2027-01-15"}}}
```

## Impact

A booking with a meaningless check-in date is stored without any error. Any search or report that reads this date gets a value that is not a date.

## Evidence

- Newman report: TC-CREATE-13 appears as a skipped test tagged `[Known issue FND-08]`, with the message `expected 200 to equal 400`.
- Test case definitions: `docs/test-cases/test-cases.md`.