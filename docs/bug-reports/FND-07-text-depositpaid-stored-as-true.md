# FND-07: A text depositpaid is accepted and stored as true

| Field | Value |
|---|---|
| ID | FND-07 |
| Component | `POST /booking` |
| Severity | Major (proposed by the tester) |
| Status | Open |
| Environment | Restful-Booker, pinned commit `619d031`, Docker, `http://localhost:3001` |
| Reproduced on | 2026-12-22 (curl) |
| Found by | TC-CREATE-14 (skipped as known issue FND-07 in Newman) |

## Summary

The API does not check the type of `depositpaid`. When the value is text instead of a boolean, the request is accepted and the value is saved as `true`.

## Steps to reproduce

1. Start Restful-Booker locally (Docker, port 3001).
2. Create a booking with `depositpaid` set to the text `abc`:

```
curl -s -i -X POST http://localhost:3001/booking -H "Content-Type: application/json" -H "Accept: application/json" -d "{\"firstname\":\"Test\",\"lastname\":\"Guest\",\"totalprice\":150,\"depositpaid\":\"abc\",\"bookingdates\":{\"checkin\":\"2027-01-10\",\"checkout\":\"2027-01-15\"}}"
```

## Expected result

HTTP `400 Bad Request`, because `depositpaid` must be `true` or `false`. No booking should be created.

## Actual result

HTTP `200 OK`. A booking is created and `depositpaid` comes back as `true`.

```
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 166

{"bookingid":14,"booking":{"firstname":"Test","lastname":"Guest","totalprice":150,"depositpaid":true,"bookingdates":{"checkin":"2027-01-10","checkout":"2027-01-15"}}}
```

## Impact

Wrong input is turned into a valid-looking value without any warning. A booking can be recorded as deposit paid when the client never sent a real boolean.

## Evidence

- Newman report: TC-CREATE-14 appears as a skipped test tagged `[Known issue FND-07]`, with the message `expected 200 to equal 400`.
- Test case definitions: `docs/test-cases/test-cases.md`.