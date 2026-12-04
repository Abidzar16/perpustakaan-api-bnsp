# Validasi Spesifikasi, Review Prototipe, dan Uji Penerimaan Pengguna (UAT)

Unit J.62SAD00.010.1. Objek: [01-srs.md](01-srs.md) v2.0.

Isi:
1. Validasi spesifikasi
2. Review melalui prototipe (Swagger UI)
3. Skenario UAT
4. Skrip UAT (curl)
5. Rekap hasil dan pengesahan

Aturan pengisian: kolom "Hasil aktual" dan semua angka pengukuran diisi saat UAT dijalankan. Dokumen ini tidak memuat hasil rekaan.

---

## 1. Validasi spesifikasi

Validasi menjawab: "Apakah kita membangun produk yang tepat?" Tiap FR dicocokkan dengan kebutuhan pemangku kepentingan (lihat [stakeholder register](05-komunikasi-proyek.md)).

Pemangku kepentingan:
- **KP**: kepala perpustakaan (sponsor, klien).
- **PP**: petugas perpustakaan (pengguna ADMIN).
- **AG**: perwakilan anggota (pengguna MEMBER).

| FR | Kebutuhan pemangku kepentingan | Sumber | Hasil validasi | Catatan |
|---|---|---|---|---|
| FR-01 | AG: "Saya mau mendaftar sendiri tanpa antre ke petugas." | Wawancara AG | Valid | Role dibatasi MEMBER (temuan F-03) |
| FR-02 | Semua: akses dibatasi sesuai peran. | Rapat 1 | Valid | |
| FR-03 | AG: "Saya mau cari buku dengan mengetik sebagian judul." | Wawancara AG | Valid | Pencarian contains dan case-insensitive (F-01) |
| FR-04 | PP: "Saya mau menambah buku baru tanpa menyentuh database." | Wawancara PP | Valid | |
| FR-05 | PP: "Saya mau memperbaiki salah ketik judul dan stok." | Wawancara PP | Valid | |
| FR-06 | PP: "Buku rusak harus bisa dihapus, tetapi tidak boleh saat dipinjam." | Wawancara PP | Valid | Ditolak 409 saat dipinjam (F-02). Sejak v2.0 buku diarsipkan agar riwayat tetap ada (IT-05) |
| FR-07 | AG dan KP: pinjam mandiri, maksimal 3 buku, 7 hari, stok akurat. | Rapat 1 | Valid | BR-01..BR-04 |
| FR-08 | AG: "Saya mau mengembalikan sendiri." PP: stok harus kembali. | Wawancara AG, PP | Valid | Sejak v2.0 petugas juga dapat mencatat pengembalian di meja layanan (FR-08.7, IT-02) |
| FR-09 | AG: "Saya mau melihat daftar pinjaman dan tenggat saya." | Wawancara AG | Valid | |
| FR-10 | KP: "Saya mau tahu buku mana yang paling diminati untuk pengadaan." | Rapat 2, 28 Nov ([CR-01](05-komunikasi-proyek.md)) | Valid | Ditambah lewat permintaan perubahan |
| FR-11 | Semua: akses dibatasi sesuai peran. | Rapat 1 | Valid | Dipisah dari FR-02 di SRS v2.0 |
| FR-12 | PP: perlu melihat seluruh peminjaman aktif dan yang lewat jatuh tempo. | SRS v2.0 isu IT-03 | Valid (keputusan kandidat, 2026-12-04) | Ditambah saat menutup isu terbuka |
| BR-05 | KP: tidak ada denda pada tahap ini. | Rapat 1 | Valid | |
| BR-06 | Stok adil: satu anggota tidak memegang dua salinan judul yang sama. | SRS v2.0 isu IT-04 | Valid (keputusan kandidat, 2026-12-04) | Ditambah saat menutup isu terbuka |
| NFR-01..07 | KP: data aman, mudah dijalankan ulang. | Rapat 1 | Valid | NFR-06 dan NFR-07 dipisah di SRS v2.0 |

Hasil: semua kebutuhan valid. Tidak ada kebutuhan tanpa pemangku kepentingan dan tidak ada kebutuhan pemangku kepentingan tanpa FR (kecuali yang dinyatakan di luar lingkup di SRS 1.2).

Pengesahan validasi: kepala perpustakaan (tokoh fiktif, simulasi, tanpa tanda tangan), tanggal 2026-11-28.

