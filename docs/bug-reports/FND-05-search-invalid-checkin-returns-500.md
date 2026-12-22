# FND-05: GET /booking returns 500 for an invalid checkin filter

| Field | Value |
|---|---|
| ID | FND-05 |
| Component | `GET /booking` (search by `checkin`) |
| Severity | Major (proposed by the tester) |
| Status | Open |
| Environment | Restful-Booker, pinned commit `619d031`, Docker, `http://localhost:3001` |
| Reproduced on | 2026-12-22 (curl) |
| Found by | TC-SEARCH-07 (skipped as known issue FND-05 in Newman) |

## Summary

When the `checkin` query parameter is not a valid date, the search endpoint fails with `500 Internal Server Error`. An invalid filter value is a client error and should be answered with `400 Bad Request`.

## Steps to reproduce

1. Start Restful-Booker locally (Docker, port 3001).
2. Search with a `checkin` value that is not a date:

```
curl -s -i "http://localhost:3001/booking?checkin=abc" -H "Accept: application/json"
```

## Expected result

HTTP `400 Bad Request`, because `abc` is not a valid date.

## Actual result

HTTP `500 Internal Server Error` with the plain text body `Internal Server Error`.

```
HTTP/1.1 500 Internal Server Error
Content-Type: text/plain; charset=utf-8
Content-Length: 21

Internal Server Error
```

## Impact

A mistyped filter looks like a server fault. A client cannot tell its own mistake from a real failure, and monitoring will count the request as a server error.

## Evidence

- Newman report: TC-SEARCH-07 appears as a skipped test tagged `[Known issue FND-05]`, with the message `expected 500 to equal 400`.
- Test case definitions: `docs/test-cases/test-cases.md`.