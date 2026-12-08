# LanggananKu — Laravel for Rust Application

LanggananKu adalah aplikasi full-stack Laravel for Rust (Inertia + React + TypeScript + Tailwind, PostgreSQL) untuk mencatat langganan digital pengguna dan mengirim pengingat email sebelum tanggal tagihan.

## Domain & Workflow Rules (LanggananKu)

- **Bahasa**: Bahasa antarmuka (`resources/js/pages/`) dan pesan validasi menggunakan **Bahasa Indonesia**.
- **Harga**: Disimpan sebagai integer (`i64`) dalam rupiah, tanpa desimal.
- **Isolasi data & otorisasi**: Semua data langganan milik satu user. Setiap query HARUS dibatasi ke user yang login (`Authenticated<User>`), dan setiap aksi pada satu record HARUS dicek lewat `#[policy]` (disimpan di file model yang sama di `src/models/`).
- **Validasi input**: Gunakan struct bertipe `#[laravel::input]` (`Valid<T>`) dan `#[laravel::query]` (`Query<T>`) dengan atribut otorisasi eksplisit — bukan validasi manual di handler.
- **Logika bisnis & enum**: Logika bisnis yang dipakai ulang ditaruh di model (`src/models/`), action function (`src/actions/`), atau queued job (`src/jobs/`). Gunakan `enum` Rust untuk nilai tetap seperti siklus tagihan (di file modelnya atau di `src/support/` jika dipakai lintas domain).
- **Larangan destruktif**: Jangan pernah menjalankan `laravel migrate:fresh` (atau `cargo run -- migrate:fresh`), `dropdb`, maupun perintah/query database lain yang menghapus data.
- **Cara kerja**:
  - Baca file terkait sebelum mengubahnya dan kerjakan satu langkah kecil per permintaan.
  - Kalau ragu soal kebutuhan, tanyakan dulu, jangan menebak.
  - Setiap fitur baru WAJIB disertai test di `tests/` menggunakan `#[laravel::test]`.
  - Setelah mengubah kode, jalankan verifikasi (`cargo fmt`, `cargo clippy --all-targets`, `cargo test`; serta `npm run types:check` dan `npm run check` jika mengubah `resources/`), lalu laporkan hasilnya.

## Project Layout

- `src/app.rs` — Application configuration (`Application::configure()`), migrations, auth, routing, and middleware.
- `src/routes/` — Route definitions (`web.rs`, `api.rs`, `channels.rs`).
- `src/http/handlers/` — Request handlers organized by resource.
- `src/http/middleware/` — Application middleware (including `HandleInertiaRequests`).
- `src/models/` — Database models, enums, policies, and factories.
- `src/actions/` — Reusable domain action functions.
- `src/jobs/` — Queued background jobs.
- `src/config/` — Application configuration structs.
- `src/console/` — Console commands.
- `src/events/` & `src/listeners/` — Application events and listeners.
- `database/migrations/` — Rust schema migrations.
- `resources/js/pages/` — Inertia React page components.
- `tests/` — Feature and direct component tests (`#[laravel::test]`).

## Commands

- Run dev server (server, queue worker, Vite): `laravel dev`
- Run tests: `cargo test` (filter by name, e.g. `cargo test subscriptions`)
- Run app commands: `laravel <command>` (e.g. `laravel route:list`, `laravel list`, `laravel migrate`, `laravel migrate:status`, `laravel make:migration <name>`), or `cargo run -- <command>` if the `laravel` CLI is not installed
- Lint Rust: `cargo clippy --all-targets`
- Format Rust: `cargo fmt`
- Typecheck frontend: `npm run types:check`
- Lint/format frontend: `npm run check` / `npm run check:fix`
- Build frontend assets: `npm run build` (or `npm run build:ssr` for SSR)

## Conventions

- Check the installed framework docs first. Never guess Laravel for Rust APIs from Laravel PHP or other Rust frameworks—use the `writing-laravel-rust-apps` skill to locate and read the exact Markdown docs for the installed `laravel-rust` version.
- Check sibling files before adding new code and match the application's existing patterns. Be disciplined about creating new folders—organize cleanly by domain, keep a model's factory and policy in the same file as the model, and group small sets of events or listeners together rather than splitting every type into its own file.
- Keep handlers lean and resource-oriented, using standard CRUD actions (`index`, `show`, `create`, `store`, `edit`, `update`, `destroy`). When an operation doesn't fit those verbs, create a focused sub-resource handler module rather than adding custom verb functions to an existing resource.
- Never expose ownership or system-managed columns through fill structs/request input: `user_id` must be set through the authenticated user relationship, and `reminder_sent_for_date` (the reminder idempotency marker) must only be changed by the reminder command.
- Write expressive, direct, idiomatic Rust. Favor clear domain names, short cohesive functions, and shallow structure over layers of indirection (no speculative repositories or abstract wrappers). Use comments sparingly—only for a non-obvious *why*, never to narrate what the code does.
- Keep tests straightforward and focused on app behavior. Write HTTP feature tests (`app.get`, `app.post`, etc.) with subsystem fakes (`queue::fake`, `mail::fake`, etc.), and test jobs, listeners, and scheduled logic directly in their own test files. Verify changes with real tests rather than throwaway scripts, and do not test framework behavior itself.

## Skills

Load the relevant skill under `.agents/skills/` when working on these areas:

- `writing-laravel-rust-apps` — Locating version-matched framework docs, application structure, resource handlers, action functions, and Rust style.
- `database-and-models` — Models, typed queries, relationships, forward-only migrations, schema builder, and factories.
- `validation-and-input` — Typed request bodies (`Valid<T>`), query structs (`Query<T>`), authorization hooks, and custom rules.
- `auth-and-authorization` — Session/request authentication, auth pages, `#[policy]` structs, and permission checks.
- `queues-and-workflows` — Queued jobs, durable workflows, events, listeners, and scheduled tasks.
- `testing-laravel-rust-apps` — Writing feature tests, database/factory/seeder setup, faking subsystems, and testing jobs and scheduled code directly.
- `inertia-frontend` — Building Inertia v3 + React + TypeScript pages, forms, shared props, and Vite Plus assets.
- `upgrading-laravel-rust` — Upgrading `laravel-rust` to the latest release and applying applicable changes from the bundled `docs/upgrade.md`.
