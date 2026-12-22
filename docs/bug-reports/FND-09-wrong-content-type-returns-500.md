# FND-09: POST /booking returns 500 for a wrong or missing Content-Type

| Field | Value |
|---|---|
| ID | FND-09 |
| Component | `POST /booking` |
| Severity | Low |
| Status | Open |
| Environment | Restful-Booker, pinned commit `619d031`, Docker, `http://localhost:3001` |
| Reproduced on | 2026-12-22 (wrong Content-Type with curl); missing Content-Type observed in the Newman run |
| Found by | TC-CREATE-18, TC-CREATE-19 (skipped as known issue FND-09 in Newman) |

## Summary

When the request body is valid JSON but the `Content-Type` header is not `application/json`, or the header is missing, `POST /booking` fails with `500 Internal Server Error`. An unsupported media type is a client error and should be answered with `415 Unsupported Media Type`.

## Steps to reproduce

1. Start Restful-Booker locally (Docker, port 3001).
2. Send a valid booking body with `Content-Type: text/plain`:

```
curl -s -i -X POST http://localhost:3001/booking -H "Content-Type: text/plain" -H "Accept: application/json" -d "{\"firstname\":\"Test\",\"lastname\":\"Guest\",\"totalprice\":150,\"depositpaid\":true,\"bookingdates\":{\"checkin\":\"2027-01-10\",\"checkout\":\"2027-01-15\"}}"
```

## Expected result

HTTP `415 Unsupported Media Type`.

## Actual result

HTTP `500 Internal Server Error` with the plain text body `Internal Server Error`.

```
HTTP/1.1 500 Internal Server Error
Content-Type: text/plain; charset=utf-8
Content-Length: 21

Internal Server Error
```

## Other inputs with the same result

| Test case | Input | Status returned | Expected |
|---|---|---|---|
| TC-CREATE-18 | Valid body, wrong `Content-Type` | 500 | 415 |
| TC-CREATE-19 | Valid body, no `Content-Type` | 500 | 415 |

## Impact

A client that sends the wrong header gets a server error and no hint about the real cause. Monitoring will count the request as a server fault.

## Evidence

- Newman report: the two cases above appear as skipped tests tagged `[Known issue FND-09]`, with the message `expected 500 to equal 415`.
- Test case definitions: `docs/test-cases/test-cases.md`.