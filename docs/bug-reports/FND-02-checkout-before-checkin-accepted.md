# FND-02: Booking is accepted when check-out is before check-in

| Field | Value |
|---|---|
| ID | FND-02 |
| Component | `POST /booking`, `PUT /booking/{id}` |
| Severity | Major (proposed by the tester) |
| Status | Open |
| Environment | Restful-Booker, pinned commit `619d031`, Docker, `http://localhost:3001` |
| Reproduced on | 2026-12-22 (POST with curl); PUT observed in the Newman run |
| Found by | TC-CREATE-12, TC-PUT-08 (skipped as known issue FND-02 in Newman) |

## Summary

The API does not check the order of the booking dates. A booking whose check-out date is before its check-in date is accepted and created.

## Steps to reproduce

1. Start Restful-Booker locally (Docker, port 3001).
2. Create a booking whose check-out (`2027-01-05`) is before its check-in (`2027-01-10`):

```
curl -s -i -X POST http://localhost:3001/booking -H "Content-Type: application/json" -H "Accept: application/json" -d "{\"firstname\":\"Test\",\"lastname\":\"Guest\",\"totalprice\":150,\"depositpaid\":true,\"bookingdates\":{\"checkin\":\"2027-01-10\",\"checkout\":\"2027-01-05\"}}"
```

## Expected result

HTTP `400 Bad Request`. A stay cannot end before it starts, so the request should be rejected and no booking created.

## Actual result

HTTP `200 OK`. A booking is created and returned with the dates as sent.

```
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 166

{"bookingid":11,"booking":{"firstname":"Test","lastname":"Guest","totalprice":150,"depositpaid":true,"bookingdates":{"checkin":"2027-01-10","checkout":"2027-01-05"}}}
```

## Same behaviour on update

`PUT /booking/{id}` with the same date order also answers `200` instead of `400` (TC-PUT-08, Newman run).

## Impact

Invalid stays can be stored. Anything that later calculates the length of a stay or searches by date range works on inconsistent data.

## Evidence

- Newman report: TC-CREATE-12 and TC-PUT-08 appear as skipped tests tagged `[Known issue FND-02]`, with the message `expected 200 to equal 400`.
- Test case definitions: `docs/test-cases/test-cases.md`.