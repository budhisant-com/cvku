# Security Specification — Portofolio Budi Santosa, ST

## 1. Data Invariants
1. **Default-Deny Safety Net**: Seluruh jalur dokumen ditolak secara bawaan kecuali diizinkan eksplisit.
2. **Verified Admin RBAC**: Hak tulis (`create`, `update`, `delete`) pada seluruh koleksi konten portofolio hanya diberikan kepada pengguna Google Auth yang memiliki `email_verified == true` **dan** merupakan administrator terdaftar (`/admins/{uid}`) atau email bootstrap `budisantosa80@guru.smk.belajar.id` dengan `email_verified == true`.
3. **Immutable Ownership & Timestamps**: `ownerId`/`authorId` dan `createdAt` tidak dapat diubah setelah dibuat; `createdAt` dan `updatedAt` wajib sama dengan `request.time`.
4. **Public vs Draft Isolation**: Pengunjung publik hanya dapat membaca dokumen `portfolioWorks`, `portfolioSkills`, dan `portfolioExperiences` dengan `published == true`. Dokumen draf (`published == false`) hanya dapat dibaca oleh admin.
5. **Strict Key Allowlist & Size Bounds**: Tidak ada *shadow field* yang diizinkan (`hasAll` + `hasOnly` pada create, `affectedKeys().hasOnly(...)` pada update), serta setiap string/array memiliki batas ukuran maksimum.
6. **Safe Document IDs**: Setiap ID dokumen (`profileId`, `workId`, `skillId`, `expId`, `adminId`) wajib memenuhi pola `^[a-zA-Z0-9_\-]+$` dan panjang ≤ 128 karakter.
7. **Admin Collection Protection**: Tidak ada pengguna non-admin yang dapat menulis atau membaca daftar `/admins`.

## 2. "Dirty Dozen" Adversarial Payloads (Harus PERMISSION_DENIED)
1. **Anonymous Write**: Pengunjung tanpa login mengirim `setDoc` ke `/portfolioWorks/test-1`.
2. **Non-Admin Verified User Write**: Pengguna Google terverifikasi dengan email `hacker@example.com` mencoba `create` di `/portfolioSkills/s1`.
3. **Email Spoof (Unverified)**: Akun dengan email `budisantosa80@guru.smk.belajar.id` tetapi `email_verified: false` mencoba `update` `/portfolioProfile/main`.
4. **Self-Assigned Admin Escalation**: Pengguna biasa mencoba membuat dokumen `/admins/{uid}` milik sendiri.
5. **Shadow / Ghost Field on Create**: Admin mengirim dokumen `portfolioWorks` dengan field tambahan `isSuperAdmin: true`.
6. **Shadow / Ghost Field on Update**: Admin mengirim `update` pada `portfolioWorks` yang menyertakan field tak terdaftar `extraNote: "hack"`.
7. **Owner ID Spoofing**: Admin membuat `portfolioWorks` dengan `authorId: "other_user_uid"`.
8. **Immutable Field Tampering**: Admin mengubah `createdAt` atau `authorId` saat melakukan `update` pada `portfolioExperiences`.
9. **Client Timestamp Forgery**: Admin mengirim `updatedAt` masa lalu/masa depan bukan `request.time`.
10. **Oversized String / Resource Poisoning**: Admin mengirim `description` berukuran > 2500 karakter atau `workId` dengan karakter terlarang/panjang > 128.
11. **Invalid Type Poisoning**: Admin mengirim `level: "seratus"` (string, bukan number) atau `level: 250` pada `portfolioSkills`.
12. **Draft Leakage List Query**: Pengunjung publik menjalankan `list` query pada `/portfolioWorks` tanpa filter `where('published', '==', true)`.
