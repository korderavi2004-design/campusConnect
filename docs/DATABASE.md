# Database Schema & Design

Database engine: **SQLite (`node:sqlite` `DatabaseSync`)** with `PRAGMA foreign_keys = ON` and `PRAGMA journal_mode = WAL`.

## Entities & Tables

### 1. `users`
- `id` TEXT PRIMARY KEY (e.g. `USR-4410`, `OWN-1001`, `ADM-04`)
- `role` TEXT NOT NULL (`'student' | 'owner' | 'admin'`)
- `name` TEXT NOT NULL
- `short_name` TEXT NOT NULL
- `mobile` TEXT NOT NULL UNIQUE (10-digit normalized mobile)
- `mobile_masked` TEXT NOT NULL
- `trust_level` INTEGER NOT NULL DEFAULT 1 (`1 | 2 | 3`)
- `account_status` TEXT NOT NULL DEFAULT `'active'` (`'active' | 'auto_suspended' | 'banned'`)
- `token_version` INTEGER NOT NULL DEFAULT 1
- `college` TEXT DEFAULT `''`
- `campus` TEXT DEFAULT `''`
- `city` TEXT DEFAULT `''`
- `branch` TEXT DEFAULT `''`
- `batch` TEXT DEFAULT `''`
- `hometown` TEXT DEFAULT `''`
- `move_in_target` TEXT DEFAULT `''`
- `budget_monthly` INTEGER DEFAULT 10000
- `sleep_schedule` TEXT DEFAULT `'Flexible'`
- `diet_smoking` TEXT DEFAULT `'No preference'`
- `sleep_type` TEXT DEFAULT `'flexible'` (`'early' | 'flexible' | 'night'`)
- `is_vegetarian` INTEGER DEFAULT 0
- `is_non_smoker` INTEGER DEFAULT 1
- `tags_json` TEXT DEFAULT `'[]'`
- `bio` TEXT DEFAULT `''`
- `classmate_bio` TEXT DEFAULT `''`
- `avatar` TEXT DEFAULT `''`
- `college_email` TEXT DEFAULT `''`
- `college_email_verified` INTEGER DEFAULT 0
- `gov_id_hash` TEXT DEFAULT NULL (salted SHA-256 hash; never returned in API responses)
- `owner_verified` INTEGER DEFAULT 0
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL

### 2. `otp_challenges`
- `id` TEXT PRIMARY KEY
- `purpose` TEXT NOT NULL (`'mobile_auth' | 'college_email'`)
- `target` TEXT NOT NULL (normalized mobile or college email)
- `user_id` TEXT NULL REFERENCES `users(id)` ON DELETE CASCADE
- `otp_hash` TEXT NOT NULL (HMAC-SHA256 of OTP + challenge salt)
- `attempts` INTEGER NOT NULL DEFAULT 0
- `max_attempts` INTEGER NOT NULL DEFAULT 5
- `expires_at` INTEGER NOT NULL (epoch ms)
- `last_sent_at` INTEGER NOT NULL (epoch ms)
- `consumed_at` INTEGER NULL
- `created_at` INTEGER NOT NULL
- Index: `idx_otp_target_purpose` on `(target, purpose, created_at)`

### 3. `verification_documents`
- `id` TEXT PRIMARY KEY
- `user_id` TEXT NOT NULL REFERENCES `users(id)` ON DELETE CASCADE
- `kind` TEXT NOT NULL (`'admission_proof' | 'gov_id' | 'selfie' | 'property_deed'`)
- `original_name` TEXT NOT NULL
- `mime_type` TEXT NOT NULL
- `size_bytes` INTEGER NOT NULL
- `size_label` TEXT NOT NULL
- `storage_key` TEXT NOT NULL (internal filename inside private storage; never exposed publicly)
- `sha256_hash` TEXT NOT NULL
- `status` TEXT NOT NULL DEFAULT `'pending'` (`'pending' | 'approved' | 'rejected'`)
- `created_at` TEXT NOT NULL

### 4. `roommate_requests`
- `id` TEXT PRIMARY KEY
- `sender_id` TEXT NOT NULL REFERENCES `users(id)` ON DELETE CASCADE
- `receiver_id` TEXT NOT NULL REFERENCES `users(id)` ON DELETE CASCADE
- `status` TEXT NOT NULL DEFAULT `'pending'` (`'pending' | 'accepted' | 'declined'`)
- `created_at` TEXT NOT NULL
- Unique constraint: `UNIQUE(sender_id, receiver_id)`

### 5. `housing_listings`
- `id` TEXT PRIMARY KEY (`LST-108`, etc.)
- `owner_id` TEXT NOT NULL REFERENCES `users(id)` ON DELETE CASCADE
- `owner_name` TEXT NOT NULL
- `owner_verified` INTEGER NOT NULL DEFAULT 1
- `title` TEXT NOT NULL
- `type` TEXT NOT NULL (`'PG' | 'Hostel' | 'Flat'`)
- `rent_monthly` INTEGER NOT NULL
- `deposit` INTEGER NOT NULL
- `distance` TEXT NOT NULL
- `locality` TEXT NOT NULL
- `room_summary` TEXT NOT NULL
- `beds_available` INTEGER NOT NULL
- `status` TEXT NOT NULL DEFAULT `'Pending Verification'` (`'Owner-Verified' | 'Pending Verification' | 'Rejected'`)
- `rating` REAL NOT NULL DEFAULT 4.8
- `review_count` INTEGER NOT NULL DEFAULT 1
- `description` TEXT NOT NULL
- `image` TEXT NOT NULL
- `amenities_json` TEXT NOT NULL DEFAULT `'[]'`
- `featured_review_json` TEXT NOT NULL DEFAULT `'{}'`
- `deleted_at` TEXT NULL (soft delete support)
- `created_at` TEXT NOT NULL
- `updated_at` TEXT NOT NULL
- Index: `idx_listings_status_type` on `(status, type)`

