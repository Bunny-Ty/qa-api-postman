# FND-11: PATCH with only checkin corrupts checkout

| Field | Value |
|---|---|
| ID | FND-11 |
| Component | `PATCH /booking/{id}` |
| Severity | High |
| Status | Open |
| Environment | Restful-Booker, pinned commit `619d031`, Docker, `http://localhost:3001` |
| Reproduced on | 2026-12-22 (curl) |
| Found by | TC-PATCH-03 (skipped as known issue FND-11 in Newman) |

## Summary

A partial update that sends only `bookingdates.checkin` replaces the whole `bookingdates` object. The check-out date is not kept: it is saved as the broken string `0NaN-aN-aN`. A partial update should change only the fields that were sent.

## Steps to reproduce

1. Start Restful-Booker locally (Docker, port 3001).
2. Create a booking with check-in `2027-01-10` and check-out `2027-01-15`:

```
curl -s -i -X POST http://localhost:3001/booking -H "Content-Type: application/json" -H "Accept: application/json" -d "{\"firstname\":\"Test\",\"lastname\":\"Guest\",\"totalprice\":150,\"depositpaid\":true,\"bookingdates\":{\"checkin\":\"2027-01-10\",\"checkout\":\"2027-01-15\"}}"
```

The response contains `"bookingid":16` in this run. Use the ID returned in your run.

3. Change only the check-in date. The request uses the public demo account `admin` / `password123` documented by Restful-Booker:

```
curl -s -i -X PATCH http://localhost:3001/booking/16 -u admin:password123 -H "Content-Type: application/json" -H "Accept: application/json" -d "{\"bookingdates\":{\"checkin\":\"2026-11-01\"}}"
```

4. Read the booking back:

```
curl -s -i http://localhost:3001/booking/16 -H "Accept: application/json"
```

## Expected result

The check-in date changes to `2026-11-01` and the check-out date stays `2027-01-15`.

## Actual result

The check-in date changes, but the check-out date becomes `0NaN-aN-aN`. Reading the booking back shows the same value, so the data is stored this way.

```
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 139

{"firstname":"Test","lastname":"Guest","totalprice":150,"depositpaid":true,"bookingdates":{"checkin":"2026-11-01","checkout":"0NaN-aN-aN"}}
```

## Impact

A normal partial update destroys data that the client did not touch. The original check-out date is lost and cannot be recovered from the API.

## Evidence

- Newman report: TC-PATCH-03 appears as a skipped test tagged `[Known issue FND-11]`, because the booking after the update does not match the expected dates.
- Test case definitions: `docs/test-cases/test-cases.md`.