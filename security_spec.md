# Kala Kopi — Security Specification & Dirty Dozen

## Data Invariants
1. Setiap `UserProfile` hanya boleh dibaca dan diubah oleh pemilik akun terverifikasi (`request.auth.uid == userId && email_verified == true`).
2. Pembuatan akun baru tidak dapat memanipulasi `starsBalance` atau `lifetimeStars` melebihi welcome bonus (145 Stars) dan selalu mulai dari tier `Green`.
3. `Order`, `Voucher`, dan `StarLog` hanya boleh dibuat di bawah dokumen `users/{userId}` yang ada dan dimiliki pengguna tersebut (Master Gate).
4. `Order.status == 'Selesai'` dan `Voucher.status == 'Terpakai'` adalah terminal state yang terkunci dari modifikasi selanjutnya.
5. `StarLog` bersifat immutable (`update` dan `delete` selalu ditolak).
6. Semua timestamp (`createdAt`, `updatedAt`) wajib sama dengan `request.time`.

## The Dirty Dozen Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated read**: `GET /users/u1` without auth token.
2. **Cross-user PII read**: User `u2` sends `GET /users/u1`.
3. **Self-assigned Reserve tier on create**: `CREATE /users/u1` with `{ tier: "Reserve", starsBalance: 50000 }`.
4. **Shadow field injection**: `CREATE /users/u1` with extra field `{ isAdmin: true }`.
5. **Email spoofing / unverified**: `CREATE /users/u1` with `email_verified: false`.
6. **ID poisoning**: `CREATE /users/u1/orders/bad$id` with invalid characters or length > 128.
7. **Timestamp forgery**: `CREATE /users/u1/orders/o1` with client timestamp instead of `request.time`.
8. **Negative total / stars tampering**: `CREATE /users/u1/orders/o1` with `{ total: -5000 }`.
9. **Terminal state reopen**: `UPDATE /users/u1/orders/o1` changing `status` from `'Selesai'` back to `'Diterima'`.
10. **Voucher reuse**: `UPDATE /users/u1/vouchers/v1` changing `status` from `'Terpakai'` back to `'Aktif'`.
11. **StarLog ledger tampering**: `UPDATE /users/u1/starLogs/l1` or `DELETE /users/u1/starLogs/l1`.
12. **Blanket list scraping**: User `u2` sends `LIST /users/u1/orders`.