---

## 2. Review melalui prototipe

### 2.1 Prototipe dan kriteria review (KUK 2.1)

Prototipe: **Swagger UI di `http://localhost:3000/docs`**. Alasan: sistem hanya API, jadi Swagger UI adalah satu-satunya antarmuka yang dapat dicoba pemangku kepentingan. Swagger UI dibuat dari `src/openapi.ts` dan memanggil API asli (bukan tiruan).

Kriteria review:

| No | Kriteria | Cara dinilai |
|---|---|---|
| P1 | Alur kerja sesuai kebutuhan | Pengguna dapat menyelesaikan tugas utamanya |
| P2 | Nama field dan endpoint mudah dipahami | Pengguna tidak bingung membaca contoh request |
| P3 | Pesan error jelas | Pengguna paham penyebab penolakan |
| P4 | Aturan bisnis terlihat benar | Batas 3 pinjaman dan stok 0 ditolak |
| P5 | Hak akses sesuai peran | MEMBER tidak dapat memakai fungsi ADMIN |

### 2.2 Pelaksanaan review (KUK 2.2)

| Atribut | Isi |
|---|---|
| Tanggal | 2026-11-28 (simulasi oleh pengembang, peran KP, PP, dan AG dimainkan sendiri) |
| Peserta | Kandidat, KP, PP, AG |
| Alur yang dicoba | (1) AG daftar, login, cari buku, pinjam, lihat pinjaman, kembalikan. (2) PP login, tambah buku, ubah, hapus, lihat laporan. (3) AG mencoba fungsi PP. |

### 2.3 Dokumentasi hasil review (KUK 2.3)

Sesi review adalah simulasi. Pengembang mencoba ketiga alur di Swagger UI sambil memainkan peran pemangku kepentingan. Umpan balik di bawah berasal dari simulasi itu.

| No | Kriteria | Umpan balik | Dari | Keputusan | Tindak lanjut |
|---|---|---|---|---|---|
| U-01 | P3 | Pesan error stok habis perlu menyebut judul buku. | AG (simulasi) | Ditunda | Pesan "Stok buku habis" sudah cukup jelas karena pengguna memilih buku sendiri. Dicatat untuk versi berikutnya. |
| U-02 | P2 | Contoh request di Swagger perlu diisi nilai nyata. | PP (simulasi) | Ditunda | Skema request di Swagger sudah menampilkan nama dan tipe field. Contoh nilai dicatat untuk versi berikutnya. |
| U-03 | P4 | Pemilik bertanya soal melihat buku populer. | KP | Sudah ditangani lewat [CR-01](05-komunikasi-proyek.md) | FR-10 sudah ada di SRS v1.1 |

Hasil review prototipe: Disetujui dengan catatan. Kriteria P1, P4, dan P5 terpenuhi. U-01 (P3) dan U-02 (P2) ditunda ke versi berikutnya.

---

## 3. Skenario UAT

Data seed: ADMIN `admin@perpus.test` / `admin123`. MEMBER `anggota@perpus.test` / `anggota123`.
Kolom "Hasil aktual" diisi dengan `Lulus` atau `Gagal` plus catatan.