### 6. `saved_listings`
- `user_id` TEXT NOT NULL REFERENCES `users(id)` ON DELETE CASCADE
- `listing_id` TEXT NOT NULL REFERENCES `housing_listings(id)` ON DELETE CASCADE
- `created_at` TEXT NOT NULL
- PRIMARY KEY `(user_id, listing_id)`

### 7. `housing_enquiries`
- `id` TEXT PRIMARY KEY
- `listing_id` TEXT NOT NULL REFERENCES `housing_listings(id)` ON DELETE CASCADE
- `student_id` TEXT NOT NULL REFERENCES `users(id)` ON DELETE CASCADE
- `owner_id` TEXT NOT NULL REFERENCES `users(id)` ON DELETE CASCADE
- `student_name` TEXT NOT NULL
- `trust_level` INTEGER NOT NULL
- `listing_title` TEXT NOT NULL
- `message` TEXT NOT NULL
- `scheduled` INTEGER NOT NULL DEFAULT 0
- `conversation_id` TEXT NOT NULL
- `created_at` TEXT NOT NULL

### 8. `conversations` & `messages`
- `conversations`: `id` TEXT PK, `user_a_id` TEXT FK, `user_b_id` TEXT FK, `context_banner` TEXT, `last_message_at` TEXT, `created_at` TEXT. Unique pair index.
- `messages`: `id` TEXT PK, `conversation_id` TEXT FK ON DELETE CASCADE, `sender_id` TEXT FK, `text` TEXT NOT NULL, `status` TEXT DEFAULT `'Delivered'`, `created_at` TEXT NOT NULL.
- Index: `idx_messages_convo_created` on `(conversation_id, created_at)`.

### 9. `user_blocks`
- `blocker_id` TEXT NOT NULL REFERENCES `users(id)` ON DELETE CASCADE
- `blocked_id` TEXT NOT NULL REFERENCES `users(id)` ON DELETE CASCADE
- `created_at` TEXT NOT NULL
- PRIMARY KEY `(blocker_id, blocked_id)`

### 10. `review_queue`
- `id` TEXT PRIMARY KEY
- `kind` TEXT NOT NULL (`'document' | 'duplicate_id' | 'listing'`)
- `title` TEXT NOT NULL
- `badge_text` TEXT NOT NULL
- `badge_variant` TEXT NOT NULL
- `subtitle` TEXT NOT NULL
- `target_user_id` TEXT NULL
- `target_id` TEXT NOT NULL
- `document_id` TEXT NULL REFERENCES `verification_documents(id)` ON DELETE SET NULL
- `related_listing_id` TEXT NULL REFERENCES `housing_listings(id)` ON DELETE SET NULL
- `doc_preview_title` TEXT NOT NULL
- `doc_preview_details` TEXT NOT NULL
- `status` TEXT NOT NULL DEFAULT `'pending'` (`'pending' | 'approved' | 'rejected' | 'suspended' | 'cleared'`)
- `resolution_note` TEXT NULL
- `created_at` TEXT NOT NULL

### 11. `moderation_reports` & `report_events`
- `moderation_reports`: `id` TEXT PK, `account_id` TEXT NOT NULL, `account_label` TEXT NOT NULL, `status` TEXT NOT NULL (`'Auto-Suspended' | 'Banned' | 'Reinstated' | 'Under Review'`), `summary` TEXT NOT NULL, `reporter_count` INTEGER NOT NULL DEFAULT 1, `updated_at` TEXT NOT NULL.
- `report_events`: `id` TEXT PK, `report_id` TEXT FK, `reporter_id` TEXT NOT NULL, `target_account_id` TEXT NOT NULL, `reason` TEXT NOT NULL, `created_at_ms` INTEGER NOT NULL. Unique `(reporter_id, target_account_id, created_at_ms)`.

### 12. `audit_logs` (Append-Only)
- `id` TEXT PRIMARY KEY
- `timestamp` TEXT NOT NULL
- `admin_id` TEXT NOT NULL
- `target` TEXT NOT NULL
- `decision` TEXT NOT NULL
- `decision_tone` TEXT NOT NULL (`'secondary' | 'error' | 'neutral'`)
- `reason` TEXT NOT NULL
- `created_at_ms` INTEGER NOT NULL

### 13. `notifications`
- `id` TEXT PRIMARY KEY
- `user_id` TEXT NOT NULL REFERENCES `users(id)` ON DELETE CASCADE
- `title` TEXT NOT NULL
- `subtitle` TEXT NOT NULL
- `time_label` TEXT NOT NULL
- `read` INTEGER NOT NULL DEFAULT 0
- `target_screen` TEXT NOT NULL
- `created_at_ms` INTEGER NOT NULL
