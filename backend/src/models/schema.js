export function initializeSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL CHECK (role IN ('student', 'owner', 'admin')),
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      mobile TEXT NOT NULL UNIQUE,
      mobile_masked TEXT NOT NULL,
      trust_level INTEGER NOT NULL DEFAULT 1 CHECK (trust_level IN (1, 2, 3)),
      account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'auto_suspended', 'banned')),
      token_version INTEGER NOT NULL DEFAULT 1,
      college TEXT NOT NULL DEFAULT '',
      campus TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      branch TEXT NOT NULL DEFAULT '',
      batch TEXT NOT NULL DEFAULT '',
      hometown TEXT NOT NULL DEFAULT '',
      move_in_target TEXT NOT NULL DEFAULT '',
      budget_monthly INTEGER NOT NULL DEFAULT 10000,
      sleep_schedule TEXT NOT NULL DEFAULT 'Flexible',
      diet_smoking TEXT NOT NULL DEFAULT 'No preference',
      sleep_type TEXT NOT NULL DEFAULT 'flexible' CHECK (sleep_type IN ('early', 'flexible', 'night')),
      is_vegetarian INTEGER NOT NULL DEFAULT 0,
      is_non_smoker INTEGER NOT NULL DEFAULT 1,
      tags_json TEXT NOT NULL DEFAULT '[]',
      bio TEXT NOT NULL DEFAULT '',
      classmate_bio TEXT NOT NULL DEFAULT '',
      avatar TEXT NOT NULL DEFAULT '',
      college_email TEXT NOT NULL DEFAULT '',
      college_email_verified INTEGER NOT NULL DEFAULT 0,
      gov_id_hash TEXT DEFAULT NULL,
      owner_verified INTEGER NOT NULL DEFAULT 0,
      admission_doc_name TEXT NOT NULL DEFAULT '',
      admission_doc_meta TEXT NOT NULL DEFAULT '',
      base_breakdown_json TEXT DEFAULT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_users_role_trust ON users(role, trust_level, account_status);
    CREATE INDEX IF NOT EXISTS idx_users_gov_id_hash ON users(gov_id_hash);

    CREATE TABLE IF NOT EXISTS otp_challenges (
      id TEXT PRIMARY KEY,
      purpose TEXT NOT NULL CHECK (purpose IN ('mobile_auth', 'college_email')),
      target TEXT NOT NULL,
      user_id TEXT NULL REFERENCES users(id) ON DELETE CASCADE,
      otp_hash TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      max_attempts INTEGER NOT NULL DEFAULT 5,
      expires_at INTEGER NOT NULL,
      last_sent_at INTEGER NOT NULL,
      consumed_at INTEGER NULL,
      created_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_otp_target_purpose ON otp_challenges(target, purpose, created_at);

    CREATE TABLE IF NOT EXISTS verification_documents (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      kind TEXT NOT NULL CHECK (kind IN ('admission_proof', 'gov_id', 'selfie', 'property_deed')),
      original_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      size_label TEXT NOT NULL,
      storage_key TEXT NOT NULL,
      sha256_hash TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_vdocs_user ON verification_documents(user_id, created_at);

    CREATE TABLE IF NOT EXISTS roommate_requests (
      id TEXT PRIMARY KEY,
      sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      receiver_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
      created_at TEXT NOT NULL,
      UNIQUE(sender_id, receiver_id)
    );

    CREATE TABLE IF NOT EXISTS housing_listings (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      owner_name TEXT NOT NULL,
      owner_verified INTEGER NOT NULL DEFAULT 1,
      title TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('PG', 'Hostel', 'Flat')),
      rent_monthly INTEGER NOT NULL,
      deposit INTEGER NOT NULL,
      distance TEXT NOT NULL,
      locality TEXT NOT NULL,
      room_summary TEXT NOT NULL,
      beds_available INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending Verification' CHECK (status IN ('Owner-Verified', 'Pending Verification', 'Rejected')),
      rating REAL NOT NULL DEFAULT 4.8,
      review_count INTEGER NOT NULL DEFAULT 1,
      description TEXT NOT NULL,
      image TEXT NOT NULL,
      amenities_json TEXT NOT NULL DEFAULT '[]',
      featured_review_json TEXT NOT NULL DEFAULT '{}',
      deleted_at TEXT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_listings_status_type ON housing_listings(status, type, deleted_at);
    CREATE INDEX IF NOT EXISTS idx_listings_owner ON housing_listings(owner_id, deleted_at);

    CREATE TABLE IF NOT EXISTS saved_listings (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      listing_id TEXT NOT NULL REFERENCES housing_listings(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      PRIMARY KEY (user_id, listing_id)
    );

    CREATE TABLE IF NOT EXISTS housing_enquiries (
      id TEXT PRIMARY KEY,
      listing_id TEXT NOT NULL REFERENCES housing_listings(id) ON DELETE CASCADE,
      student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      student_name TEXT NOT NULL,
      trust_level INTEGER NOT NULL,
      listing_title TEXT NOT NULL,
      message TEXT NOT NULL,
      scheduled INTEGER NOT NULL DEFAULT 0,
      conversation_id TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_enquiries_owner ON housing_enquiries(owner_id, created_at);

    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      user_a_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      user_b_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      context_banner TEXT NOT NULL DEFAULT '',
      last_time TEXT NOT NULL,
      last_message_ms INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_conversations_pair ON conversations(user_a_id, user_b_id);

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
      sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      text TEXT NOT NULL,
      timestamp_label TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Delivered',
      created_at_ms INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_messages_convo_created ON messages(conversation_id, created_at_ms);

    CREATE TABLE IF NOT EXISTS user_blocks (
      blocker_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      blocked_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      PRIMARY KEY (blocker_id, blocked_id)
    );

    CREATE TABLE IF NOT EXISTS review_queue (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL CHECK (kind IN ('document', 'duplicate_id', 'listing')),
      title TEXT NOT NULL,
      badge_text TEXT NOT NULL,
      badge_variant TEXT NOT NULL CHECK (badge_variant IN ('neutral', 'error', 'primary')),
      subtitle TEXT NOT NULL,
      target_user_id TEXT NULL,
      target_id TEXT NOT NULL,
      document_id TEXT NULL REFERENCES verification_documents(id) ON DELETE SET NULL,
      related_listing_id TEXT NULL REFERENCES housing_listings(id) ON DELETE SET NULL,
      doc_preview_title TEXT NOT NULL,
      doc_preview_details TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'suspended', 'cleared')),
      resolution_note TEXT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_review_queue_status ON review_queue(status, created_at);

    CREATE TABLE IF NOT EXISTS moderation_reports (
      id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL,
      account_label TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('Auto-Suspended', 'Banned', 'Reinstated', 'Under Review')),
      summary TEXT NOT NULL,
      reporter_count INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS report_events (
      id TEXT PRIMARY KEY,
      report_id TEXT NOT NULL REFERENCES moderation_reports(id) ON DELETE CASCADE,
      reporter_id TEXT NOT NULL,
      target_account_id TEXT NOT NULL,
      reason TEXT NOT NULL,
      created_at_ms INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_report_events_target_time ON report_events(target_account_id, created_at_ms);

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      admin_id TEXT NOT NULL,
      target TEXT NOT NULL,
      decision TEXT NOT NULL,
      decision_tone TEXT NOT NULL CHECK (decision_tone IN ('secondary', 'error', 'neutral')),
      reason TEXT NOT NULL,
      created_at_ms INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at_ms);

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      time_label TEXT NOT NULL,
      read INTEGER NOT NULL DEFAULT 0,
      target_screen TEXT NOT NULL,
      created_at_ms INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at_ms);
  `);
}