| ID | Kebutuhan | Skenario | Pra-kondisi | Langkah | Data uji | Hasil yang diharapkan | Hasil aktual |
|---|---|---|---|---|---|---|---|
| UAT-00 | NFR-05 | Menjalankan dari nol | Docker dan Node.js 22 terpasang. Repo baru di-clone. | 1. `docker compose up -d`. 2. `npm install`. 3. `npm run setup`. 4. Jalankan server. 5. Buka `/docs`. | - | Tiga perintah selesai tanpa error. `/docs` tampil (200). | Lulus |
| UAT-01 | FR-01 | Daftar berhasil | Email belum terdaftar | `POST /auth/register` | name "Budi", email baru, password "rahasia1" | 201. Respons berisi `role: "MEMBER"` dan tanpa password. | Lulus |
| UAT-02 | FR-01 | Daftar email ganda | Email dari UAT-01 sudah ada | `POST /auth/register` dengan email yang sama | Email sama | 409 dengan pesan. | Lulus |
| UAT-03 | FR-01, NFR-04 | Input tidak valid dan role diabaikan | - | (a) Daftar tanpa email. (b) Daftar dengan `"role":"ADMIN"` lalu login dan buka `POST /books`. | (a) body tanpa email. (b) role ADMIN | (a) 400 menyebut field `email`. (b) Akun tetap MEMBER, `POST /books` bernilai 403. | Lulus |
| UAT-04 | FR-02 | Login berhasil | Akun seed ada | `POST /auth/login` | anggota@perpus.test / anggota123 | 200. Ada `token`. | Lulus |
| UAT-05 | FR-02 | Login gagal | - | `POST /auth/login` dengan password salah | anggota@perpus.test / salah | 401. | Lulus |
| UAT-06 | FR-03 | Daftar buku | Login MEMBER. Minimal 1 buku ada. | `GET /books` | - | 200. Array buku. | Lulus |
| UAT-07 | FR-03 | Cari judul case-insensitive dan contains | Buku "Bumi Manusia" ada | `GET /books?q=bUMI` | q = bUMI | 200. Hasil memuat "Bumi Manusia". Judul tanpa kata itu tidak muncul. | Lulus |
| UAT-08 | FR-03 | Akses tanpa token | - | `GET /books` tanpa header | - | 401. | Lulus |
| UAT-09 | FR-04 | Tambah buku oleh ADMIN | Login ADMIN | `POST /books` | title "Bumi Manusia", author "Pramoedya", isbn unik, stock 2 | 201. Buku muncul di `GET /books`. | Lulus |
| UAT-10 | FR-04, NFR-01 | MEMBER ditolak menambah buku | Login MEMBER | `POST /books` | data valid | 403. | Lulus |
| UAT-11 | FR-04, NFR-04 | Input buku tidak valid | Login ADMIN | `POST /books` dengan stock negatif | stock -1 | 400 menyebut field `stock`. | Lulus |
| UAT-12 | FR-05 | Ubah buku | Login ADMIN. Buku ada. | `PUT /books/:id` | stock 5 | 200. Stok berubah. | Lulus |
| UAT-13 | FR-05 | Ubah buku tidak ada | Login ADMIN | `PUT /books/999999` | data valid | 404. | Lulus |
| UAT-14 | FR-06 | Hapus buku tanpa pinjaman | Login ADMIN. Buku baru tanpa pinjaman. | `DELETE /books/:id` | - | 204. Buku hilang dari daftar. | Lulus |
| UAT-15 | FR-06 | Hapus buku yang sedang dipinjam | Ada pinjaman aktif untuk buku itu | `DELETE /books/:id` | - | 409. Buku tetap ada. | Lulus |
| UAT-16 | FR-07, BR-02, BR-03 | Pinjam berhasil | Login MEMBER. Buku stok 2. | `POST /loans` | bookId buku itu | 201. `dueAt` = `borrowedAt` + 7 hari. Stok buku menjadi 1. | Lulus |
| UAT-17 | FR-07, BR-03 | Pinjam saat stok 0 | Buku stok 0 | `POST /loans` | bookId stok 0 | 409. Tidak ada pinjaman baru. | Lulus |
| UAT-18 | FR-07, BR-01 | Pinjam ke-4 | MEMBER memiliki 3 pinjaman aktif | `POST /loans` buku keempat | bookId lain | 409. Stok buku keempat tidak berubah. | Lulus |
| UAT-19 | FR-07 | ADMIN meminjam | Login ADMIN | `POST /loans` | bookId valid | 403. | Lulus |
| UAT-20 | BR-04 | Dua anggota pinjam salinan terakhir bersamaan | Buku stok 1. Dua MEMBER login. | Kirim dua `POST /loans` bersamaan | bookId stok 1 | Tepat satu 201 dan satu 409. Stok akhir 0 (bukan -1). Jumlah pinjaman aktif untuk buku itu = 1. | Lulus |
| UAT-21 | FR-08, BR-03, BR-05 | Kembalikan buku | MEMBER punya pinjaman aktif | `POST /loans/:id/return` | id pinjaman | 200. `returnedAt` terisi. Stok naik 1. Respons tanpa field denda. | Lulus |
| UAT-22 | FR-08 | Kembalikan pinjaman orang lain | Pinjaman milik MEMBER A. Login MEMBER B. | `POST /loans/:id/return` | id milik A | 403. Pinjaman tetap aktif. | Lulus |
| UAT-23 | FR-08 | Kembalikan dua kali | Pinjaman sudah dikembalikan | `POST /loans/:id/return` lagi | id yang sama | 409. Stok tidak bertambah lagi. | Lulus |
| UAT-24 | FR-09 | Pinjaman saya | MEMBER punya pinjaman | `GET /loans/me` | - | 200. Hanya pinjaman milik pemanggil. | Lulus |
| UAT-25 | FR-10 | Laporan buku populer | Login ADMIN. Ada riwayat pinjaman. | `GET /reports/popular-books` | - | 200. Maksimal 10 elemen, urut `totalLoans` menurun. | Lulus |
| UAT-26 | FR-10, NFR-01 | MEMBER ditolak melihat laporan | Login MEMBER | `GET /reports/popular-books` | - | 403. | Lulus |
| UAT-27 | NFR-01 | Password di-hash dan JWT 1 jam | Akun UAT-01 ada | (a) Lihat kolom `password_hash` di tabel `users`. (b) Decode payload token, hitung `exp - iat`. | - | (a) Nilai berawalan `$2` (bcrypt), bukan teks asli. (b) 3600 detik. | Lulus |
| UAT-28 | NFR-02 | `app_user` hak minimum | DB berjalan | Login `psql` sebagai `app_user`, jalankan `DROP TABLE books;` dan `CREATE TABLE x(i int);` | - | Keduanya ditolak (permission denied). `SELECT` pada `books` berhasil. | Lulus |
| UAT-29 | NFR-03 | Pencarian memakai index | 10.000 buku dibuat (`scripts/seed-10k.ts`) | Jalankan `scripts/explain.sql` | pola `%kota kecil 1234%` | Rencana memakai `books_title_trgm_idx` (Bitmap Index Scan) dan lebih cepat daripada tanpa index. Hasil ukur 10.015 baris: 0,224 ms dengan index, 3,668 ms tanpa index (median 3 kali, lihat [06](06-akses-basis-data.md)). | Lulus. 10.023 baris setelah `VACUUM ANALYZE`: Bitmap Index Scan 0,079 ms, tanpa index 3,524 ms (median 3 kali). |
| UAT-30 | FR-03.4 | Cari judul yang tidak ada | Login MEMBER | `GET /books?q=...` | q acak yang tidak ada | 200. Array kosong `[]`. | Lulus (2026-12-04) |
| UAT-31 | FR-08.4 | Kembalikan peminjaman yang tidak ada | Login MEMBER | `POST /loans/999999/return` | id tidak ada | 404 dengan pesan. | Lulus (2026-12-04) |
| UAT-32 | FR-08.6, BR-05 | Kembali setelah jatuh tempo | Pinjaman aktif. `due_at` dimundurkan 3 hari lewat SQL owner (simulasi waktu). | `POST /loans/:id/return` | id pinjaman | 200. `returnedAt` terisi. Tanpa field denda. | Lulus (2026-12-04) |
| UAT-33 | FR-10.4 | Laporan tanpa buku yang belum pernah dipinjam | Login ADMIN. Buku baru tanpa pinjaman. | `GET /reports/popular-books` | id buku baru | 200. Buku baru tidak muncul. | Lulus (2026-12-04) |
| UAT-34 | FR-08.7 | Petugas mencatat pengembalian | Anggota punya pinjaman aktif. Login ADMIN. | `POST /loans/:id/return` dengan token ADMIN | id pinjaman anggota | 200. `returnedAt` terisi. Stok naik 1. | Lulus (2026-12-04) |
| UAT-35 | FR-12 | Petugas memantau pinjaman lewat jatuh tempo | Dua pinjaman aktif, satu `due_at` dimundurkan 1 hari. Login ADMIN. | `GET /loans?status=overdue`, lalu `GET /loans` | - | 200. Hanya pinjaman lewat jatuh tempo yang muncul, dengan nama anggota dan judul. `GET /loans` 200. | Lulus (2026-12-04) |
| UAT-36 | FR-12, FR-11 | Anggota ditolak memantau semua pinjaman | Login MEMBER | `GET /loans` | - | 403. | Lulus (2026-12-04) |
| UAT-37 | BR-06 | Pinjam judul yang sama dua kali | Login MEMBER. Buku stok 2. | `POST /loans` dua kali untuk buku yang sama | bookId sama | Pertama 201, kedua 409 "Buku ini masih Anda pinjam". Stok tetap 1. | Lulus (2026-12-04) |
| UAT-38 | FR-06.3 | Hapus buku yang punya riwayat pinjaman | Buku pernah dipinjam dan sudah dikembalikan. Login ADMIN. | `DELETE /books/:id`, lalu `GET /books` dan `GET /loans/me` | id buku | 204. Buku hilang dari katalog. Riwayat pinjaman tetap muncul dengan judulnya. | Lulus (2026-12-04) |

