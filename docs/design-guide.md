# Panduan Desain LanggananKu (Pixel Pastel)

Panduan ini dipakai agent saat menambah/mengubah UI LanggananKu agar tampilan tetap konsisten.

## Arah visual

- **Tema**: pixel/retro ringan, ramah, dan bersih.
- **Warna**: pastel hangat (bukan neon). Kontras teks tetap jelas.
- **Bahasa UI**: Bahasa Indonesia.
- **Prinsip**: sederhana, mudah dibaca, terlihat seperti "kartu pixel" dengan garis tebal.

## Token warna (sumber: `resources/css/app.css`)

Gunakan token Tailwind/CSS berikut, jangan hardcode warna acak di komponen baru:

| Token | Nilai | Pakai untuk |
|---|---|---|
| `ink` | `#4A3F5C` | Teks utama, border, shadow |
| `ink-muted` | `#7A6F8A` | Teks sekunder |
| `paper` | `#FFF8F2` | Latar halaman |
| `surface` | `#FFFCFA` | Latar kartu/panel |
| `lavender` | `#D7C6F3` | Aksen utama/header |
| `sky` | `#CDE7F6` | Aksen info |
| `mint` | `#CFE8D8` | Status sukses/aktif |
| `peach` | `#FFDCCB` | Aksen hangat/highlight |
| `pink` | `#F6D6E3` | Aksen sekunder |
| `lemon` | `#FBE9A8` | Aksen perhatian |
| `danger` | `#F2B8B5` | Error/hapus |

Aturan kontras: teks normal pakai `text-ink`; teks sekunder `text-ink-muted`; jangan pakai teks pastel di atas latar pastel.

## Tipografi

- **Heading / logo / label tombol penting**: `font-pixel` (Press Start 2P). Gunakan ukuran kecil-sedang; hindari paragraf panjang.
- **Body / form / tabel / teks panjang**: `font-body` (Silkscreen). Tetap mudah dibaca.
- Hindari teks `text-xs` untuk konten penting; minimum `text-sm` untuk body.

## Bentuk & komponen

Gaya pixel dibuat dengan garis tebal + shadow keras (tanpa blur):

- **Border**: `border-2 border-ink` (atau `border-[3px]` untuk kartu utama).
- **Radius**: `rounded-none` atau `rounded-[2px]` (jangan rounded besar).
- **Shadow**: `shadow-pixel` / `shadow-pixel-sm` (offset keras, warna ink).
- **Kartu/panel**: class `.pixel-card`.
- **Tombol utama**: class `.pixel-btn`.
- **Tombol sekunder**: class `.pixel-btn-secondary`.
- **Tombol bahaya**: class `.pixel-btn-danger`.
- **Input/select**: class `.pixel-input`.
- **Label**: class `.pixel-label`.
- **Badge status**: class `.pixel-badge` + varian warna.

Contoh pola:

```tsx
<div className="pixel-card p-5">...</div>
<button className="pixel-btn">Simpan</button>
<input className="pixel-input" />
```

## Interaksi

- Hover: boleh geser warna sedikit (`hover:bg-*`), jangan animasi berlebihan.
- Active tombol: terasa "ditekan" (`translate` + shadow mengecil) — sudah di-handle class tombol.
- Focus: harus terlihat (`focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2`).
- Disabled: `opacity-60 cursor-not-allowed`.

## Layout halaman

- Gunakan `AppLayout` untuk halaman app (judul, flash toast, tombol keluar).
- Latar halaman: `bg-paper` dengan nuansa pastel/pattern halus (lihat `app.css`).
- Konten utama dibatasi lebar (`max-w-5xl`) dengan padding nyaman.
- Gunakan jarak konsisten: `gap-4/6`, `p-4/6`, `mb-6`.

## Pola per halaman

- **Login**: kartu tengah, form singkat, pesan error Bahasa Indonesia di bawah field.
- **Daftar langganan**: header + tombol "Tambah langganan"; tabel/kartu dengan status aktif/nonaktif; empty state ramah.
- **Form tambah/ubah**: grid field, tombol Simpan/Batal, validasi inline.
- **Detail**: kartu info dengan label jelas dan aksi Ubah/Hapus/Kembali.
- **Error**: tampilkan kode status dan pesan singkat dengan gaya pixel.

## Aksesibilitas & kebiasaan

- Jangan mengandalkan warna saja untuk status (tetap tulis "Aktif"/"Nonaktif").
- Pastikan label input selalu ada.
- Gunakan elemen semantik (`main`, `header`, `table`, `button`, `label`).
- Gunakan `<Link>` Inertia untuk navigasi internal dan `<Form>` Inertia untuk submit.
- Teks UI dan pesan validasi tetap Bahasa Indonesia.

## Saat menambah UI baru

1. Pakai token/kelas pixel yang sudah ada.
2. Cek tampilan di mobile dan desktop.
3. Jalankan `npm run types:check` dan `npm run check` (atau `npx vp check resources/js`).
4. Jangan ubah perilaku bisnis saat redesign; fokus pada presentasi.
