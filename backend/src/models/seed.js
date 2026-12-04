import fs from 'node:fs';
import path from 'node:path';
import { hashGovId } from '../utils/crypto.js';

const IMAGES = {
  avatarStudent1:
    'https://lh3.googleusercontent.com/aida/ALJJyrBP_lHtAqEHTKACCCzwpiWx4x9Kn5l7jQjUW4_QVuknWRsNaj9wH2E6_8C_nzHQMUP4Nk2FiI-tQ-PuP3hOEA7MVLJXr79hOhH6vgpI6DT5osagIfF7wGE-pIKwdZNX17oQktR9yExdHO4yv7-aQFPKdLDJzwdJybjNpqESJ9k5tLkmzjgCdz9Io114EHmOnUpmRFzf7VTfM8zT9QwSg0sG8dgIL0EPujlPbyJ4Nl5nzya0bj4daoE1v5U',
  avatarStudent2:
    'https://lh3.googleusercontent.com/aida/ALJJyrCqF8cxyFy4iLOj291Ms_y8kOYWetSzZRpts_tB5XUY4l5sJfmzhFui_sLb7QuFMqhqOnVsYMdFEZDK2Gs_MzzbF5uWGpdIXAIEsNmels1xdCEg5TKDqlvRkkzuzT-_BeCuMoj-VAyWyrKTYQ5TDTfpjYx1WB5LlKjhcwKf8Gsxm22DodKY_p8QXvujOoDmf7ebpte4aAo1UhJcXj3p6Ox9kInILEbRNcaYLzX0PdWw3bIRS1aj4tsDQ18',
  avatarStudent3:
    'https://lh3.googleusercontent.com/aida/ALJJyrDVEo36c9kdGO9ZLrK-gltSr9Xee8Z9Os5DnsuUmJM5ESU8W76Xfy6zn-5FWXYf7YA0WXVT5UC08Uhx75wn5sXnksGdAB1tR-1K11Ky8S3DUDxNBIILky8LP2hz2a9T4VWYhVCfmE07rIf0CltnYt8Bf9jzB7mj3lEx4yS7rGsrBqoIy8y5VTm8x3AT0H-pTBQ4Vlo48bYFO29Rxmq9Y8zkCtpUUNbKROFxXBwjF7dnhA0PwVWlfpSxOA',
  avatarStudent4:
    'https://lh3.googleusercontent.com/aida/ALJJyrAeZAKH5-1bU5Yor0jK5D57xSCGP2L2c0GnY8tN1V6aHD_X3RDtZAdPaIRfuJS9-mQwFod-kQQiEm1camDcQokii9-0yWj6EwKG9SMhfpgsIJhc58wdc8TMP8beaNUUhK3eTKgGkyfXiEKixko-0_7cU4t6O7vmsVOdUOEMrVkznwPcvQ3uEjdoqBX_RfKiz5iEytdsnvI84xuobHAs-5ruH3GFWmjRY9ou8O5XE1zuhb_fhnrYfiS8JsY',
  housingPgRoom:
    'https://lh3.googleusercontent.com/aida/ALJJyrDT1IA6KWwSvgqoZcDwuJ5U33mO_t3L-lnwEc3AO5EMuTgw_Pp-RzThz7DQeVXZnx_cvSPVDUKBvK-imBk1WSdgZO05UaNCnGjQYbabNK4oa8_KYvnOmS05x1SArlSNY-J1u2dXiPVrnlr13_65mDdhCj3_hG3SrbKDaH1Fpe-idWNxf07UCN-VnrSp3Tx_1Aa7mosHLNXY3d5JNZOUF18MnjV6ahj0aSxBL_NJBWZpo--ugv4g9aM-fw',
  housingHostelExterior:
    'https://lh3.googleusercontent.com/aida/ALJJyrBa-boURUI8ktb2gQNUi0qKTjE1YnND6CfmQ-uzNGJiowR8INPTsjwaTCo7F_eqLvxhd2M_T1wHUPoolTQksuk4lASWZHQtIdvPznFjh3Q09m6x2ZtF9BXeZAarz_5yt2QDoGT5P6Ho6he3USbDV6XRZIV-6133JompePY6TWXSExQxGL0d2F_fWuf5q5dWVpwQf4iEIxKhrHJQiqZa-bu4gN4IkGMQxbSsLqD8TweUwrB0wiIxKJyVO5ERz0hqcm40',
  housingFlatLiving:
    'https://lh3.googleusercontent.com/aida/ALJJyrBjIt8EIXvcY0-Spbl__wbzbeHyTO6EhUrgOel8NoRzIq1lwtzIwWqo6P9tJV1GsY6FglZfuzxTfMvm6AT_SmVg8QuKzcXrrUOWd1Exk5AtKJZKXEb9cvDTSTbUBvbIaXnJx0TdXXHUfoBH7m9NsBJwOfVwZqq7Ric2eE0EcwEWM5xjkEvfwDDJZulOKYo4KBX--neBaemTFlrqB_Zh0MovPsn37DxiNN0iYH0lj86YCTzoGY1HQai80tDzC0M',
};