---

## 4. Skrip UAT (curl, bash)

Prasyarat: server berjalan di `http://localhost:3000`, `npm run setup` sudah selesai, Node.js tersedia untuk membaca JSON (dipakai fungsi `jget`).
Respons login berbentuk `{ "token": "..." }`. Respons buku dan pinjaman memuat field `id`. Error berbentuk `{ "message": "..." }`.

### 4.1 Persiapan

```bash
# Simpan sebagai uat-common.sh, lalu: source uat-common.sh
BASE=http://localhost:3000
J='Content-Type: application/json'

# Ambil field dari JSON di stdin. Contoh: ... | jget token
jget() { node -pe "JSON.parse(require('fs').readFileSync(0,'utf8'))$([ -n "$1" ] && echo ".$1")"; }

# Login, cetak token
login() { curl -s -X POST $BASE/auth/login -H "$J" -d "{\"email\":\"$1\",\"password\":\"$2\"}" | jget token; }

# Cetak hanya kode status. Pakai: code METHOD PATH TOKEN [BODY]
code() {
  curl -s -o /dev/null -w "%{http_code}\n" -X "$1" "$BASE$2" \
    -H "Authorization: Bearer $3" -H "$J" ${4:+-d "$4"}
}

ADMIN_TOKEN=$(login admin@perpus.test admin123)
TOKEN=$(login anggota@perpus.test anggota123)   # token MEMBER
```

