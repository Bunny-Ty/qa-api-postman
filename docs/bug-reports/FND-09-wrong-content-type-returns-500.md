# FND-09: A wrong Content-Type returns 500 instead of 415

| Field | Value |
|---|---|
| ID | FND-09 |
| Component | `POST /booking` |
| Severity | Major (proposed by the tester) |
| Status | Open |
| Environment | Restful-Booker, pinned commit `619d031`, Docker, `http://localhost:3001` |
| Reproduced on | 2026-12-22 (text/plain with curl); missing Content-Type observed in the Newman run |
| Found by | TC-CREATE-18, TC-CREATE-19 (skipped as known issue FND-09 in Newman) |

## Summary

When the request does not declare a JSON body, the server fails with `500 Internal Server Error`. An unsupported Content-Type is a client error and should be answered with `415 Unsupported Media Type`.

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

## Related cases

| Test case | Request | Status returned | Expected |
|---|---|---|---|
| TC-CREATE-18 | `POST /booking` with `Content-Type: text/plain` | 500 | 415 |
| TC-CREATE-19 | `POST /booking` without a Content-Type | 500 | 415 |

## Impact

The server fails on a request that the client simply described wrongly. The client cannot tell what to fix, and monitoring will count it as a server fault.

## Evidence

- Newman report: both cases appear as skipped tests tagged `[Known issue FND-09]`, with the message `expected 500 to equal 415`.
- Test case definitions: `docs/test-cases/test-cases.md`.