export function toListingDTO(row, currentOwnerId = null) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    type: row.type,
    rentMonthly: row.rent_monthly,
    deposit: row.deposit,
    distance: row.distance,
    locality: row.locality,
    roomSummary: row.room_summary,
    bedsAvailable: row.beds_available,
    ownerId: row.owner_id,
    ownerName: row.owner_name,
    ownerVerified: Boolean(row.owner_verified),
    status: row.status,
    rating: row.rating,
    reviewCount: row.review_count,
    description: row.description,
    image: row.image,
    amenities: JSON.parse(row.amenities_json || '[]'),
    featuredReview: JSON.parse(row.featured_review_json || '{}'),
    isOwnedByCurrentOwner: currentOwnerId ? row.owner_id === currentOwnerId : undefined,
  };
}

export function createHousingRepository(db) {
  return {
    listVerified({ q = '', type = 'all' }) {
      const params = [];
      let sql = `
        SELECT * FROM housing_listings
        WHERE deleted_at IS NULL AND status = 'Owner-Verified'
      `;
      if (type && type !== 'all') {
        sql += ' AND type = ?';
        params.push(type);
      }
      const trimmed = q.trim().toLowerCase();
      if (trimmed && trimmed !== 'bibwewadi, pune') {
        sql += ` AND (
          LOWER(title) LIKE ?
          OR LOWER(locality) LIKE ?
          OR LOWER(distance) LIKE ?
          OR LOWER(description) LIKE ?
          OR LOWER(type) LIKE ?
        )`;
        const like = `%${trimmed}%`;
        params.push(like, like, like, like, like);
      }
      sql += ' ORDER BY created_at DESC';
      return db.prepare(sql).all(...params);
    },

    findById(id) {
      return (
        db
          .prepare('SELECT * FROM housing_listings WHERE id = ? AND deleted_at IS NULL')
          .get(id) || null
      );
    },

    listByOwner(ownerId) {
      return db
        .prepare(
          'SELECT * FROM housing_listings WHERE owner_id = ? AND deleted_at IS NULL ORDER BY created_at DESC'
        )
        .all(ownerId);
    },

    createListing({
      id,
      ownerId,
      ownerName,
      ownerVerified,
      title,
      type,
      rentMonthly,
      deposit,
      distance,
      locality,
      roomSummary,
      bedsAvailable,
      description,
      image,
      amenities,
      featuredReview,
    }) {
      const now = new Date().toISOString();
      db.prepare(`
        INSERT INTO housing_listings (
          id, owner_id, owner_name, owner_verified, title, type, rent_monthly, deposit,
          distance, locality, room_summary, beds_available, status, rating, review_count,
          description, image, amenities_json, featured_review_json, deleted_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending Verification', 4.8, 1, ?, ?, ?, ?, NULL, ?, ?)
      `).run(
        id,
        ownerId,
        ownerName,
        ownerVerified ? 1 : 0,
        title,
        type,
        rentMonthly,
        deposit,
        distance,
        locality,
        roomSummary,
        bedsAvailable,
        description,
        image,
        JSON.stringify(amenities),
        JSON.stringify(featuredReview),
        now,
        now
      );
      return this.findById(id);
    },

    updateListing(id, patch) {
      const existing = this.findById(id);
      if (!existing) return null;
      const now = new Date().toISOString();
      db.prepare(`
        UPDATE housing_listings
        SET rent_monthly = ?, beds_available = ?, room_summary = ?, description = ?, updated_at = ?
        WHERE id = ?
      `).run(
        patch.rentMonthly ?? existing.rent_monthly,
        patch.bedsAvailable ?? existing.beds_available,
        patch.roomSummary ?? existing.room_summary,
        patch.description ?? existing.description,
        now,
        id
      );
      return this.findById(id);
    },

    setListingStatus(id, status, ownerVerified) {
      const now = new Date().toISOString();
      db.prepare(
        'UPDATE housing_listings SET status = ?, owner_verified = ?, updated_at = ? WHERE id = ?'
      ).run(status, ownerVerified ? 1 : 0, now, id);
      return this.findById(id);
    },

    listSavedIds(userId) {
      return db
        .prepare('SELECT listing_id FROM saved_listings WHERE user_id = ?')
        .all(userId)
        .map((r) => r.listing_id);
    },

    toggleSaved(userId, listingId) {
      const existing = db
        .prepare('SELECT 1 FROM saved_listings WHERE user_id = ? AND listing_id = ?')
        .get(userId, listingId);
      if (existing) {
        db.prepare('DELETE FROM saved_listings WHERE user_id = ? AND listing_id = ?').run(
          userId,
          listingId
        );
        return false;
      }
      db.prepare(
        'INSERT INTO saved_listings (user_id, listing_id, created_at) VALUES (?, ?, ?)'
      ).run(userId, listingId, new Date().toISOString());
      return true;
    },

    listEnquiredListingIds(studentId) {
      return db
        .prepare('SELECT DISTINCT listing_id FROM housing_enquiries WHERE student_id = ?')
        .all(studentId)
        .map((r) => r.listing_id);
    },

    createEnquiry({
      id,
      listingId,
      studentId,
      ownerId,
      studentName,
      trustLevel,
      listingTitle,
      message,
      conversationId,
    }) {
      const now = new Date().toISOString();
      db.prepare(`
        INSERT INTO housing_enquiries (
          id, listing_id, student_id, owner_id, student_name, trust_level,
          listing_title, message, scheduled, conversation_id, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
      `).run(
        id,
        listingId,
        studentId,
        ownerId,
        studentName,
        trustLevel,
        listingTitle,
        message,
        conversationId,
        now
      );
      return db.prepare('SELECT * FROM housing_enquiries WHERE id = ?').get(id);
    },

    listEnquiriesByOwner(ownerId) {
      return db
        .prepare('SELECT * FROM housing_enquiries WHERE owner_id = ? ORDER BY created_at DESC')
        .all(ownerId);
    },

    findEnquiryById(id) {
      return db.prepare('SELECT * FROM housing_enquiries WHERE id = ?').get(id) || null;
    },

    toggleEnquiryScheduled(id) {
      const existing = this.findEnquiryById(id);
      if (!existing) return null;
      const next = existing.scheduled ? 0 : 1;
      db.prepare('UPDATE housing_enquiries SET scheduled = ? WHERE id = ?').run(next, id);
      return this.findEnquiryById(id);
    },
  };
}
