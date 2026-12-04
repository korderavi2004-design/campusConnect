import { deriveShortName } from '../utils/response.js';

export function toProfileDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    role: row.role,
    name: row.name,
    shortName: row.short_name,
    college: row.college,
    campus: row.campus,
    city: row.city,
    branch: row.branch,
    batch: row.batch,
    hometown: row.hometown,
    moveInTarget: row.move_in_target,
    mobileMasked: row.mobile_masked,
    trustLevel: row.trust_level,
    accountStatus: row.account_status,
    budgetMonthly: row.budget_monthly,
    sleepSchedule: row.sleep_schedule,
    dietSmoking: row.diet_smoking,
    bio: row.bio,
    avatar: row.avatar,
    collegeEmail: row.college_email,
    collegeEmailVerified: Boolean(row.college_email_verified),
    ownerVerified: Boolean(row.owner_verified),
    admissionDocName: row.admission_doc_name,
    admissionDocMeta: row.admission_doc_meta,
  };
}

export function toCandidateDTO(row) {
  return {
    id: row.id,
    name: row.name,
    college: row.college,
    campus: row.campus,
    city: row.city,
    branch: row.branch,
    batch: row.batch,
    hometown: row.hometown,
    budgetMonthly: row.budget_monthly,
    trustLevel: row.trust_level,
    avatar: row.avatar,
    shortBio: row.bio.length > 90 ? `${row.bio.slice(0, 87)}...` : row.bio,
    fullBio: row.bio,
    classmateBio: row.classmate_bio || row.bio,
    sleepType: row.sleep_type,
    isVegetarian: Boolean(row.is_vegetarian),
    isNonSmoker: Boolean(row.is_non_smoker),
    tags: JSON.parse(row.tags_json || '[]'),
    baseBreakdown: row.base_breakdown_json ? JSON.parse(row.base_breakdown_json) : null,
  };
}

