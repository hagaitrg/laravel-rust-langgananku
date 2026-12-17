# Rencana Fitur Inti LanggananKu

Dokumen ini merangkum hasil pengecekan struktur project dan rencana implementasi fitur inti LanggananKu. Belum ada kode yang ditulis; rencana ini jadi acuan kerja bertahap.

## Ringkasan kondisi project saat ini

- `src/app.rs`: sudah ada `with_migrations`, `with_auth` (session guard `Users<User>`), routing web/api/channels, middleware web (`HandleInertiaRequests` + contoh middleware).
- `src/routes/web.rs`: baru `GET /` -> `welcome::show` (belum ada auth & resource langganan).
- `src/http/handlers/`: baru `welcome.rs`.
- `src/models/`: baru `user.rs` (`User` + `UserFactory`, `Authenticatable`, `password`/`remember_token` `#[serde(skip)]`).
- `database/migrations/`: baru tabel `users`+`sessions`, `cache`, `jobs` (migrasi Rust, forward-only). Belum ada tabel langganan.
- `tests/`: baru `welcome.rs`; `src/testing.rs` sudah `for_testing`, env testing (queue sync, mail log, session memory, dll), `refresh_database()`.
- Frontend: `resources/js/pages/` baru `Welcome.tsx`, `Error.tsx`; Inertia share `name` + `status`.
- Framework docs terpasang: `laravel-rust-0.2.0` (dicek via script skill).

**Kesimpulan:** fondasi ada, tetapi belum ada flow login/register, domain langganan, dan scheduler/command pengingat. Kebutuhan #1 mensyaratkan "user yang login", jadi auth minimal adalah prasyarat.

## Kebutuhan produk

1. User yang login bisa menambah, melihat, mengubah, dan menghapus langganan miliknya.
2. Data langganan: nama, kategori, harga (rupiah), siklus tagihan (bulanan/tahunan), tanggal mulai berlangganan, jumlah hari pengingat sebelum tagihan (default 3), status aktif.
3. Aplikasi menghitung tanggal tagihan berikutnya secara otomatis.
4. Dashboard menampilkan total pengeluaran per bulan (langganan tahunan dibagi 12) dan 5 tagihan terdekat.
5. Setiap pagi, aplikasi mengirim email pengingat untuk tagihan yang akan jatuh tempo, dan satu tagihan hanya boleh diingatkan satu kali.

## Aturan yang wajib diikuti (dari AGENTS.md)

- UI (`resources/js/pages/`) dan pesan validasi dalam Bahasa Indonesia.
- Harga disimpan sebagai integer `i64` (rupiah, tanpa desimal).
- Semua query langganan di-scope ke `Authenticated<User>`; setiap aksi record dicek lewat `#[policy]` (policy di file model yang sama di `src/models/`).
- Input pakai `#[laravel::input]` (`Valid<T>`) / `#[laravel::query]` (`Query<T>`) dengan atribut otorisasi eksplisit; bukan validasi manual di handler.
- Logika bisnis reusable di `src/models/`, `src/actions/`, atau `src/jobs/`. Nilai tetap (siklus tagihan) pakai `enum` Rust.
- Jangan jalankan perintah destruktif (`migrate:fresh`, `dropdb`, dll).
- Satu langkah kecil per permintaan; setiap fitur baru wajib test `#[laravel::test]`; verifikasi setelah perubahan.

## Rancangan

### 1. Tabel (migrasi Rust baru, forward-only)

Buat migrasi baru `create_subscriptions_table` (jangan ubah migrasi yang sudah ada).

Kolom usulan:
- `id` (pk)
- `user_id` (foreign key -> `users.id`, `constrained().cascade_on_delete()`, index) — pemilik data
- `name` string (nama layanan)
- `category` string (kategori; teks bebas, dibatasi panjang)
- `amount` big integer / `i64` (rupiah, integer)
- `billing_cycle` string (nilai enum: `monthly` / `yearly`)
- `started_at` date (tanggal mulai; berbasis tanggal)
- `reminder_days_before` integer kecil (default 3)
- `is_active` boolean (default true)
- `next_billing_date` date (dihitung otomatis; disimpan untuk query "5 tagihan terdekat")
- `reminder_sent_for_date` date nullable (penanda idempotensi: tanggal tagihan yang sudah diperingatkan)
- `timestamps`