export function seedDemoData(db, config) {
  const countRow = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (countRow.count > 0) {
    return;
  }

  const now = new Date().toISOString();
  const nowMs = Date.now();

  fs.mkdirSync(config.storageDir, { recursive: true });
  const samplePdfBytes = Buffer.from(
    '%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n',
    'utf8'
  );
  fs.writeFileSync(path.join(config.storageDir, 'seed-vit-offer-992.pdf'), samplePdfBytes);
  fs.writeFileSync(path.join(config.storageDir, 'seed-rohan-vit-2026.pdf'), samplePdfBytes);
  fs.writeFileSync(path.join(config.storageDir, 'seed-deed-lst108.pdf'), samplePdfBytes);

  const insertUser = db.prepare(`
    INSERT INTO users (
      id, role, name, short_name, mobile, mobile_masked, trust_level, account_status,
      token_version, college, campus, city, branch, batch, hometown, move_in_target,
      budget_monthly, sleep_schedule, diet_smoking, sleep_type, is_vegetarian, is_non_smoker,
      tags_json, bio, classmate_bio, avatar, college_email, college_email_verified,
      gov_id_hash, owner_verified, admission_doc_name, admission_doc_meta,
      base_breakdown_json, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?,
      1, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?
    )
  `);

  const users = [
    [
      'USR-4410', 'student', 'Rohan Deshmukh', 'Rohan D.', '9823044812', '+91 ••••••4812', 2, 'active',
      'VIT Pune', 'VIT Pune (Bibwewadi)', 'Pune', 'MCA', 'MCA · 2026–2028', 'Nashik, Maharashtra', 'July 10, 2026',
      10000, 'Early riser (6 AM – 10:30 PM)', 'Vegetarian · Non-smoker', 'early', 1, 1,
      JSON.stringify(['Early riser', 'Non-smoker']),
      'Incoming MCA student at VIT Pune. Early riser, tidy, looking for a quiet 2BHK or twin-sharing PG within 1 km of campus.',
      'Incoming MCA student from Nashik.',
      IMAGES.avatarStudent1, 'rohan.deshmukh@vit.edu.in', 0,
      hashGovId('GOV-4410', config.govIdHashSalt), 0,
      'VIT_Admission_2026.pdf', '1.8 MB · Verified 2 days ago',
      null, now, now,
    ],
    [
      'aarav', 'student', 'Aarav Kulkarni', 'Aarav K.', '9823011101', '+91 ••••••1101', 3, 'active',
      'VIT Pune', 'Bibwewadi', 'Pune', 'MCA', 'MCA 2026', 'Nagpur', 'July 10, 2026',
      9000, 'Early riser (6 AM – 10:30 PM)', 'Vegetarian · Non-smoker', 'early', 1, 1,
      JSON.stringify(['Early riser', 'Non-smoker']),
      'Early riser, non-smoker, prefers quiet study hours after 9 PM. Looking for a twin-sharing PG or 2BHK near Bibwewadi.',
      'Interested in backend systems, open-source tooling, and badminton on weekends.',
      IMAGES.avatarStudent1, 'aarav.kulkarni@vit.edu.in', 1,
      hashGovId('GOV-AARAV', config.govIdHashSalt), 0,
      'VIT_Admission_Aarav.pdf', '1.5 MB · Verified',
      JSON.stringify({ cityCampus: 30, branchBatch: 20, budgetFit: 24, lifestyle: 20 }), now, now,
    ],
    [
      'ananya', 'student', 'Ananya Joshi', 'Ananya J.', '9823011102', '+91 ••••••1102', 3, 'active',
      'VIT Pune', 'Bibwewadi', 'Pune', 'B.Tech CSE', 'B.Tech CSE 2026', 'Kolhapur', 'July 10, 2026',
      8500, 'Early riser (6 AM – 10:30 PM)', 'Vegetarian · Non-smoker', 'early', 1, 1,
      JSON.stringify(['Vegetarian', 'Early riser']),
      'Organized, vegetarian, looking for a female roommate for Saraswati Residency PG near Upper Indira Nagar.',
      'Joining CSE honours track. Looking to form a study group for first-semester DSA.',
      IMAGES.avatarStudent2, 'ananya.joshi@vit.edu.in', 1,
      hashGovId('GOV-ANANYA', config.govIdHashSalt), 0,
      'VIT_Admission_Ananya.pdf', '1.6 MB · Verified',
      JSON.stringify({ cityCampus: 30, branchBatch: 15, budgetFit: 22, lifestyle: 22 }), now, now,
    ],
    [
      'kabir', 'student', 'Kabir Sharma', 'Kabir S.', '9823011103', '+91 ••••••1103', 2, 'active',
      'VIT Pune', 'Bibwewadi', 'Pune', 'MCA', 'MCA 2026', 'Indore', 'July 12, 2026',
      10000, 'Night owl (After midnight)', 'Any diet · Non-smoker', 'night', 0, 1,
      JSON.stringify(['Non-smoker']),
      'Night owl coder, respectful of shared spaces, bringing own monitor and desk setup. Open to 2BHK in Bibwewadi.',
      'Full-stack MERN developer, planning to travel from Indore on July 12.',
      IMAGES.avatarStudent3, 'kabir.sharma@vit.edu.in', 0,
      hashGovId('GOV-KABIR', config.govIdHashSalt), 0,
      'VIT_Offer_992.pdf', '1.4 MB · Pending review',
      JSON.stringify({ cityCampus: 30, branchBatch: 20, budgetFit: 25, lifestyle: 11 }), now, now,
    ],
    [
      'meera', 'student', 'Meera Nair', 'Meera N.', '9823011104', '+91 ••••••1104', 2, 'active',
      'PICT Pune', 'Dhankawadi', 'Pune', 'M.Tech', 'M.Tech 2026', 'Kochi', 'July 5, 2026',
      7800, 'Early riser (6 AM – 10:30 PM)', 'Vegetarian · Non-smoker', 'early', 1, 1,
      JSON.stringify(['Quiet study', 'Early riser']),
      'Calm, tidy, prefers hostel or twin-sharing PG with mess and high-speed Wi-Fi included.',
      'Specializing in embedded systems and machine learning. Moving to Pune in early July.',
      IMAGES.avatarStudent4, 'meera.nair@pict.edu', 0,
      hashGovId('GOV-MEERA', config.govIdHashSalt), 0,
      'PICT_Offer_2026.pdf', '1.2 MB · Verified',
      JSON.stringify({ cityCampus: 24, branchBatch: 14, budgetFit: 21, lifestyle: 22 }), now, now,
    ],
    [
      'USR-2190', 'student', 'Vikram Rao', 'Vikram R.', '9823099041', '+91 ••••••9041', 2, 'active',
      'VIT Pune', 'Bibwewadi', 'Pune', 'MCA', 'MCA 2026', 'Satara', 'July 10, 2026',
      9000, 'Flexible', 'No preference', 'flexible', 0, 1,
      JSON.stringify(['Flexible']),
      'Verified student.', '', IMAGES.avatarStudent1, 'vikram@vit.edu.in', 0,
      hashGovId('GOV-DUPLICATE-SAMPLE', config.govIdHashSalt), 0,
      '', '', null, now, now,
    ],
    [
      'USR-8841', 'student', 'Suspicious Duplicate', 'Suspicious D.', '9823088841', '+91 ••••••8841', 1, 'active',
      'VIT Pune', 'Bibwewadi', 'Pune', 'MCA', 'MCA 2026', 'Pune', 'July 10, 2026',
      9000, 'Flexible', 'No preference', 'flexible', 0, 1,
      JSON.stringify([]),
      '', '', IMAGES.avatarStudent3, '', 0,
      hashGovId('GOV-DUPLICATE-SAMPLE', config.govIdHashSalt), 0,
      '', '', null, now, now,
    ],
    [
      'USR-7102', 'student', 'Flagged Broker Account', 'Flagged B.', '9823077102', '+91 ••••••7102', 1, 'auto_suspended',
      'VIT Pune', 'Bibwewadi', 'Pune', 'MCA', 'MCA 2026', 'Pune', 'July 10, 2026',
      9000, 'Flexible', 'No preference', 'flexible', 0, 1,
      JSON.stringify([]),
      '', '', IMAGES.avatarStudent3, '', 0,
      hashGovId('GOV-7102', config.govIdHashSalt), 0,
      '', '', null, now, now,
    ],
    [
      'sunita-owner', 'owner', 'Sunita Kulkarni', 'Sunita K.', '9823055001', '+91 ••••••5001', 3, 'active',
      '', '', 'Pune', '', '', '', '',
      0, 'Flexible', 'No preference', 'flexible', 0, 1,
      JSON.stringify([]),
      'Verified property owner near VIT Pune Bibwewadi.', '', IMAGES.avatarStudent4, '', 0,
      hashGovId('GOV-SUNITA', config.govIdHashSalt), 1,
      '', '', null, now, now,
    ],
    [
      'OWN-RAJESH', 'owner', 'Rajesh Patil', 'Rajesh P.', '9823055002', '+91 ••••••5002', 3, 'active',
      '', '', 'Pune', '', '', '', '',
      0, 'Flexible', 'No preference', 'flexible', 0, 1,
      JSON.stringify([]),
      'Verified hostel owner.', '', IMAGES.avatarStudent1, '', 0,
      hashGovId('GOV-RAJESH', config.govIdHashSalt), 1,
      '', '', null, now, now,
    ],
    [
      'OWN-PRAKASH', 'owner', 'Prakash Gokhale', 'Prakash G.', '9823055003', '+91 ••••••5003', 3, 'active',
      '', '', 'Pune', '', '', '', '',
      0, 'Flexible', 'No preference', 'flexible', 0, 1,
      JSON.stringify([]),
      'Verified flat owner.', '', IMAGES.avatarStudent3, '', 0,
      hashGovId('GOV-PRAKASH', config.govIdHashSalt), 1,
      '', '', null, now, now,
    ],
    [
      'ADM-04', 'admin', 'Moderator ADM-04', 'ADM-04', '9823000004', '+91 ••••••0004', 3, 'active',
      '', '', 'Pune', '', '', '', '',
      0, 'Flexible', 'No preference', 'flexible', 0, 1,
      JSON.stringify([]),
      'Platform Moderator', '', IMAGES.avatarStudent2, 'admin@campusconnect.local', 1,
      null, 1,
      '', '', null, now, now,
    ],
  ];

  for (const u of users) {
    insertUser.run(...u);
  }

  // Seed verification documents
  db.prepare(`
    INSERT INTO verification_documents (id, user_id, kind, original_name, mime_type, size_bytes, size_label, storage_key, sha256_hash, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'doc-kabir-1',
    'kabir',
    'admission_proof',
    'VIT_Offer_992.pdf',
    'application/pdf',
    1468006,
    '1.4 MB',
    'seed-vit-offer-992.pdf',
    'seedhashkabir',
    'pending',
    now
  );

  db.prepare(`
    INSERT INTO verification_documents (id, user_id, kind, original_name, mime_type, size_bytes, size_label, storage_key, sha256_hash, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'doc-rohan-1',
    'USR-4410',
    'admission_proof',
    'VIT_Admission_2026.pdf',
    'application/pdf',
    1887436,
    '1.8 MB',
    'seed-rohan-vit-2026.pdf',
    'seedhashrohan',
    'approved',
    now
  );

  // Seed housing listings
  const insertListing = db.prepare(`
    INSERT INTO housing_listings (
      id, owner_id, owner_name, owner_verified, title, type, rent_monthly, deposit,
      distance, locality, room_summary, beds_available, status, rating, review_count,
      description, image, amenities_json, featured_review_json, deleted_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)
  `);

  const listings = [
    [
      'LST-108', 'sunita-owner', 'Sunita Kulkarni', 1, 'Saraswati Residency PG', 'PG', 8500, 15000,
      '0.6 km from VIT Pune', 'Upper Indira Nagar, Bibwewadi, Pune', 'Twin Sharing', 4, 'Owner-Verified', 4.7, 18,
      'Clean twin-sharing PG rooms with individual study desks, high-speed 100 Mbps Wi-Fi, 2-time home-cooked mess, and biometric main gate.',
      IMAGES.housingPgRoom,
      JSON.stringify([
        { icon: 'wifi', label: '100 Mbps Wi-Fi' },
        { icon: 'restaurant', label: 'Mess included' },
        { icon: 'fingerprint', label: 'Biometric gate' },
      ]),
      JSON.stringify({
        quote: 'Peaceful study environment and owner responds quickly to maintenance requests.',
        author: 'Siddharth M. (TY B.Tech)',
        rating: '4.7 / 5.0',
      }),
      now, now,
    ],
    [
      'LST-112', 'OWN-RAJESH', 'Rajesh Patil', 1, 'Deccan Scholar Hostel', 'Hostel', 7200, 12000,
      '0.9 km from VIT Pune', 'Bibwewadi Road, Pune', '3-Bed Dorm', 6, 'Owner-Verified', 4.5, 24,
      'Dedicated student hostel with quiet reading room, laundry service, RO drinking water on every floor, and 24/7 security.',
      IMAGES.housingHostelExterior,
      JSON.stringify([
        { icon: 'local_library', label: 'Reading hall' },
        { icon: 'local_laundry_service', label: 'Weekly laundry' },
        { icon: 'shield', label: '24/7 Security' },
      ]),
      JSON.stringify({
        quote: 'Great reading hall during exam weeks and super close to campus main gate.',
        author: 'Nikhil P. (SY MCA)',
        rating: '4.5 / 5.0',
      }),
      now, now,
    ],
    [
      'LST-119', 'OWN-PRAKASH', 'Prakash Gokhale', 1, 'Bibwewadi 2BHK Shared Flat', 'Flat', 10500, 20000,
      '1.2 km from VIT Pune', 'Bibwewadi, Pune', 'Per bed share', 2, 'Owner-Verified', 4.8, 9,
      'Semi-furnished 2BHK apartment ideal for 4 students. Includes modular kitchen, geyser, balcony, and covered two-wheeler parking.',
      IMAGES.housingFlatLiving,
      JSON.stringify([
        { icon: 'countertops', label: 'Modular kitchen' },
        { icon: 'two_wheeler', label: 'Covered parking' },
        { icon: 'water_drop', label: '24/7 Water' },
      ]),
      JSON.stringify({
        quote: 'Spacious balcony, zero brokerage, and clear agreement directly with Prakash sir.',
        author: 'Tanvi K. (Final Year CSE)',
        rating: '4.8 / 5.0',
      }),
      now, now,
    ],
    [
      'LST-124', 'sunita-owner', 'Sunita Kulkarni', 1, 'Indira Nagar 2BHK Annex', 'Flat', 10200, 18000,
      '0.8 km from VIT Pune', 'Upper Indira Nagar, Bibwewadi, Pune', 'Shared Flat', 2, 'Pending Verification', 4.6, 9,
      'Bright newly painted 2BHK student flat with study tables, inverter backup, and attached balconies.',
      IMAGES.housingFlatLiving,
      JSON.stringify([
        { icon: 'wifi', label: 'Fiber ready' },
        { icon: 'bolt', label: 'Inverter backup' },
        { icon: 'desk', label: 'Study tables' },
      ]),
      JSON.stringify({
        quote: 'Clean layout and quiet lane ideal for postgraduate students.',
        author: 'Pranav S. (FY MCA)',
        rating: '4.6 / 5.0',
      }),
      now, now,
    ],
  ];

  for (const l of listings) {
    insertListing.run(...l);
  }

  // Seed conversations & messages for USR-4410
  const insertConvo = db.prepare(`
    INSERT INTO conversations (id, user_a_id, user_b_id, context_banner, last_time, last_message_ms, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertConvo.run('convo-rohan-aarav', 'USR-4410', 'aarav', 'Today · Roommate Match 94/100', '10:42', nowMs - 60000, now);
  insertConvo.run('convo-rohan-ananya', 'USR-4410', 'ananya', 'Yesterday · Cohort VIT Pune Batch 2026', 'Yesterday', nowMs - 86400000, now);
  insertConvo.run('convo-rohan-sunita', 'USR-4410', 'sunita-owner', 'Mon · Housing Enquiry #ENQ-204', 'Mon', nowMs - 172800000, now);

  const insertMsg = db.prepare(`
    INSERT INTO messages (id, conversation_id, sender_id, text, timestamp_label, status, created_at_ms)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertMsg.run('m1', 'convo-rohan-aarav', 'aarav', 'Hey Rohan! Saw we matched at 94/100 for VIT Pune MCA. Are you planning to move in before July 15?', '10:36 AM', 'Delivered', nowMs - 180000);
  insertMsg.run('m2', 'convo-rohan-aarav', 'USR-4410', 'Yes! Reaching Pune on July 10. I shortlisted Saraswati Residency PG (0.6 km from gate) and a 2BHK in Bibwewadi.', '10:39 AM', 'Delivered', nowMs - 120000);
  insertMsg.run('m3', 'convo-rohan-aarav', 'aarav', 'Sure, let us visit Saraswati PG tomorrow at 4 PM. I already messaged the verified owner.', '10:42 AM', 'Delivered', nowMs - 60000);

  insertMsg.run('a1', 'convo-rohan-ananya', 'ananya', 'Hi Rohan! Are you joining the MCA orientation week group for Bibwewadi?', 'Yesterday 6:15 PM', 'Delivered', nowMs - 86400000);
  insertMsg.run('a2', 'convo-rohan-ananya', 'ananya', 'Did you check the bus route from Indira Nagar?', 'Yesterday 6:18 PM', 'Delivered', nowMs - 86300000);

  insertMsg.run('s1', 'convo-rohan-sunita', 'USR-4410', 'Hello Sunita ma’am, is twin-sharing available at Saraswati Residency PG from July 10?', 'Mon 11:10 AM', 'Delivered', nowMs - 172900000);
  insertMsg.run('s2', 'convo-rohan-sunita', 'sunita-owner', 'Twin-sharing room #204 is available from July 1. You can visit with your roommate tomorrow at 4 PM.', 'Mon 11:24 AM', 'Delivered', nowMs - 172800000);

  // Seed owner enquiries
  const insertEnquiry = db.prepare(`
    INSERT INTO housing_enquiries (id, listing_id, student_id, owner_id, student_name, trust_level, listing_title, message, scheduled, conversation_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertEnquiry.run('enq-1', 'LST-108', 'aarav', 'sunita-owner', 'Aarav Kulkarni', 3, 'Saraswati Residency PG', 'Looking to visit Saraswati Residency PG tomorrow at 4 PM with my classmate Rohan.', 0, 'convo-rohan-aarav', now);
  insertEnquiry.run('enq-2', 'LST-108', 'ananya', 'sunita-owner', 'Ananya Joshi', 3, 'Saraswati Residency PG', 'Is vegetarian tiffin included in the ₹8,500 monthly rent or billed separately?', 0, 'convo-rohan-ananya', now);

  // Seed review queue
  const insertQueue = db.prepare(`
    INSERT INTO review_queue (
      id, kind, title, badge_text, badge_variant, subtitle, target_user_id, target_id,
      document_id, related_listing_id, doc_preview_title, doc_preview_details, status, resolution_note, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertQueue.run(
    'rev-1', 'document', 'Kabir Sharma · Level 2 Admission Proof', 'VIT_Offer_992.pdf', 'neutral',
    'Submitted 14m ago · Signed URL access logged', 'kabir', 'USR-5120 (Kabir S.)',
    'doc-kabir-1', null,
    'VIT Pune — Provisional Admission Offer Letter (MCA 2026)',
    'Candidate: Kabir Sharma · Application #VIT26-0992 · Fee Receipt #88214 verified against institutional format · File size: 1.4 MB PDF.',
    'pending', null, now
  );
  insertQueue.run(
    'rev-2', 'duplicate_id', 'Duplicate Gov ID Flagged', 'Duplicate ID', 'error',
    'User #USR-8841 matched hash of existing verified ID', 'USR-8841', 'USR-8841',
    null, null,
    'SHA-256 Government ID Hash Collision Alert',
    'Account #USR-8841 uploaded a government ID whose salted hash matches verified account #USR-2190 (registered +91 ••••••9041). Automated duplicate prevention triggered.',
    'pending', null, now
  );

  // Seed moderation reports
  db.prepare(`
    INSERT INTO moderation_reports (id, account_id, account_label, status, summary, reporter_count, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    'rep-1',
    'USR-7102',
    'Account #USR-7102',
    'Auto-Suspended',
    '3 distinct student reporters within 7 days (fake broker listing). Active JWT sessions revoked.',
    3,
    now
  );

  const insertRepEvent = db.prepare(`
    INSERT INTO report_events (id, report_id, reporter_id, target_account_id, reason, created_at_ms)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertRepEvent.run('re-1', 'rep-1', 'aarav', 'USR-7102', 'Fake broker listing', nowMs - 86400000);
  insertRepEvent.run('re-2', 'rep-1', 'ananya', 'USR-7102', 'Fake broker listing', nowMs - 43200000);
  insertRepEvent.run('re-3', 'rep-1', 'meera', 'USR-7102', 'Fake broker listing', nowMs - 3600000);

  // Seed audit logs
  const insertAudit = db.prepare(`
    INSERT INTO audit_logs (id, timestamp, admin_id, target, decision, decision_tone, reason, created_at_ms)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertAudit.run('aud-1', '2026-12-03 00:12', 'ADM-04', 'USR-4410 (Rohan D.)', 'Approve Level 2', 'secondary', 'Admission offer letter verified', nowMs - 172800000);
  insertAudit.run('aud-2', '2026-12-02 22:45', 'ADM-02', 'LST-108 (Saraswati PG)', 'Verify Listing', 'secondary', 'Owner deed & ID matched', nowMs - 259200000);

  // Seed notifications for Rohan
  const insertNotif = db.prepare(`
    INSERT INTO notifications (id, user_id, title, subtitle, time_label, read, target_screen, created_at_ms)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertNotif.run('n1', 'USR-4410', 'New roommate match request from Aarav Kulkarni', '94/100 deterministic match · VIT Pune MCA 2026', '12m ago', 0, 'matches', nowMs - 720000);
  insertNotif.run('n2', 'USR-4410', 'Level 2 Admission Proof approved by ADM-04', 'Roommate matching and posting unlocked on your account', '2d ago', 0, 'verification', nowMs - 172800000);
  insertNotif.run('n3', 'USR-4410', 'Sunita Kulkarni replied about Room #204', 'Saraswati Residency PG · Twin sharing available July 1', 'Mon', 0, 'chat', nowMs - 259200000);
}
