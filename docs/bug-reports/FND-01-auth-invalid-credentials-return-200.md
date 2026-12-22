# FND-01: POST /auth returns 200 OK for invalid credentials

| Field | Value |
|---|---|
| ID | FND-01 |
| Component | `POST /auth` |
| Severity | Minor (proposed by the tester) |
| Status | Open |
| Environment | Restful-Booker, pinned commit `619d031`, Docker, `http://localhost:3001` |
| Reproduced on | 2026-12-22 |
| Found by | TC-AUTH-02 to TC-AUTH-07 (skipped as known issue FND-01 in Newman) |

## Summary

When the credentials are wrong, `POST /auth` still answers with HTTP `200 OK`. Only the response body says the login failed. A client that checks the status code treats the failed login as a success.

## Steps to reproduce

1. Start Restful-Booker locally (Docker, port 3001).
2. Send a login request with a wrong password:

```
curl -s -i -X POST http://localhost:3001/auth -H "Content-Type: application/json" -d "{\"username\":\"admin\",\"password\":\"wrong\"}"
```

## Expected result

HTTP `401 Unauthorized`. Rejected credentials should not be reported with a success status code.

## Actual result

HTTP `200 OK` with the body `{"reason":"Bad credentials"}`.

```
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 28

{"reason":"Bad credentials"}
```

## Other inputs with the same result

| Test case | Input | Status returned |
|---|---|---|
| TC-AUTH-02 | Wrong password | 200 |
| TC-AUTH-03 | Wrong username | 200 |
| TC-AUTH-04 | Empty JSON object | 200 |
| TC-AUTH-05 | Password with different letter case | 200 |
| TC-AUTH-06 | Username with different letter case | 200 |
| TC-AUTH-07 | Empty password | 200 |

## Impact

Any client or test that relies on the status code to detect a failed login will report success. Only the response body tells the two cases apart.

## Evidence

- Newman report: the six cases above appear as skipped tests tagged `[Known issue FND-01]`, with the message `expected 200 to equal 401`.
- Test case definitions: `docs/test-cases/test-cases.md`.