Index usulan: `user_id`, dan gabungan untuk query dashboard/pengingat, mis. `(user_id, is_active, next_billing_date)` serta `(is_active, next_billing_date)` (disesuaikan dengan query aktual).

### 2. Model, enum, policy, factory

Semua domain langganan disatukan di `src/models/subscription.rs`, lalu re-export dari `src/models/mod.rs`.

- `Subscription` (`#[model]`): field sesuai tabel (`amount: i64`, `billing_cycle: BillingCycle`, `started_at`/`next_billing_date` tipe tanggal, `reminder_days_before`, `is_active: bool`, `reminder_sent_for_date: Option<...>`). `#[belongs_to] pub user: BelongsTo<User>`.
- `User`: tambah `#[has_many] pub subscriptions: HasMany<Subscription>`.
- `BillingCycle` enum Rust: `Monthly`, `Yearly` (serialize/deserialize ke `monthly`/`yearly`). Ditaruh di file model yang sama (dipakai lintas domain langganan).
- `SubscriptionPolicy` (`#[policy]`, unit struct, file yang sama, blok terpisah): ability `view`, `update`, `delete` (serta `view_any`/`create` bila diperlukan) dengan aturan `user.id == subscription.user_id`. Helper privat di `impl` tanpa `#[policy]`.
- `SubscriptionFactory`: state default masuk akal (aktif, bulanan, amount integer, reminder_days_before 3, next_billing_date konsisten). State bantu: `yearly()`, `inactive()`, `due_soon()`.
- Logika bisnis reusable:
  - fungsi/method hitung `next_billing_date` dari `started_at` + siklus relatif ke tanggal acuan (`laravel::now()`), dipakai saat create/update dan saat memajukan tanggal setelah tagihan lewat. Ditaruh di model atau `src/actions/subscriptions/` bila dipakai di beberapa tempat.

### 3. Validasi input

- `SubscriptionForm` (bisa dipakai ulang store/update karena field sama) dengan `#[laravel::input(fills = Subscription)]` dan `#[validate(authenticated)]` (atau hook otorisasi eksplisit).
- Field: `name`, `category`, `amount` (`i64`, min 0/1), `billing_cycle` (`BillingCycle`), `started_at` (tanggal), `reminder_days_before` (integer, min 0, default 3), `is_active` (bool).
- `user_id` tidak dari input (diisi dari `Authenticated<User>`). `next_billing_date` tidak dari input (dihitung server-side).
- Filter/pagination (bila perlu) pakai `#[laravel::query]` + `Query<T>`.
- Pesan validasi dalam Bahasa Indonesia.

### 4. Route, handler, halaman Inertia

Handler lean, resource-oriented di `src/http/handlers/`.