export function createUserRepository(db) {
  return {
    findById(id) {
      return db.prepare('SELECT * FROM users WHERE id = ?').get(id) || null;
    },

    findByMobile(mobile) {
      return db.prepare('SELECT * FROM users WHERE mobile = ?').get(mobile) || null;
    },

    findDuplicateGovId(govIdHash, excludeUserId) {
      return (
        db
          .prepare('SELECT * FROM users WHERE gov_id_hash = ? AND id != ? LIMIT 1')
          .get(govIdHash, excludeUserId) || null
      );
    },

    createUser({ id, role, name, mobile, mobileMasked, avatar = '' }) {
      const now = new Date().toISOString();
      const shortName = deriveShortName(name);
      db.prepare(`
        INSERT INTO users (
          id, role, name, short_name, mobile, mobile_masked, trust_level, account_status,
          token_version, avatar, owner_verified, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, 1, 'active', 1, ?, 0, ?, ?)
      `).run(id, role, name, shortName, mobile, mobileMasked, avatar, now, now);
      return this.findById(id);
    },

    updateProfile(userId, patch) {
      const existing = this.findById(userId);
      if (!existing) return null;

      const nextName = patch.name !== undefined ? patch.name : existing.name;
      const nextShort = patch.name !== undefined ? deriveShortName(nextName) : existing.short_name;
      const sleepSchedule =
        patch.sleepSchedule !== undefined ? patch.sleepSchedule : existing.sleep_schedule;
      const dietSmoking =
        patch.dietSmoking !== undefined ? patch.dietSmoking : existing.diet_smoking;

      const sleepType = sleepSchedule.startsWith('Early')
        ? 'early'
        : sleepSchedule.startsWith('Night')
          ? 'night'
          : 'flexible';
      const isVegetarian = dietSmoking.includes('Vegetarian') ? 1 : 0;
      const isNonSmoker = dietSmoking.includes('Non-smoker') ? 1 : existing.is_non_smoker;

      const now = new Date().toISOString();
      db.prepare(`
        UPDATE users SET
          name = ?,
          short_name = ?,
          college = ?,
          campus = ?,
          city = ?,
          branch = ?,
          batch = ?,
          hometown = ?,
          move_in_target = ?,
          budget_monthly = ?,
          sleep_schedule = ?,
          diet_smoking = ?,
          sleep_type = ?,
          is_vegetarian = ?,
          is_non_smoker = ?,
          bio = ?,
          updated_at = ?
        WHERE id = ?
      `).run(
        nextName,
        nextShort,
        patch.college ?? existing.college,
        patch.campus ?? existing.campus,
        patch.city ?? existing.city,
        patch.branch ?? existing.branch,
        patch.batch ?? existing.batch,
        patch.hometown ?? existing.hometown,
        patch.moveInTarget ?? existing.move_in_target,
        patch.budgetMonthly ?? existing.budget_monthly,
        sleepSchedule,
        dietSmoking,
        sleepType,
        isVegetarian,
        isNonSmoker,
        patch.bio ?? existing.bio,
        now,
        userId
      );
      return this.findById(userId);
    },

    updateAdmissionDocMeta(userId, docName, docMeta) {
      const now = new Date().toISOString();
      db.prepare(
        'UPDATE users SET admission_doc_name = ?, admission_doc_meta = ?, updated_at = ? WHERE id = ?'
      ).run(docName, docMeta, now, userId);
      return this.findById(userId);
    },

    setGovIdHash(userId, govIdHash) {
      const now = new Date().toISOString();
      db.prepare('UPDATE users SET gov_id_hash = ?, updated_at = ? WHERE id = ?').run(
        govIdHash,
        now,
        userId
      );
    },

    setTrustLevel(userId, trustLevel) {
      const now = new Date().toISOString();
      db.prepare('UPDATE users SET trust_level = ?, updated_at = ? WHERE id = ?').run(
        trustLevel,
        now,
        userId
      );
      return this.findById(userId);
    },

    completeCollegeEmailVerification(userId, collegeEmail) {
      const now = new Date().toISOString();
      db.prepare(`
        UPDATE users
        SET college_email = ?, college_email_verified = 1, trust_level = 3, updated_at = ?
        WHERE id = ?
      `).run(collegeEmail, now, userId);
      return this.findById(userId);
    },

    incrementTokenVersion(userId) {
      const now = new Date().toISOString();
      db.prepare(
        'UPDATE users SET token_version = token_version + 1, updated_at = ? WHERE id = ?'
      ).run(now, userId);
    },

    setAccountStatus(userId, accountStatus, revokeSessions = false) {
      const now = new Date().toISOString();
      if (revokeSessions) {
        db.prepare(
          'UPDATE users SET account_status = ?, token_version = token_version + 1, updated_at = ? WHERE id = ?'
        ).run(accountStatus, now, userId);
      } else {
        db.prepare('UPDATE users SET account_status = ?, updated_at = ? WHERE id = ?').run(
          accountStatus,
          now,
          userId
        );
      }
      return this.findById(userId);
    },

    listActiveStudentCandidates(excludeUserId, minTrustLevel = 2) {
      return db
        .prepare(`
          SELECT * FROM users
          WHERE role = 'student'
            AND account_status = 'active'
            AND trust_level >= ?
            AND id != ?
            AND id NOT IN ('USR-2190', 'USR-8841')
          ORDER BY trust_level DESC, created_at ASC
        `)
        .all(minTrustLevel, excludeUserId);
    },

    listClassmates({ excludeUserId, college = 'VIT Pune', branch }) {
      const params = [excludeUserId, college];
      let sql = `
        SELECT * FROM users
        WHERE role = 'student'
          AND account_status = 'active'
          AND trust_level >= 2
          AND id != ?
          AND college = ?
          AND id NOT IN ('USR-2190', 'USR-8841')
      `;
      if (branch && branch !== 'all') {
        sql += ' AND branch = ?';
        params.push(branch);
      }
      sql += ' ORDER BY trust_level DESC, name ASC';
      return db.prepare(sql).all(...params);
    },
  };
}