### 4.2 Autentikasi (UAT-01 .. UAT-05)

```bash
EMAIL="budi$RANDOM@perpus.test"

# UAT-01: harapan 201, role MEMBER
curl -s -i -X POST $BASE/auth/register -H "$J" \
  -d "{\"name\":\"Budi\",\"email\":\"$EMAIL\",\"password\":\"rahasia1\"}"

# UAT-02: harapan 409
curl -s -o /dev/null -w "%{http_code}\n" -X POST $BASE/auth/register -H "$J" \
  -d "{\"name\":\"Budi\",\"email\":\"$EMAIL\",\"password\":\"rahasia1\"}"

# UAT-03a: harapan 400
curl -s -w "\n%{http_code}\n" -X POST $BASE/auth/register -H "$J" \
  -d '{"name":"Tanpa Email","password":"rahasia1"}'

# UAT-03b: daftar dengan role ADMIN, harapan akun tetap MEMBER, lalu POST /books = 403
E2="nakal$RANDOM@perpus.test"
curl -s -X POST $BASE/auth/register -H "$J" \
  -d "{\"name\":\"Nakal\",\"email\":\"$E2\",\"password\":\"rahasia1\",\"role\":\"ADMIN\"}"
T2=$(login $E2 rahasia1)
code POST /books $T2 '{"title":"X","author":"Y","isbn":"111-NAKAL","stock":1}'   # harapan 403

# UAT-04: harapan token muncul
login anggota@perpus.test anggota123

# UAT-05: harapan 401
curl -s -o /dev/null -w "%{http_code}\n" -X POST $BASE/auth/login -H "$J" \
  -d '{"email":"anggota@perpus.test","password":"salah"}'
```

### 4.3 Buku (UAT-06 .. UAT-15)

