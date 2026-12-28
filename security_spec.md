# Security Specification — READING TIME

## 1. Data Invariants
1. A `UserProfile` document at `/users/{userId}` can only be read, created, or updated by the authenticated, email-verified user whose `request.auth.uid == userId`. No email/PII is stored in Firestore.
2. An `ExerciseSession` at `/users/{userId}/sessions/{sessionId}` is immutable after creation (`update: false`), must have `ownerId == userId == request.auth.uid`, valid `mode`, `level`, American `grade`, bounded integer stats, and `createdAt == request.time`.
3. A `CustomStory` at `/users/{userId}/stories/{storyId}` must belong to `userId`, contain 1–5 pages max (`pageCount >= 1 && pageCount <= 5 && pages.size() == pageCount`), bounded strings and arrays, valid `level` and `coverTheme`, and server timestamps.
4. A `ReadingProgress` at `/users/{userId}/readingProgress/{storyId}` must match `ownerId == userId`, `storyId == {storyId}`, bounded `bestScore` (0–3) and `lastPage` (1–5), and `updatedAt == request.time`.
5. All other paths are default-deny (`allow read, write: if false`).

## 2. Dirty Dozen Malicious Payloads
1. **Cross-user profile read**: User B attempts `get(/users/userA)` -> `PERMISSION_DENIED`.
2. **Unverified email write**: User with `email_verified: false` creates `/users/userA` -> `PERMISSION_DENIED`.
3. **Owner spoofing on profile**: User A writes `uid: "userB"` to `/users/userA` -> `PERMISSION_DENIED`.
4. **Shadow field injection**: User A creates `/users/userA` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
5. **Poisoned document ID**: User A creates `/users/userA/sessions/${'x'.repeat(200)}` -> `PERMISSION_DENIED`.
6. **Client-forged timestamp**: User A creates session with `createdAt: Timestamp(2020)` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
7. **Immutable session tamper**: User A attempts `update` on `/users/userA/sessions/s1` -> `PERMISSION_DENIED`.
8. **Invalid grade injection**: User A creates session with `grade: "SSS+"` -> `PERMISSION_DENIED`.
9. **Oversized story (>5 pages)**: User A creates `/users/userA/stories/st1` with `pageCount: 25` -> `PERMISSION_DENIED`.
10. **Cross-user story list**: User B attempts `list` on `/users/userA/stories` -> `PERMISSION_DENIED`.
11. **Value poisoning on progress update**: User A updates `readingProgress` with `bestScore: "hacked"` or `bestScore: 999` -> `PERMISSION_DENIED`.
12. **Blanket collection read**: Any user attempts `get(/test/connection)` or unknown collection -> `PERMISSION_DENIED`.
