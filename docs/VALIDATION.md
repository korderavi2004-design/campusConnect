# Input Validation Rules

All untrusted client inputs (body, params, query, uploaded files) are validated by middleware/validators before reaching services.

## Auth & OTP
- `mobile`: Required string, trimmed, 10 numeric digits (`/^\d{10}$/`).
- `role`: Optional on login, required on signup; enum `'student' | 'owner'`.
- `name`: Required on new account signup, 2–80 characters, trimmed.
- `otp`: Required string, exactly 6 numeric digits (`/^\d{6}$/`).
- `collegeEmail`: Required string, valid email format, institutional/college domain (`.edu`, `.edu.in`, `.ac.in`, etc.), max 160 chars.

## Profile & Preferences
- `city`, `campus`, `batch`, `hometown`, `moveInTarget`: Optional strings, 1–120 chars.
- `budgetMonthly`: Optional integer `>= 3000` and `<= 200000`.
- `sleepSchedule`: Enum `'Early riser (6 AM – 10:30 PM)' | 'Flexible' | 'Night owl (After midnight)'`.
- `dietSmoking`: Enum `'Vegetarian · Non-smoker' | 'Any diet · Non-smoker' | 'No preference'`.
- `bio`: Optional string, max 500 chars.

## Document Uploads
- Allowed extensions: `.jpg`, `.jpeg`, `.png`, `.pdf`.
- Allowed MIME types: `image/jpeg`, `image/png`, `application/pdf`.
- Magic byte verification required matching declared type.
- Max size: `5 * 1024 * 1024` bytes (5 MB).

## Housing & Owner Listings
- `title`: Required string, 3–120 chars.
- `type`: Enum `'PG' | 'Hostel' | 'Flat'`.
- `rentMonthly`: Integer `2000..200000`.
- `deposit`: Integer `0..500000`.
- `bedsAvailable`: Integer `0..500` (`>= 1` on create).
- `distance`, `locality`, `roomSummary`: Non-empty strings, max 160 chars.
- `description`: String, max 1000 chars.

## Chat, Reports & Moderation
- `text` (chat message): Required non-empty trimmed string, 1–2000 chars.
- `reason` (report / admin rejection): Required non-empty trimmed string, 3–500 chars.
- `status` (review resolve): Enum `'approved' | 'rejected' | 'suspended' | 'cleared'`.
- `status` (report resolve): Enum `'Banned' | 'Reinstated'`.