- `src/routes/web.rs` (dalam grup auth): 
  - `GET /dashboard` -> `dashboard::index`
  - Resource `subscriptions`: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy` (route eksplisit/resource sesuai pola framework terpasang). Semua butuh auth.
- Handler `subscriptions`:
  - `index`: query langganan scoped ke auth user, urut deterministik, render `Subscriptions/Index`.
  - `create`: render `Subscriptions/Create`.
  - `store`: `Authenticated(user)` + `Valid(form)`; hitung `next_billing_date`; `create!` dengan `user_id` user; redirect + flash/status Bahasa Indonesia.
  - `show`/`edit`: route model binding + `user.authorize(...)` policy; render props.
  - `update`: authorize policy, hitung ulang `next_billing_date` bila `started_at`/`billing_cycle` berubah, `update!`, redirect.
  - `destroy`: authorize policy, hapus, redirect.
- `dashboard::index`: ambil langganan aktif milik user; hitung `total_bulanan` (bulanan = amount, tahunan = amount/12 integer); ambil 5 tagihan terdekat (aktif, definisi urutan deterministik); render `Dashboard/Index`.
- Frontend (Inertia React TS, Bahasa Indonesia): `Dashboard/Index.tsx`, `Subscriptions/Index.tsx`, `Create.tsx`, `Edit.tsx`, (opsional `Show.tsx`). Form pakai `<Form>` Inertia. Props ditipe eksplisit.

### 5. Pengingat email harian (scheduler + command/action + mail)

Kebutuhan: kirim setiap pagi untuk tagihan yang akan jatuh tempo; satu tagihan hanya diingatkan satu kali.

- Mailable: `src/mail/subscription_reminder.rs` (data minimal: nama langganan, nominal, tanggal tagihan, pemilik), subjek/isi Bahasa Indonesia.
- Logika pemilihan + idempotensi: fungsi/action di `src/actions/subscriptions/` (mis. `send_due_reminders`) yang dipanggil command; command didaftarkan di scheduler (`src/console/mod.rs`) pada jam pagi yang eksplisit. Callback scheduler tetap tipis.
- Kriteria kandidat: `is_active = true` dan `next_billing_date - reminder_days_before == hari_ini` (berdasar `laravel::now()`) DAN `reminder_sent_for_date != next_billing_date`.
- Setelah kirim sukses: set `reminder_sent_for_date = next_billing_date`. (Pemajuan `next_billing_date` setelah lewat perlu aturan eksplisit; lihat kasus tepi/keputusan.)
- Tes: langsung panggil action/command (bukan `schedule:run`), pakai `mail::fake`.

## Langkah kerja kecil (checklist)

- [x] 1. **Fondasi auth minimal (prasyarat #1)**
  - Route/handler/halaman login dan logout minimum tersedia di `/login`; session guard memakai `Users<User>`.
  - Seeder user demo tersedia via `laravel db:seed` (`demo@langgananku.test` / `password`), idempotent.
  - Tes: guest diarahkan ke login; user bisa login/logout (termasuk user hasil seeder); halaman terlindungi butuh auth.

- [x] 2. **Skema & model langganan**
  - Migrasi `create_subscriptions_table` + model `Subscription` + enum `BillingCycle` + relasi `User::subscriptions` + factory + policy dasar.
  - Tes: factory valid; relasi user->subscriptions; default/enum tersimpan benar.

- [x] 3. **Logika hitung tanggal tagihan berikutnya (domain)**
  - Fungsi/method murni hitung `next_billing_date` dari `started_at` + siklus relatif ke tanggal acuan.
  - Tes unit: bulanan/tahunan, start masa lalu/jauh, akhir bulan (31 Jan), tahun kabisat, sudah lewat beberapa siklus.

- [x] 4. **Create + List langganan (scoped ke user)**
  - Route/handler `index`, `create`, `store` + form `Valid<T>`; `user_id` dari auth; `next_billing_date` dihitung; halaman Index/Create (BI).
  - Tes HTTP: guest ditolak; validasi gagal; store sukses milik user & next_billing_date benar; index hanya milik user sendiri.

- [x] 5. **Show/Edit/Update + otorisasi policy**
  - Handler `show/edit/update` + query record yang di-scope ke user login + `user.authorize(...)`.
  - Tes: pemilik bisa lihat/edit/update; user lain ditolak (404) & data tidak berubah; update hitung ulang next_billing_date saat relevan.

- [x] 6. **Delete**
  - Handler `destroy` + policy.
  - Tes: pemilik bisa hapus; user lain tidak bisa.

- [x] 7. **Dashboard ringkasan**
  - `dashboard::index`: total pengeluaran bulanan dari langganan aktif (tahunan/12) lewat `Subscription::monthly_cost()` + 5 tagihan terdekat (aktif, milik user). Halaman Dashboard (BI).
  - Tes: total benar (campuran bulanan/tahunan, hanya aktif milik user); 5 terdekat urut benar; isolasi user.

- [x] 8. **Pengingat email harian + idempotensi**
  - Mailable, action/command pengingat, schedule pagi, penandaan `reminder_sent_for_date`.
  - Tes langsung action/command: kirim hanya kandidat yang tepat; tidak duplikat saat dijalankan dua kali; non-aktif/sudah terkirim tidak terkirim.

- [x] 9. **Verifikasi akhir**
  - Jalankan `cargo fmt`, `cargo clippy --all-targets`, `cargo test`; jika frontend berubah: `npm run types:check`, `npm run check` (dan build bila perlu). Laporkan hasil.

## Kasus tepi yang perlu diwaspadai

- **Isolasi/lintas-tenant**: semua query wajib `where user_id = auth.id`; akses record orang lain harus ditolak (policy) dan sebaiknya tidak membocorkan keberadaan (pertimbangkan 404). Tetap ada `user.authorize(...)`.
- **Otorisasi ganda**: jangan hanya filter query; tetap policy pada show/edit/update/destroy.
- **Perhitungan next billing date (berbasis tanggal)**:
  - Tanggal 29/30/31 (mis. mulai 31 Jan) saat tambah bulan: perlu aturan clamp konsisten (mis. akhir bulan target) dan dites.
  - 29 Feb (kabisat) -> tahun non-kabisat.
  - `started_at` di masa depan atau jauh di masa lalu (maju beberapa siklus sampai >= hari ini).
  - Gunakan `laravel::now()`; bandingkan berbasis tanggal.
- **Definisi "5 tagihan terdekat"**: perlu definisi deterministik (mis. langganan aktif, `next_billing_date` terdekat ke depan termasuk hari ini, tie-breaker `next_billing_date asc, id asc`).
- **Total bulanan**: tahunan/12 menghasilkan sisa bagi integer; tentukan pembulatan (floor/trunc integer) dan konsisten, tampilkan sebagai integer rupiah.
- **Idempotensi pengingat**: command bisa jalan dua kali; guard `reminder_sent_for_date == next_billing_date` (update kondisional/aman) agar satu tagihan satu kali.
- **Siklus setelah lewat**: setelah `next_billing_date` lewat, perlu strategi memajukan ke siklus berikutnya agar dashboard/pengingat tidak macet; harus idempotent.
- **Validasi nilai**: `reminder_days_before` tidak negatif (dan batas wajar); `amount` tidak negatif (dan batas `i64`); `name`/`category` wajib dan dibatasi panjang.
- **Status non-aktif**: tidak masuk total/terdekat dan tidak diperingatkan.
- **Zona waktu / "setiap pagi"**: jam pagi harus eksplisit di scheduler; tes pakai `app.travel_to(...)`/`freeze_time()`.
- **Kegagalan kirim email**: jangan tandai terkirim jika kirim gagal (agar bisa retry).
- **User dihapus**: FK cascade menghapus langganan.
- **Larangan destruktif**: tidak ada `migrate:fresh`/drop DB; hanya migrasi baru + `migrate`.

## Keputusan/pertanyaan yang perlu dikunci sebelum implementasi

1. Auth belum ada: apakah langkah 1 boleh menambah flow auth minimal (login/logout, dan mungkin register) dulu?
2. "5 tagihan terdekat": hanya langganan aktif, urut `next_billing_date` terdekat ke depan (termasuk hari ini) — ya/tidak?
3. "Kategori": bebas teks atau daftar tetap (enum)?
4. "Setiap pagi" jam berapa (timezone ikut app/server), dan pengingat dikirim H-`reminder_days_before` (default H-3) tepat satu kali per tanggal tagihan — ya/tidak?
5. Saat tanggal tagihan sudah lewat, `next_billing_date` otomatis dimajukan ke siklus berikutnya — ya/tidak? (mempengaruhi dashboard & idempotensi)