```bash
ISBN="978-$RANDOM$RANDOM"

# UAT-09: harapan 201 (simpan id buku)
BOOK=$(curl -s -X POST $BASE/books -H "$J" -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d "{\"title\":\"Bumi Manusia\",\"author\":\"Pramoedya\",\"isbn\":\"$ISBN\",\"stock\":2}" | jget id)
echo "BOOK=$BOOK"

# UAT-06: harapan 200
code GET /books $TOKEN

# UAT-07: harapan 200 dan hasil memuat "Bumi Manusia"
curl -s "$BASE/books?q=bUMI" -H "Authorization: Bearer $TOKEN"

# UAT-08: harapan 401
curl -s -o /dev/null -w "%{http_code}\n" $BASE/books

# UAT-10: harapan 403
code POST /books $TOKEN '{"title":"A","author":"B","isbn":"222-TEST","stock":1}'

# UAT-11: harapan 400
code POST /books $ADMIN_TOKEN '{"title":"A","author":"B","isbn":"333-TEST","stock":-1}'

# UAT-12: harapan 200
code PUT /books/$BOOK $ADMIN_TOKEN "{\"title\":\"Bumi Manusia\",\"author\":\"Pramoedya\",\"isbn\":\"$ISBN\",\"stock\":5}"

# UAT-13: harapan 404
code PUT /books/999999 $ADMIN_TOKEN '{"title":"A","author":"B","isbn":"444-TEST","stock":1}'

# UAT-14: buku baru tanpa pinjaman, harapan 204
TMP=$(curl -s -X POST $BASE/books -H "$J" -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d "{\"title\":\"Sementara\",\"author\":\"X\",\"isbn\":\"tmp-$RANDOM$RANDOM\",\"stock\":1}" | jget id)
code DELETE /books/$TMP $ADMIN_TOKEN

# UAT-15: pinjam $BOOK lebih dulu, lalu hapus, harapan 409
curl -s -X POST $BASE/loans -H "$J" -H "Authorization: Bearer $TOKEN" -d "{\"bookId\":$BOOK}"
code DELETE /books/$BOOK $ADMIN_TOKEN
```

### 4.4 Peminjaman (UAT-16 .. UAT-24)

```bash
mkbook() {  # mkbook STOCK -> cetak id buku baru
  curl -s -X POST $BASE/books -H "$J" -H "Authorization: Bearer $ADMIN_TOKEN" \
    -d "{\"title\":\"Uji $RANDOM\",\"author\":\"Penguji\",\"isbn\":\"uat-$RANDOM$RANDOM\",\"stock\":$1}" | jget id
}
newmember() {  # newmember -> cetak token anggota baru
  local e="m$RANDOM$RANDOM@perpus.test"
  curl -s -o /dev/null -X POST $BASE/auth/register -H "$J" \
    -d "{\"name\":\"Uji\",\"email\":\"$e\",\"password\":\"rahasia1\"}"
  login $e rahasia1
}
borrow() { curl -s -w "\n%{http_code}\n" -X POST $BASE/loans -H "$J" -H "Authorization: Bearer $1" -d "{\"bookId\":$2}"; }

M=$(newmember)

# UAT-16: stok 2, harapan 201, dueAt = borrowedAt + 7 hari, stok jadi 1
B1=$(mkbook 2)
borrow $M $B1
curl -s "$BASE/books?q=Uji" -H "Authorization: Bearer $M"        # cek stok B1 = 1

# UAT-17: stok 0, harapan 409
B0=$(mkbook 0)
borrow $M $B0

# UAT-18: pinjam 3 buku, buku ke-4 harapan 409 (M sudah punya 1 dari UAT-16)
B2=$(mkbook 1); B3=$(mkbook 1); B4=$(mkbook 1)
borrow $M $B2
borrow $M $B3
borrow $M $B4                                                    # harapan 409

# UAT-19: ADMIN meminjam, harapan 403
borrow $ADMIN_TOKEN $B1

# UAT-24: pinjaman milik M, harapan 200 dan 3 baris
curl -s $BASE/loans/me -H "Authorization: Bearer $M"
```

### 4.5 Pengembalian (UAT-21 .. UAT-23)

```bash
M=$(newmember); OTHER=$(newmember)
B=$(mkbook 1)
LOAN=$(curl -s -X POST $BASE/loans -H "$J" -H "Authorization: Bearer $M" -d "{\"bookId\":$B}" | jget id)

# UAT-22: pemilik lain, harapan 403
code POST /loans/$LOAN/return $OTHER

# UAT-21: pemilik, harapan 200, returnedAt terisi, tanpa field denda, stok kembali 1
curl -s -w "\n%{http_code}\n" -X POST $BASE/loans/$LOAN/return -H "Authorization: Bearer $M"
curl -s "$BASE/books?q=Uji" -H "Authorization: Bearer $M"

# UAT-23: kembalikan lagi, harapan 409
code POST /loans/$LOAN/return $M
```

### 4.6 Transaksi bersamaan (UAT-20)

