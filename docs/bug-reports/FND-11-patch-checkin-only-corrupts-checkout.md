# FND-11: A partial update of checkin corrupts checkout

| Field | Value |
|---|---|
| ID | FND-11 |
| Component | `PATCH /booking/{id}` |
| Severity | Major (proposed by the tester) |
| Status | Open |
| Environment | Restful-Booker, pinned commit `619d031`, Docker, `http://localhost:3001` |
| Reproduced on | 2026-12-22 (curl) |
| Found by | TC-PATCH-03 (skipped as known issue FND-11 in Newman) |

## Summary

A `PATCH` that sends only `bookingdates.checkin` should leave `checkout` unchanged. Instead, the update succeeds and `checkout` is overwritten with the broken text `0NaN-aN-aN`.

## Steps to reproduce

1. Start Restful-Booker locally (Docker, port 3001).
2. Create a booking (the example below returned `bookingid` 16):

```
curl -s -X POST http://localhost:3001/booking -H "Content-Type: application/json" -H "Accept: application/json" -d "{\"firstname\":\"Test\",\"lastname\":\"Guest\",\"totalprice\":150,\"depositpaid\":true,\"bookingdates\":{\"checkin\":\"2027-01-10\",\"checkout\":\"2027-01-15\"}}"
```

3. Get a token with the public demo account:

```
curl -s -X POST http://localhost:3001/auth -H "Content-Type: application/json" -d "{\"username\":\"admin\",\"password\":\"password123\"}"
```

4. Update only `checkin` (replace `<token>` with the token from step 3):

```
curl -s -i -X PATCH http://localhost:3001/booking/16 -H "Content-Type: application/json" -H "Accept: application/json" -H "Cookie: token=<token>" -d "{\"bookingdates\":{\"checkin\":\"2026-11-01\"}}"
```

5. Read the booking again:

```
curl -s http://localhost:3001/booking/16 -H "Accept: application/json"
```

## Expected result

HTTP `200 OK`, `checkin` becomes `2026-11-01` and `checkout` stays `2027-01-15`.

## Actual result

HTTP `200 OK`, but `checkout` is returned as `0NaN-aN-aN`. The GET in step 5 shows the same value, so the damage is saved.

```
{"firstname":"Test","lastname":"Guest","totalprice":150,"depositpaid":true,"bookingdates":{"checkin":"2026-11-01","checkout":"0NaN-aN-aN"}}
```

## Impact

A normal partial update destroys a field that the client did not touch. Valid data is lost and replaced with an unusable value, and there is no error to warn the client.

## Evidence

- Newman report: TC-PATCH-03 appears as a skipped test tagged `[Known issue FND-11]`.
- Test case definitions: `docs/test-cases/test-cases.md`.