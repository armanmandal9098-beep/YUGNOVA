# YUGNOVA Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Admin Exclusivity**: Only verified admin accounts (`armanmandal9098@gmail.com` with `email_verified == true` or UIDs listed in `/admins/{uid}` with `email_verified == true`) can create, update, or delete `/projects`, update `/siteSettings`, or read/manage `/orders`, `/messages`, and `/admins`.
2. **PII Isolation**: Customer PII (`customerEmail`, `customerPhone`, `email`, `phone`) inside `/orders` and `/messages` is strictly unreadable (`get` and `list` denied) by unauthenticated visitors and non-admin authenticated users.
3. **Orphan Prevention on Purchase Enquiries**: An `/orders/{orderId}` document cannot be created unless `/projects/{incoming().projectId}` exists in Firestore.
4. **Payment State Integrity**: Public visitors creating a purchase enquiry via `Buy Now` MUST set `status == 'pending_enquiry'`, `paymentStatus == 'enquiry_only'`, and `paymentProvider == 'razorpay_ready'`. Clients cannot spoof a `'paid'` order.
5. **Strict Temporal Integrity & Bounded Payloads**: Every `create` requires `createdAt == request.time` and `updatedAt == request.time`; every string and array has strict upper size bounds; every document ID matches `^[a-zA-Z0-9_-]+$`.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Project Creation**: Visitor tries `setDoc(doc(db, 'projects', 'hack'), ...)` -> Denied (`!isAdmin()`).
2. **Non-Admin Project Price Edit**: Signed-in non-admin user tries `updateDoc(doc(db, 'projects', 'p1'), { priceInr: 1 })` -> Denied (`!isAdmin()`).
3. **Shadow Field Injection on Order**: Visitor creates order with extra `{ isPaidOverride: true }` -> Denied (`keys().hasOnly(...)`).
4. **Payment Status Spoofing**: Visitor creates order with `{ status: 'paid', paymentStatus: 'paid' }` -> Denied (`status == 'pending_enquiry' && paymentStatus == 'enquiry_only'`).
5. **Orphaned Project Reference**: Visitor creates order referencing nonexistent `projectId: 'nonexistent_999'` -> Denied (`exists(/databases/$(database)/documents/projects/...)`).
6. **PII Order List Scraping**: Unauthenticated or non-admin signed-in user calls `getDocs(collection(db, 'orders'))` -> Denied (`allow list: if isAdmin()`).
7. **PII Message Read**: Unauthenticated or non-admin user calls `getDoc(doc(db, 'messages', 'm1'))` -> Denied (`allow get: if isAdmin()`).
8. **Message Status Spoofing**: Visitor creates contact message with `{ status: 'replied' }` -> Denied (`status == 'unread'`).
9. **Spoofed Email Unverified Admin**: User with `email: 'armanmandal9098@gmail.com'` and `email_verified: false` attempts admin write -> Denied (`email_verified == true` check).
10. **ID Poisoning**: Attacker writes document with ID containing `../` or >128 chars -> Denied (`isValidId()`).
11. **Timestamp Forgery**: Attacker creates project/order/message with backdated `createdAt` -> Denied (`createdAt == request.time`).
12. **Self-Privilege Escalation**: Non-admin signed-in user tries `setDoc(doc(db, 'admins', request.auth.uid), { role: 'admin' })` -> Denied (`isAdmin()`).