```bash
A=$(newmember); B=$(newmember)
LAST=$(mkbook 1)    # stok tinggal 1

# Dua permintaan berjalan paralel
curl -s -o /tmp/ra -w "%{http_code}\n" -X POST $BASE/loans -H "$J" -H "Authorization: Bearer $A" -d "{\"bookId\":$LAST}" > /tmp/ca &
curl -s -o /tmp/rb -w "%{http_code}\n" -X POST $BASE/loans -H "$J" -H "Authorization: Bearer $B" -d "{\"bookId\":$LAST}" > /tmp/cb &
wait
cat /tmp/ca /tmp/cb        # harapan: satu 201 dan satu 409

# Stok akhir harus 0
curl -s "$BASE/books?q=Uji" -H "Authorization: Bearer $A"
```

Ulangi blok ini 10 kali untuk memperbesar peluang menangkap balapan. Hasil tiap ulangan harus tetap satu 201 dan satu 409.

### 4.7 Laporan (UAT-25, UAT-26)

```bash
# UAT-25: harapan 200, maksimal 10 elemen, urut totalLoans menurun
curl -s $BASE/reports/popular-books -H "Authorization: Bearer $ADMIN_TOKEN"

# UAT-26: harapan 403
code GET /reports/popular-books $TOKEN
```

### 4.8 Non-fungsional (UAT-27 .. UAT-29)

Jalankan dari folder proyek (Git Bash atau Linux/macOS). Nama database `perpustakaan`, service Compose `db`, port host 5433.

```bash
set -a; source .env; set +a   # memuat APP_USER_PASSWORD dan lainnya

# UAT-27a: hash bcrypt di DB (harapan nilai berawalan $2)
docker compose exec -T db psql -U postgres -d perpustakaan \
  -c "SELECT email, left(password_hash,4) AS awalan FROM users LIMIT 3;"

# UAT-27b: selisih exp - iat = 3600
node -e "const p=JSON.parse(Buffer.from('$TOKEN'.split('.')[1],'base64url'));console.log(p.exp-p.iat)"

# UAT-28: app_user ditolak DDL, SELECT berhasil
docker compose exec -T -e PGPASSWORD="$APP_USER_PASSWORD" db psql -h 127.0.0.1 -U app_user -d perpustakaan \
  -c "DROP TABLE books;" -c "CREATE TABLE x(i int);" -c "SELECT count(*) FROM books;"

# UAT-29: perbandingan EXPLAIN ANALYZE (pola selektif; ulangi 3 kali, ambil median)
npm run seed:10k
docker compose exec -T db psql -U postgres -d perpustakaan -v pola="'%kota kecil 1234%'" < scripts/explain.sql
```

Hasil yang sudah diukur untuk UAT-29 ada di [06-akses-basis-data.md](06-akses-basis-data.md), bagian "Index dan kinerja".

### 4.9 Perbaikan SRS v2.0 (UAT-30 .. UAT-38)

Memakai fungsi dari 4.1 dan 4.4 (`mkbook`, `newmember`, `borrow`). Jalankan dari folder proyek karena `dbq` memakai `docker compose`.

