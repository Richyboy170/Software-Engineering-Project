# F-11 Operations and Monitoring

## Health and readiness

- `GET /api/health` is a process liveness endpoint and does not depend on PostgreSQL.
- `GET /api/ready` calls the persistence adapter's `checkReady`; it returns 200 when the database is reachable and 503 when the check fails. Verify DB-down behavior locally using Docker Compose before release.
- Cloud Run should use `/api/health` for liveness and `/api/ready` for readiness. Deployment status and migration output are available from the GitHub Actions deploy workflow and Cloud Run revision details.

## Request logs and secrets

Each completed request emits JSON with `requestId`, `method`, `path`, and `status`. Request bodies, authorization headers, passwords, session tokens, and cookies are not included. Confirm this against logs for successful and failed authentication before final release; no such live log inspection is claimed by this document.

## Login rate limiter boundary

The current limiter is process-local and keyed by client IP plus normalized email. It limits repeated failed logins within one process, returns 429 with `Retry-After`, resets on process restart, and is not shared between Cloud Run instances. It reduces local brute-force attempts but is not a distributed account lockout control. Monitor 429 and 5xx counts; revisit a shared store if the deployment requires consistent multi-instance enforcement.

## Operational targets and status

- Proposed operational objective: monthly API availability >= 99.5%, excluding planned maintenance; alert when the monthly error budget is exhausted. This is a team objective, not a measured SLA.
- Monitor Cloud Run 5xx rate, request latency, instance restarts, readiness failures, database connectivity, and migration job result.
- No Cloud Run load test, DB-down probe capture, or live log redaction audit has been performed as part of this local code change.
