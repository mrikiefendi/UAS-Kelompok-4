# LacakU

Aplikasi web laporan barang hilang dan temuan di UNU Yogyakarta.

## Menjalankan secara lokal di Windows

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

Buka `http://127.0.0.1:5000` di browser. Gunakan Python dari virtual environment `.venv` agar dependensi Flask, QR, dan dotenv tersedia.

## Login

- Anggota kampus masuk dengan email `@unu-jogja.ac.id` atau nomor HP. Kode konfirmasi demo ditampilkan di halaman login.
- Petugas memilih **Masuk sebagai petugas**, lalu menggunakan email dan kata sandi yang dikonfigurasi di `.env` dengan variabel `LACAKU_ADMIN_EMAIL` dan `LACAKU_ADMIN_PASSWORD`.
- `LACAKU_SECRET_KEY` juga perlu diisi di `.env` agar sesi Flask tetap konsisten saat server berjalan.

Jangan masukkan nilai rahasia ke source code atau commit ke Git.