```bash
dbq() { docker compose exec -T db psql -U postgres -d perpustakaan -tAc "$1"; }   # SQL sebagai owner
M=$(newmember)
loan() { curl -s -X POST $BASE/loans -H "$J" -H "Authorization: Bearer $1" -d "{\"bookId\":$2}" | jget id; }
ret() { curl -s -w "\n%{http_code}\n" -X POST $BASE/loans/$1/return -H "Authorization: Bearer $2"; }

# UAT-30: cari judul yang tidak ada, harapan 200 dan []
curl -s -w "\n%{http_code}\n" "$BASE/books?q=tidak-ada-$RANDOM" -H "Authorization: Bearer $M"

# UAT-31: kembalikan pinjaman yang tidak ada, harapan 404
code POST /loans/999999/return $M

# UAT-32: pinjaman lewat jatuh tempo (due_at dimundurkan 3 hari), harapan 200, tanpa field denda
B=$(mkbook 1); L=$(loan $M $B)
dbq "UPDATE loans SET due_at = now() - interval '3 days' WHERE id = $L"
ret $L $M

# UAT-33: buku yang belum pernah dipinjam tidak ada di laporan, harapan 200 dan bookId tidak muncul
NEVER=$(mkbook 1)
curl -s $BASE/reports/popular-books -H "Authorization: Bearer $ADMIN_TOKEN" \
  | node -pe "const r=JSON.parse(require('fs').readFileSync(0,'utf8')); 'muncul: '+r.some(x=>x.bookId===$NEVER)"

# UAT-37: pinjam judul yang sama dua kali, harapan 201 lalu 409, stok tetap 1
B=$(mkbook 2)
borrow $M $B
borrow $M $B
curl -s $BASE/books/ -H "Authorization: Bearer $M" | node -pe "JSON.parse(require('fs').readFileSync(0,'utf8')).find(b=>b.id===$B).stock"
L37=$(curl -s $BASE/loans/me -H "Authorization: Bearer $M" | node -pe "JSON.parse(require('fs').readFileSync(0,'utf8')).find(l=>l.bookId===$B&&!l.returnedAt).id")

# UAT-34: petugas mencatat pengembalian pinjaman anggota, harapan 200, returnedAt terisi, stok kembali 2
ret $L37 $ADMIN_TOKEN
curl -s $BASE/books/ -H "Authorization: Bearer $M" | node -pe "JSON.parse(require('fs').readFileSync(0,'utf8')).find(b=>b.id===$B).stock"

# UAT-35: petugas melihat pinjaman lewat jatuh tempo, harapan 200, hanya pinjaman aktif dengan dueAt lampau
LATE=$(loan $M $(mkbook 1)); FRESH=$(loan $M $(mkbook 1))
dbq "UPDATE loans SET due_at = now() - interval '1 day' WHERE id = $LATE"
curl -s "$BASE/loans?status=overdue" -H "Authorization: Bearer $ADMIN_TOKEN" \
  | node -pe "const r=JSON.parse(require('fs').readFileSync(0,'utf8')); JSON.stringify({ada_LATE:r.some(l=>l.id===$LATE), ada_FRESH:r.some(l=>l.id===$FRESH), semua_aktif_dan_lewat:r.every(l=>!l.returnedAt&&new Date(l.dueAt)<new Date()), ada_nama_dan_judul:r.every(l=>l.user.name&&l.book.title)})"
code GET /loans $ADMIN_TOKEN

# UAT-36: anggota membuka daftar semua peminjaman, harapan 403
code GET /loans $M

# UAT-38: hapus buku yang punya riwayat, harapan 204; buku hilang dari katalog; riwayat tetap di /loans/me
B=$(mkbook 1); L=$(loan $M $B); ret $L $M > /dev/null
code DELETE /books/$B $ADMIN_TOKEN
curl -s $BASE/books -H "Authorization: Bearer $M" | node -pe "'di katalog: '+JSON.parse(require('fs').readFileSync(0,'utf8')).some(b=>b.id===$B)"
curl -s $BASE/loans/me -H "Authorization: Bearer $M" | node -pe "'riwayat: '+JSON.stringify(JSON.parse(require('fs').readFileSync(0,'utf8')).find(l=>l.id===$L).book)"
dbq "SELECT count(*) FROM loans WHERE book_id = $B"
```

---

## 5. Rekap hasil dan pengesahan

| Ringkasan | Nilai |
|---|---|
| Jumlah skenario | 39 (UAT-00..UAT-38) |
| Lulus | 39 |
| Gagal | 0 |
| Tanggal pelaksanaan | 2026-11-28 (UAT-00..UAT-29), 2026-12-04 (UAT-30..UAT-38) |

Uji otomatis pendukung: `npm test` (`tests/api.test.ts`). Hasil pada 2026-11-28: 16 tes, 5 suite, 16 lulus, 0 gagal. Hasil pada 2026-12-04, setelah perbaikan isu SRS v2.0: 25 tes, 6 suite, 25 lulus, 0 gagal. UAT-30..UAT-38 dijalankan sekali dengan skrip 4.9 terhadap database lokal pada 2026-12-04. Kolom "Hasil aktual" diisi dari satu kali menjalankan skrip curl bagian 4 oleh pengembang pada 2026-11-28, terhadap database yang baru di-setup. Ini simulasi UAT. Perwakilan pengguna dan penyetuju adalah tokoh fiktif, jadi tidak ada sesi UAT bersama pengguna sungguhan.

| Peran | Nama | Tanda tangan | Tanggal |
|---|---|---|---|
| Penguji (developer) | Kandidat | ______________ | 2026-11-28 |
| Perwakilan pengguna (petugas) | (fiktif) | simulasi, tanpa tanda tangan | - |
| Penyetuju (kepala perpustakaan) | (fiktif) | simulasi, tanpa tanda tangan | - |
