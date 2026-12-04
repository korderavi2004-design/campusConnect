# Business Rules

## Identity & Account Rules
- **BR-001 (One Account Per Mobile):** Each 10-digit Indian mobile number (`+91`) maps to at most one user account.
- **BR-002 (OTP Lifecycle & Rate Limits):**
  - OTPs are 6 numeric digits, valid for **5 minutes (300 seconds)**.
  - Maximum **5 verification attempts** per issued OTP challenge.
  - Minimum **30 seconds** cooldown between resends.
  - Maximum **5 resends per hour** per mobile/email target.
- **BR-003 (Duplicate Gov ID Detection):** Uploaded government ID identifiers/files are hashed with a server-side secret salt (`SHA-256`). If a hash matches another user's verified ID, a `duplicate_id` item is automatically created in the Admin Review Queue.

## Trust Level & Access Rules
- **BR-004 (Server-Enforced Trust Levels):**
  - **Level 1 (Basic):** Granted upon mobile OTP + Gov ID/selfie baseline. Required to browse verified housing listings, send housing enquiries, and use 1:1 chat.
  - **Level 2 (Document Reviewed):** Granted only when a moderator approves the student's admission proof in the Admin Review Queue. Required to view/use roommate matching, update matching preferences for scoring, and send roommate requests.
  - **Level 3 (Verified Student):** Granted upon verifying a 6-digit OTP sent to a valid `.edu` / `.edu.in` / institutional college email within 5 minutes.
- **BR-005 (Verification Document Privacy):** Government IDs, selfies, and admission letters are strictly private. Students can only view metadata of their own uploads; other students and property owners can never access them. Only `admin` users can preview them via expiring signed URLs.

## Roommate Matching Rules
- **BR-006 (Deterministic Scoring 0–100):**
  - `cityCampus` (0–30 pts), `branchBatch` (0–20 pts), `budgetFit` (0–25 pts), `lifestyle` (0–25 pts).
  - Identical user preferences and candidate attributes always produce identical scores.
  - Unfilled/optional preferences are excluded or treated neutrally (`No preference`) rather than penalized.
  - Only Level 2+ active (non-suspended/non-banned) students appear as roommate candidates, excluding the requester and blocked users.

## Housing & Owner Portal Rules
- **BR-007 (Owner-Verified Public Search):** Public housing endpoints return only listings with `status = 'Owner-Verified'`. Listings in `Pending Verification` or `Rejected` are hidden from student search.
- **BR-008 (Listing Creation & Verification):** When a verified owner creates a listing, its initial status is `Pending Verification`, and a `listing` item is automatically inserted into the Admin Review Queue. Only after admin approval does it become `Owner-Verified`.
- **BR-009 (Listing Ownership):** Owners can only view, edit, or toggle visit scheduling for their own properties and enquiries (`owner_id === req.user.id`).

## Chat, Blocking & Moderation Rules
- **BR-010 (Bidirectional Blocking):** When user A blocks user B, neither A nor B can send new messages in that conversation (`403 Forbidden`) until unblocked by the blocker.
- **BR-011 (Auto-Suspend Threshold):** When an account accumulates **3 or more distinct reporters within 7 days**, its status automatically transitions to `Auto-Suspended` and its `token_version` increments immediately, revoking all active JWT sessions.
- **BR-012 (Immutable Audit Log):** Every admin document preview (`View Document`) and every moderation/queue action appends a permanent row to `audit_logs` with `timestamp`, `admin_id`, `target`, `decision`, `decision_tone`, and `reason`. Updates and deletes on `audit_logs` are forbidden.
