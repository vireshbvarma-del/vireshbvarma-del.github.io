# DLLE K.P.B. Hinduja College — Firestore Security Specification

## 1. Data Invariants
1. **Public Read-Only Portal**: Public visitors may read `events`, `gallery`, `notices`, `achievements`, and `meta/site`, which contain zero PII.
2. **Strict Admin-Only Mutations**: Only verified admins (`dllehinduja2627@gmail.com` with `email_verified == true` or UIDs listed in `/admins/{uid}` with `email_verified == true`) can create, update, or delete any document.
3. **Immutable Ownership & Server Timestamps**: `createdAt` and `createdBy` are set to `request.time` and `request.auth.uid` on creation and cannot be altered on update; `updatedAt` must always equal `request.time`.
4. **No Shadow Fields, Unsafe Image URLs, or Oversized Payloads**: Every collection validates exact required and allowed keys (`hasAll` + `hasOnly`), type constraints, enum values, bounded array sizes, explicit string `.size()` limits, `seatsRegistered <= seatsTotal`, and strict image URL allowlists (`https://`, bundled raster assets, or raster `data:image/(jpeg|png|webp);base64,` — blocking `javascript:`, `data:image/svg+xml`, `http://`, and path traversal).
5. **PII Isolation (`admins`)**: The `/admins/{adminUid}` collection holds admin email addresses (validated against email format regex) and is strictly restricted to the bootstrap admin or the owner UID (`request.auth.uid == adminUid`) for `get`, and bootstrap admin only for `list` / writes.

## 2. The "Dirty Dozen" Attack Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Event Creation**: Anonymous user attempts `create` on `/events/ev-hack`.
2. **Non-Admin Signed-In Mutation**: Verified non-admin Google user attempts `create` on `/gallery/gal-hack`.
3. **Email Spoofing Attack**: Token claims `email == 'dllehinduja2627@gmail.com'` with `email_verified == false`.
4. **Self-Assigned Admin Escalation**: Non-admin user attempts `create` on `/admins/{theirUid}`.
5. **Shadow Field Injection**: Admin attempts `create` on `/events/ev-1` or `update` on `/meta/site` with extra ghost key `isFeatured: true`.
6. **Malicious Image URL / SVG XSS Injection**: Admin or compromised client attempts `create` on `/gallery/gal-1` with `image: "javascript:alert(1)"` or `image: "data:image/svg+xml;base64,PHN2Zy8+"` or `http://127.0.0.1/img.png`.
7. **Invalid Path ID Poisoning**: Admin attempts `create` on `/events/invalid$id!with/chars`.
8. **Timestamp Spoofing**: Admin attempts `create` on `/notices/nt-1` with client-supplied `createdAt` != `request.time`.
9. **Immutable Field Tampering**: Admin attempts `update` on `/events/ev-1` modifying `createdBy` or `createdAt`.
10. **Value Poisoning & Seat Overflow on Update**: Admin attempts `update` on `/events/ev-1` setting `creditHours: "twelve"`, `status: "Deleted"`, or `seatsRegistered: 999` when `seatsTotal: 50`.
11. **Array Overflow Attack**: Admin attempts `create` on `/events/ev-1` with 25 items in `highlights` (> max 10).
12. **Admin PII Scraping**: Non-admin signed-in user attempts `get` or `list` on `/admins`.
