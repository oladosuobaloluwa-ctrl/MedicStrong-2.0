# MedicStrong 2.0 Firestore Security Specification

## 1. Data Invariants
1. No PII (`email`) is ever stored on `/users/{userId}` documents; PII lives strictly in `/users/{userId}/private/{docId}` readable and writable only by the owner (`request.auth.uid == userId`). Users can only read (`get`) and write their own `/users/{userId}` document (`allow list: if false`).
2. Unverified users (`request.auth.token.email_verified != true`) are denied all writes and user/PII reads.
3. Users cannot self-assign `role: "admin"` or `"moderator"` on creation, nor escalate `role` or decrease/reset `xp` on update (`incoming().xp >= existing().xp`).
4. Subcollection records inside `/activeQuizSession/{roomCode}/...` validate existence of the parent room via `get()` / `exists()` and enforce room status checks (`status != 'completed' && status != 'ended'`).
5. Terminal room states (`completed`, `ended`) cannot transition back to `waiting` or `in_progress` by non-admins.
6. Every document ID path variable is bounded by `isValidId()` (`<= 128` chars, `^[a-zA-Z0-9_\-]+$`), every string and array has `.size()` bounds, and timestamps enforce `request.time`.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Privilege Escalation on Signup**: Creating `/users/attacker` with `role: "admin"` -> **PERMISSION_DENIED**.
2. **Cross-User Profile Read / Enumeration**: User A trying `get` or `list` on `/users/userB` -> **PERMISSION_DENIED**.
3. **Ghost Field Injection (Shadow Update)**: Updating `/users/uid` with `{ displayName: "Ok", isVerifiedAdmin: true }` -> **PERMISSION_DENIED**.
4. **XP Downgrade / Negative Write**: Updating `/users/uid` with `{ xp: -10 }` or `incoming().xp < existing().xp` -> **PERMISSION_DENIED**.
5. **Email Spoofing Admin**: Calling admin-only path with `email == adminEmail` and `email_verified: false` -> **PERMISSION_DENIED**.
6. **ID Poisoning**: Creating `/communityPosts/<1500-char-junk-id>` -> **PERMISSION_DENIED**.
7. **Author Impersonation**: Creating a community post with `authorUid != request.auth.uid` -> **PERMISSION_DENIED**.
8. **Room Terminal Reopen**: Updating an already `completed` live quiz room back to `in_progress` as a non-admin -> **PERMISSION_DENIED**.
9. **Orphaned Room Member**: Writing `/activeQuizSession/nonexistent_room/members/uid` -> **PERMISSION_DENIED**.
10. **Non-Host Room Start**: Non-host participant updating `status` or `currentQuestionIndex` on `/activeQuizSession/{roomCode}` -> **PERMISSION_DENIED**.
11. **Backdated Timestamp Forgery**: Creating `/communityPosts/{id}` with client-supplied `createdAt` != `request.time` -> **PERMISSION_DENIED**.
12. **Unauthorized Notification Scraping**: Listing `/notifications` where `recipientUid != request.auth.uid` -> **PERMISSION_DENIED**.
