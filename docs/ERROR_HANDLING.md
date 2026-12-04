# Error Handling Standard

## Standard JSON Error Response

All API errors return a consistent JSON structure:

```json
{
  "success": false,
  "message": "Human-readable error summary",
  "code": "MACHINE_READABLE_CODE",
  "errors": [
    { "field": "mobile", "message": "Must be a valid 10-digit mobile number" }
  ]
}
```

`errors` is omitted or an empty array `[]` when not field-specific.

## Standard Error Codes & HTTP Statuses
- `VALIDATION_ERROR` (`400` / `422`) — Malformed input, invalid types/formats, file type/size violation.
- `UNAUTHORIZED` (`401`) — Missing, invalid, expired, or revoked JWT token; invalid OTP.
- `FORBIDDEN` (`403`) — Insufficient role, insufficient trust level (`TRUST_LEVEL_REQUIRED`), user blocked (`USER_BLOCKED`), or object ownership violation.
- `ACCOUNT_SUSPENDED` (`403`) — Account is `auto_suspended` or `banned`.
- `NOT_FOUND` (`404`) — Resource or route not found.
- `CONFLICT` (`409`) — Duplicate mobile/role conflict, duplicate roommate request, or already-resolved queue item.
- `RATE_LIMITED` (`429`) — Too many requests or OTP cooldown/hourly resend cap exceeded.
- `INTERNAL_ERROR` (`500`) — Unexpected server error (never leaks stack traces or SQL details in production).

## Centralized Handling
- Custom `AppError` class (`statusCode`, `code`, `message`, `errors`).
- Async route wrapper `asyncHandler` forwards rejected promises to the centralized `errorHandler` middleware.
- `notFoundHandler` catches unknown `/api/*` paths.
