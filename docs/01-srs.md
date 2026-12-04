# Spesifikasi Kebutuhan Perangkat Lunak (SRS): API Perpustakaan

4 Desember 2026 · Abidzar Muhammad Ghifary K

Dokumen ini menetapkan apa yang harus dilakukan API Perpustakaan, tanpa menetapkan cara membangunnya. Rancangan teknis (struktur kode, transaksi basis data, pustaka) ada di dokumen Rancangan Arsitektur (02-arsitektur.md).

## Informasi dokumen

| Atribut | Nilai |
| --- | --- |
| Nama sistem | API Perpustakaan (REST API Peminjaman Buku Perpustakaan) |
| Versi dokumen | 2.0 |
| Penyusun | Abidzar Muhammad Ghifary K |
| Skema sertifikasi | Backend Developer, LSP TIK Indonesia |
| Unit kompetensi | J.62SAD00.008.1 Membuat Spesifikasi Kebutuhan Perangkat Lunak |
| Standar acuan | IEEE Std 830-1998 dan ISO/IEC/IEEE 29148:2018 |

### Riwayat versi

| Versi | Tanggal | Perubahan |
| --- | --- | --- |
| 2.0 | 4 Desember 2026 | Ditulis ulang sesuai masukan LSP TIK. Kebutuhan fungsional dipisahkan dari detail proses, modul, dan implementasi teknis. Ditambah spesifikasi use case dan lima diagram UML (use case, activity, sequence, class, component). Lima isu terbuka diselesaikan (bagian 8): ditambah FR-06.5, FR-07.8, FR-08.7, FR-12, BR-06, dan UC-11, dan FR-06.3 diubah dari menghapus riwayat peminjaman menjadi menyimpannya. |
| 1.1 | 28 November 2026 | Perbaikan hasil review kebutuhan (temuan F-01 sampai F-06) dan tambahan FR-10 dari CR-01. |
| 1.0 | 28 November 2026 | Versi awal. |

## 1. Pendahuluan

### 1.1 Tujuan

SRS ini menetapkan kebutuhan fungsional, kebutuhan non-fungsional, dan kebutuhan antarmuka API Perpustakaan. Dokumen menjadi acuan bersama untuk membangun, menguji (UAT), dan menerima sistem.

Pembaca dokumen ini adalah kepala perpustakaan (pemilik kebutuhan), petugas perpustakaan, developer, penguji, dan asesor.

### 1.2 Ruang lingkup produk

API Perpustakaan adalah layanan backend yang mendukung pengelolaan katalog buku dan peminjaman buku di satu perpustakaan. Sistem hanya menyediakan antarmuka pemrograman (API). Aplikasi web atau mobile untuk pengguna akhir dibangun pihak lain di luar proyek ini.

Manfaat yang dituju:

- Anggota dapat melihat ketersediaan buku dan meminjam tanpa mencatat manual.
- Petugas dapat menjaga katalog dan stok tetap akurat.
- Kepala perpustakaan mendapat data buku yang paling diminati sebagai bahan pengadaan.

Yang termasuk lingkup:

- Pendaftaran anggota dan masuk ke sistem.
- Pengelolaan katalog buku oleh petugas.
- Peminjaman dan pengembalian buku oleh anggota. Petugas juga dapat mencatat pengembalian.
- Riwayat peminjaman milik pengguna sendiri.
- Pemantauan seluruh peminjaman oleh petugas, termasuk yang lewat jatuh tempo.
- Laporan buku paling sering dipinjam untuk petugas.

Yang tidak termasuk lingkup:

- Denda keterlambatan (BR-05).
- Reservasi atau antrean buku, notifikasi, dan pembayaran.
- Antarmuka pengguna (web atau mobile).
- Pengelolaan akun oleh petugas (mengubah peran, menonaktifkan, atau menghapus pengguna).
- Ubah profil, ganti kata sandi, dan reset kata sandi.

### 1.3 Definisi, akronim, dan singkatan

| Istilah | Arti |
| --- | --- |
| Pengunjung | Orang yang belum masuk ke sistem. |
| Anggota | Pengguna berperan anggota perpustakaan. Nama peran di sistem: MEMBER. |
| Petugas | Pengguna berperan petugas perpustakaan. Nama peran di sistem: ADMIN. |
| Pengguna | Anggota atau petugas yang sudah memiliki akun. |
| Katalog | Daftar seluruh judul buku yang dimiliki perpustakaan. |
| Stok | Jumlah salinan suatu judul yang sedang tersedia untuk dipinjam. |
| Peminjaman aktif | Peminjaman yang belum dikembalikan. |
| Jatuh tempo | Tanggal buku seharusnya dikembalikan. |
| Tanda akses | Bukti masuk (token) yang diberikan sistem setelah login dan dilampirkan pada setiap permintaan berikutnya. |
| API | Application Programming Interface. |
| REST | Representational State Transfer, gaya API berbasis HTTP. |
| JWT | JSON Web Token, format tanda akses yang dipakai. |
| FR | Functional Requirement, kebutuhan fungsional. |
| NFR | Non-Functional Requirement, kebutuhan non-fungsional. |
| BR | Business Rule, aturan bisnis. |
| UC | Use Case. |
| UAT | User Acceptance Test, uji penerimaan pengguna. |
| UML | Unified Modeling Language. |

### 1.4 Referensi

- IEEE Std 830-1998, Recommended Practice for Software Requirements Specifications.
- ISO/IEC/IEEE 29148:2018, Systems and software engineering: Life cycle processes, Requirements engineering.
- OMG Unified Modeling Language (UML) versi 2.5.1, untuk notasi diagram di bagian 6.
- Skema Sertifikasi Backend Developer, LSP TIK Indonesia, unit J.62SAD00.008.1.
- Dokumen proyek: 02-arsitektur.md (rancangan arsitektur), 03-review-kebutuhan.md (review kebutuhan), 04-validasi-uat.md (skenario UAT), 05-komunikasi-proyek.md (notulen dan CR-01).

### 1.5 Template dan standar yang dipakai

Dokumen ini memakai kerangka IEEE 830: pendahuluan, deskripsi umum, dan kebutuhan spesifik. Dari ISO/IEC/IEEE 29148 dokumen mengambil ciri kebutuhan yang baik (lengkap, tidak ambigu, konsisten, dapat diuji, dapat dilacak), ID unik, prioritas, sumber kebutuhan, dan matriks keterlacakan.

Template disesuaikan dengan proyek kecil, satu developer, dan sistem yang hanya berupa API.

| Bagian standar | Keputusan | Alasan |
| --- | --- | --- |
| Pendahuluan dan deskripsi umum | Dipakai penuh | Wajib di kedua standar. |
| Kebutuhan fungsional | Dipakai, ditulis sebagai pernyataan "Sistem harus ..." per fitur, dengan ID, prioritas, dan sumber | Kebutuhan menyatakan apa yang dilakukan sistem, bukan cara membangunnya (ISO 29148). |
| Detail alur interaksi | Dipisah ke spesifikasi use case (3.3) | Alur langkah demi langkah tidak dicampur dengan pernyataan kebutuhan. |
| Kebutuhan non-fungsional | Dipakai, tiap NFR punya kriteria terukur | Syarat dapat diuji. |
| Antarmuka pengguna dan perangkat keras | Dinyatakan tidak ada | Sistem hanya API. |
| Antarmuka perangkat lunak dan komunikasi | Dipakai (bagian 5) | Endpoint, format data, dan kode status ditempatkan di sini, bukan di kebutuhan fungsional. |
| Model analisis | Dipakai (bagian 6): use case, activity, sequence, class, component | Diminta skema sertifikasi dan dianjurkan IEEE 830 sebagai pelengkap. |
| Matriks keterlacakan | Ditambah (bagian 7) | Anjuran ISO 29148, memudahkan verifikasi. |
| Rancangan teknis | Dibuang dari SRS, ada di 02-arsitektur.md | SRS tidak menetapkan implementasi. |

## 2. Deskripsi umum

### 2.1 Perspektif produk

API Perpustakaan adalah sistem baru dan berdiri sendiri, bukan pengganti atau bagian dari sistem lain. Aplikasi klien memanggil API melalui jaringan, dan API menyimpan seluruh data (akun, katalog, stok, peminjaman) di satu basis data. Hubungan sistem dengan pihak luar digambarkan di Use Case Diagram (6.1) dan Component Diagram (6.5).

### 2.2 Fungsi produk

| Kelompok | Fungsi | Kebutuhan |
| --- | --- | --- |
| Akun dan akses | Mendaftar sebagai anggota, masuk, pembatasan akses menurut peran | FR-01, FR-02, FR-11 |
| Katalog buku | Melihat dan mencari buku, menambah, mengubah, dan menghapus buku | FR-03 sampai FR-06 |
| Peminjaman | Meminjam buku, mengembalikan buku, melihat riwayat pinjaman sendiri, memantau seluruh peminjaman | FR-07 sampai FR-09, FR-12 |
| Laporan | Melihat 10 buku paling sering dipinjam | FR-10 |

### 2.3 Karakteristik pengguna

| Aktor | Deskripsi | Fungsi yang boleh dipakai |
| --- | --- | --- |
| Pengunjung | Calon anggota yang belum masuk. | Mendaftar (FR-01), masuk (FR-02). |
| Anggota | Anggota perpustakaan. Keahlian teknis rendah, memakai aplikasi klien buatan pihak lain. | Melihat dan mencari katalog (FR-03), meminjam (FR-07), mengembalikan (FR-08), melihat pinjaman sendiri (FR-09). |
| Petugas | Petugas perpustakaan yang mengelola katalog dan memantau peminjaman. | Melihat dan mencari katalog (FR-03), mengelola buku (FR-04 sampai FR-06), mencatat pengembalian buku anggota (FR-08), memantau seluruh peminjaman (FR-12), melihat pinjaman sendiri (FR-09), melihat laporan (FR-10). |

Petugas tidak meminjam buku melalui sistem. Akun petugas tidak dibuat melalui pendaftaran, tetapi disiapkan saat instalasi (A-03).

### 2.4 Batasan

- B-01: Sistem hanya berupa API dan tidak menyediakan antarmuka pengguna.
- B-02: Basis data memakai PostgreSQL 16.
- B-03: Teknologi yang ditetapkan: Node.js 22, TypeScript, Express, dan Prisma.
- B-04: Sistem dijalankan secara lokal dengan Docker Compose untuk basis data.
- B-05: Rahasia (kata sandi basis data, kunci tanda akses) disimpan di berkas konfigurasi lingkungan, tidak di kode sumber.
- B-06: Proyek dikerjakan satu developer dalam 3 hari (28 sampai 30 November 2026).

### 2.5 Asumsi dan ketergantungan

- A-01: Hanya ada satu perpustakaan tanpa cabang.
- A-02: Satu data buku mewakili satu judul dengan jumlah stok. Salinan fisik tidak dilacak satu per satu.
- A-03: Akun petugas pertama disiapkan saat instalasi (seed), tidak melalui API.
- A-04: Docker dan Node.js 22 tersedia di mesin tempat sistem dijalankan.
- A-05: Setiap pengguna memiliki alamat email yang berbeda.
- A-06: Aplikasi klien bertanggung jawab menyimpan tanda akses dan melampirkannya pada setiap permintaan.

## 3. Kebutuhan fungsional

Setiap kebutuhan ditulis sebagai pernyataan "Sistem harus ..." yang dapat diuji, tanpa menyebut endpoint, struktur kode, atau mekanisme basis data. Cara kebutuhan dipenuhi lewat API ada di bagian 5, alur interaksi ada di spesifikasi use case (3.3), dan rancangan teknis ada di 02-arsitektur.md.

Prioritas: **Wajib** (sistem tidak dapat dipakai tanpanya), **Penting** (bernilai tinggi, boleh menyusul), **Opsional**.

### 3.1 Kebutuhan per fitur

#### FR-01 Pendaftaran anggota

Prioritas: Wajib. Sumber: rapat kickoff dan temuan review F-03. Use case: UC-01.

| ID | Kebutuhan |
| --- | --- |
| FR-01.1 | Sistem harus memungkinkan pengunjung mendaftar dengan mengisi nama, alamat email, dan kata sandi. |
| FR-01.2 | Sistem harus menolak pendaftaran jika nama kosong, format email tidak valid, atau kata sandi kurang dari 6 karakter. |
| FR-01.3 | Sistem harus menolak pendaftaran dengan alamat email yang sudah dipakai akun lain. |
| FR-01.4 | Sistem harus memberikan peran Anggota pada setiap akun hasil pendaftaran, apa pun peran yang diminta pendaftar. |
| FR-01.5 | Sistem harus menampilkan data akun yang baru dibuat (nama, email, peran) tanpa menyertakan kata sandi. |

#### FR-02 Masuk ke sistem

Prioritas: Wajib. Sumber: rapat kickoff. Use case: UC-02.

| ID | Kebutuhan |
| --- | --- |
| FR-02.1 | Sistem harus memungkinkan pengguna terdaftar masuk dengan alamat email dan kata sandi. |
| FR-02.2 | Sistem harus memberikan tanda akses kepada pengguna yang berhasil masuk. |
| FR-02.3 | Sistem harus menolak masuk jika email tidak terdaftar atau kata sandi salah, dengan pesan yang sama untuk kedua keadaan. |
| FR-02.4 | Sistem harus mengakhiri masa berlaku tanda akses 1 jam setelah diterbitkan. |

#### FR-03 Melihat dan mencari katalog

Prioritas: Wajib. Sumber: rapat kickoff dan temuan review F-01. Use case: UC-03.

| ID | Kebutuhan |
| --- | --- |
| FR-03.1 | Sistem harus menampilkan seluruh buku di katalog kepada anggota dan petugas. |
| FR-03.2 | Sistem harus menampilkan judul, pengarang, ISBN, dan stok tersedia untuk setiap buku. |
| FR-03.3 | Sistem harus memungkinkan pencarian buku berdasarkan potongan judul, tanpa membedakan huruf besar dan kecil. Contoh: kata kunci "bumi" menemukan "Bumi Manusia". |
| FR-03.4 | Sistem harus mengembalikan daftar kosong, bukan pesan kesalahan, jika tidak ada buku yang cocok. |

#### FR-04 Menambah buku

Prioritas: Wajib. Sumber: rapat kickoff. Use case: UC-04.

| ID | Kebutuhan |
| --- | --- |
| FR-04.1 | Sistem harus memungkinkan petugas menambah buku dengan mengisi judul, pengarang, ISBN, dan jumlah stok. |
| FR-04.2 | Sistem harus menolak data buku jika judul, pengarang, atau ISBN kosong, atau jika stok bukan bilangan bulat nol atau lebih. |
| FR-04.3 | Sistem harus menolak buku dengan ISBN yang sudah dipakai buku lain. |

#### FR-05 Mengubah data buku

Prioritas: Wajib. Sumber: rapat kickoff. Use case: UC-05.

| ID | Kebutuhan |
| --- | --- |
| FR-05.1 | Sistem harus memungkinkan petugas mengubah judul, pengarang, ISBN, dan stok buku yang sudah ada. |
| FR-05.2 | Sistem harus menerapkan aturan validasi FR-04.2 dan FR-04.3 pada data perubahan. |
| FR-05.3 | Sistem harus memberi tahu petugas jika buku yang akan diubah tidak ditemukan. |

#### FR-06 Menghapus buku

Prioritas: Wajib. Sumber: temuan review F-02 dan keputusan isu IT-05. Use case: UC-06.

| ID | Kebutuhan |
| --- | --- |
| FR-06.1 | Sistem harus memungkinkan petugas menghapus buku dari katalog. |
| FR-06.2 | Sistem harus menolak penghapusan buku yang masih memiliki peminjaman aktif. |
| FR-06.3 | Sistem harus tetap menyimpan riwayat peminjaman buku yang dihapus, sehingga riwayat itu masih tampil di riwayat peminjaman anggota dan masih dihitung dalam laporan buku populer. |
| FR-06.4 | Sistem harus memberi tahu petugas jika buku yang akan dihapus tidak ditemukan. |
| FR-06.5 | Sistem harus memperlakukan buku yang dihapus sebagai buku yang tidak ada: buku tidak tampil di katalog dan tidak dapat diubah, dihapus lagi, atau dipinjam. |

#### FR-07 Meminjam buku

Prioritas: Wajib. Sumber: rapat kickoff. Use case: UC-07. Aturan: BR-01 sampai BR-04, BR-06.

| ID | Kebutuhan |
| --- | --- |
| FR-07.1 | Sistem harus memungkinkan anggota meminjam satu buku per permintaan. |
| FR-07.2 | Sistem harus menolak peminjaman jika buku tidak ditemukan. |
| FR-07.3 | Sistem harus menolak peminjaman jika stok buku habis (BR-03). |
| FR-07.4 | Sistem harus menolak peminjaman jika anggota sudah memiliki 3 peminjaman aktif (BR-01). |
| FR-07.5 | Sistem harus mencatat waktu pinjam dan tanggal jatuh tempo, yaitu 7 hari setelah waktu pinjam (BR-02). |
| FR-07.6 | Sistem harus mengurangi stok tersedia buku sebanyak 1 untuk setiap peminjaman yang berhasil (BR-03). |
| FR-07.7 | Sistem harus menolak permintaan peminjaman dari petugas. |
| FR-07.8 | Sistem harus menolak peminjaman jika anggota masih memiliki peminjaman aktif untuk buku yang sama (BR-06). |

#### FR-08 Mengembalikan buku

Prioritas: Wajib. Sumber: rapat kickoff dan keputusan isu IT-02. Use case: UC-08. Aturan: BR-03, BR-05.

| ID | Kebutuhan |
| --- | --- |
| FR-08.1 | Sistem harus memungkinkan anggota mengembalikan buku dari peminjaman aktif miliknya. |
| FR-08.2 | Sistem harus menolak pengembalian oleh anggota atas peminjaman milik anggota lain. |
| FR-08.3 | Sistem harus menolak pengembalian atas peminjaman yang sudah dikembalikan. |
| FR-08.4 | Sistem harus menolak pengembalian jika peminjaman tidak ditemukan. |
| FR-08.5 | Sistem harus mencatat waktu pengembalian dan menambah stok tersedia buku sebanyak 1 (BR-03). |
| FR-08.6 | Sistem harus menerima pengembalian yang melewati jatuh tempo tanpa menghitung denda (BR-05). |
| FR-08.7 | Sistem harus memungkinkan petugas mencatat pengembalian atas peminjaman aktif milik anggota mana pun, misalnya saat buku diserahkan di meja layanan. FR-08.3 sampai FR-08.6 tetap berlaku. |

#### FR-09 Melihat riwayat peminjaman sendiri

Prioritas: Wajib. Sumber: rapat kickoff. Use case: UC-09.

| ID | Kebutuhan |
| --- | --- |
| FR-09.1 | Sistem harus menampilkan kepada pengguna semua peminjaman miliknya, baik yang aktif maupun yang sudah dikembalikan. |
| FR-09.2 | Sistem harus menampilkan judul buku, waktu pinjam, tanggal jatuh tempo, dan waktu kembali untuk setiap peminjaman. |
| FR-09.3 | Sistem harus mengurutkan riwayat dari peminjaman terbaru. |
| FR-09.4 | Sistem tidak boleh menampilkan peminjaman milik pengguna lain. |

#### FR-10 Melihat laporan buku populer

Prioritas: Penting. Sumber: permintaan perubahan CR-01 dari kepala perpustakaan. Use case: UC-10.

| ID | Kebutuhan |
| --- | --- |
| FR-10.1 | Sistem harus menampilkan kepada petugas 10 buku yang paling sering dipinjam sejak sistem digunakan. |
| FR-10.2 | Sistem harus menampilkan judul dan jumlah total peminjaman untuk setiap buku dalam laporan. |
| FR-10.3 | Sistem harus mengurutkan laporan dari jumlah peminjaman terbanyak, dengan urutan tetap untuk buku yang jumlahnya sama. |
| FR-10.4 | Sistem harus menyertakan hanya buku yang pernah dipinjam minimal satu kali. |

#### FR-11 Pembatasan akses

Prioritas: Wajib. Sumber: rapat kickoff dan NFR-01. Berlaku untuk UC-03 sampai UC-11.

| ID | Kebutuhan |
| --- | --- |
| FR-11.1 | Sistem harus menolak setiap permintaan selain pendaftaran dan masuk jika tidak disertai tanda akses yang sah dan masih berlaku. |
| FR-11.2 | Sistem harus menolak permintaan pengguna yang perannya tidak berhak atas fungsi tersebut, sesuai tabel hak akses di 2.3. |
| FR-11.3 | Sistem harus menyertakan pesan yang menjelaskan alasan setiap penolakan. |

#### FR-12 Memantau peminjaman

Prioritas: Penting. Sumber: keputusan isu IT-03. Use case: UC-11.

| ID | Kebutuhan |
| --- | --- |
| FR-12.1 | Sistem harus menampilkan kepada petugas peminjaman milik semua anggota. |
| FR-12.2 | Sistem harus memungkinkan petugas memilih salah satu tampilan: peminjaman aktif, peminjaman yang sudah lewat jatuh tempo dan belum dikembalikan, peminjaman yang sudah selesai, atau semuanya. |
| FR-12.3 | Sistem harus menampilkan nama dan email anggota, judul buku, waktu pinjam, tanggal jatuh tempo, dan waktu kembali untuk setiap peminjaman. |
| FR-12.4 | Sistem harus mengurutkan peminjaman yang lewat jatuh tempo dari jatuh tempo paling lama, dan tampilan lain dari peminjaman terbaru. |
| FR-12.5 | Sistem harus menolak pilihan tampilan selain empat pilihan di FR-12.2. |

### 3.2 Aturan bisnis

| ID | Aturan | Berlaku pada |
| --- | --- | --- |
| BR-01 | Seorang anggota boleh memiliki paling banyak 3 peminjaman aktif pada saat yang sama. | FR-07 |
| BR-02 | Lama peminjaman 7 hari, dihitung dari waktu pinjam. | FR-07 |
| BR-03 | Stok tersedia berkurang 1 saat buku dipinjam dan bertambah 1 saat buku dikembalikan. Stok tidak pernah bernilai negatif. Buku dengan stok 0 tidak dapat dipinjam. | FR-04, FR-05, FR-07, FR-08 |
| BR-04 | Peminjaman bersifat utuh: pemeriksaan, pencatatan peminjaman, dan pengurangan stok berhasil seluruhnya atau tidak terjadi sama sekali. Jika beberapa permintaan datang bersamaan untuk salinan terakhir, hanya satu yang berhasil. Permintaan bersamaan dari anggota yang sama tidak boleh melampaui BR-01 dan BR-06. | FR-07 |
| BR-05 | Perpustakaan tidak mengenakan denda keterlambatan. | FR-08 |
| BR-06 | Seorang anggota tidak boleh memiliki lebih dari satu peminjaman aktif untuk buku yang sama. Aturan ini juga berlaku saat beberapa permintaan datang bersamaan. | FR-07 |

### 3.3 Spesifikasi use case

Spesifikasi berikut menjelaskan alur interaksi antara aktor dan sistem untuk setiap use case pada Use Case Diagram (6.1). Alur ditulis dari sudut pandang pengguna. Kondisi "tanda akses tidak sah" dan "peran tidak berhak" (FR-11) berlaku untuk UC-03 sampai UC-11 dan tidak diulang di setiap alur.

#### UC-01 Mendaftar sebagai anggota

- **Aktor:** Pengunjung.
- **Prasyarat:** Pengunjung belum memiliki akun.
- **Alur utama:**
  1. Pengunjung mengirim nama, email, dan kata sandi.
  2. Sistem memeriksa kelengkapan dan format data.
  3. Sistem memeriksa bahwa email belum terdaftar.
  4. Sistem membuat akun berperan Anggota.
  5. Sistem menampilkan data akun tanpa kata sandi.
- **Alur alternatif:** 2a. Data tidak valid: sistem menolak dan menyebut data yang salah. 3a. Email sudah terdaftar: sistem menolak.
- **Pascakondisi:** Akun anggota baru tersimpan dan dapat dipakai untuk masuk.
- **Kebutuhan:** FR-01.

#### UC-02 Masuk ke sistem

- **Aktor:** Pengunjung (anggota atau petugas yang sudah punya akun).
- **Prasyarat:** Akun sudah terdaftar.
- **Alur utama:**
  1. Pengguna mengirim email dan kata sandi.
  2. Sistem mencocokkan email dan kata sandi.
  3. Sistem menerbitkan tanda akses yang berlaku 1 jam.
- **Alur alternatif:** 2a. Email atau kata sandi salah: sistem menolak dengan pesan yang sama untuk keduanya.
- **Pascakondisi:** Pengguna memegang tanda akses untuk permintaan berikutnya.
- **Kebutuhan:** FR-02.

#### UC-03 Melihat dan mencari katalog

- **Aktor:** Anggota, Petugas.
- **Prasyarat:** Pengguna sudah masuk.
- **Alur utama:**
  1. Pengguna meminta daftar buku, dengan atau tanpa kata kunci judul.
  2. Sistem menampilkan buku yang judulnya memuat kata kunci, atau seluruh buku jika tanpa kata kunci.
- **Alur alternatif:** 2a. Tidak ada buku yang cocok: sistem menampilkan daftar kosong.
- **Pascakondisi:** Tidak ada data yang berubah.
- **Kebutuhan:** FR-03.

#### UC-04 Menambah buku

- **Aktor:** Petugas.
- **Prasyarat:** Petugas sudah masuk.
- **Alur utama:**
  1. Petugas mengirim judul, pengarang, ISBN, dan stok.
  2. Sistem memeriksa kelengkapan data dan nilai stok.
  3. Sistem memeriksa bahwa ISBN belum dipakai.
  4. Sistem menyimpan buku dan menampilkan datanya.
- **Alur alternatif:** 2a. Data tidak valid: sistem menolak. 3a. ISBN sudah dipakai: sistem menolak.
- **Pascakondisi:** Buku baru muncul di katalog.
- **Kebutuhan:** FR-04.

#### UC-05 Mengubah data buku

- **Aktor:** Petugas.
- **Prasyarat:** Petugas sudah masuk.
- **Alur utama:**
  1. Petugas memilih buku dan mengirim data barunya.
  2. Sistem memeriksa bahwa buku ada.
  3. Sistem memeriksa data baru seperti pada UC-04.
  4. Sistem menyimpan perubahan dan menampilkan data terbaru.
- **Alur alternatif:** 2a. Buku tidak ditemukan: sistem menolak. 3a. Data tidak valid atau ISBN bentrok dengan buku lain: sistem menolak.
- **Pascakondisi:** Data buku di katalog berubah.
- **Kebutuhan:** FR-05.

#### UC-06 Menghapus buku

- **Aktor:** Petugas.
- **Prasyarat:** Petugas sudah masuk.
- **Alur utama:**
  1. Petugas memilih buku yang akan dihapus.
  2. Sistem memeriksa bahwa buku ada.
  3. Sistem memeriksa bahwa buku tidak sedang dipinjam.
  4. Sistem menandai buku sebagai dihapus. Riwayat peminjaman buku itu tetap tersimpan.
  5. Sistem mengonfirmasi penghapusan.
- **Alur alternatif:** 2a. Buku tidak ditemukan: sistem menolak. 3a. Buku masih dipinjam: sistem menolak dan buku tetap ada.
- **Pascakondisi:** Buku tidak lagi tampil di katalog dan tidak dapat dipinjam. Riwayat peminjamannya tetap ada dan tetap dihitung dalam laporan.
- **Kebutuhan:** FR-06.

#### UC-07 Meminjam buku

- **Aktor:** Anggota.
- **Prasyarat:** Anggota sudah masuk dan sudah memilih buku dari katalog.
- **Alur utama:**
  1. Anggota meminta peminjaman satu buku.
  2. Sistem memeriksa bahwa buku ada.
  3. Sistem memeriksa bahwa anggota memiliki kurang dari 3 peminjaman aktif dan tidak sedang meminjam buku yang sama.
  4. Sistem memeriksa bahwa stok buku lebih dari 0.
  5. Sistem mencatat peminjaman dengan jatuh tempo 7 hari dan mengurangi stok 1.
  6. Sistem menampilkan data peminjaman.
- **Alur alternatif:** 2a. Buku tidak ditemukan: sistem menolak. 3a. Sudah 3 peminjaman aktif: sistem menolak. 3b. Buku yang sama masih dipinjam anggota itu: sistem menolak. 4a. Stok habis: sistem menolak. Pada setiap penolakan tidak ada peminjaman tercatat dan stok tidak berubah (BR-04).
- **Pascakondisi:** Peminjaman aktif baru tercatat dan stok berkurang 1.
- **Kebutuhan:** FR-07, BR-01 sampai BR-04, BR-06.

#### UC-08 Mengembalikan buku

- **Aktor:** Anggota, Petugas.
- **Prasyarat:** Pengguna sudah masuk. Ada peminjaman aktif yang akan dikembalikan.
- **Alur utama:**
  1. Pengguna memilih peminjaman yang akan dikembalikan.
  2. Sistem memeriksa bahwa peminjaman ada.
  3. Jika pengguna adalah anggota, sistem memeriksa bahwa peminjaman itu miliknya. Petugas boleh mencatat pengembalian peminjaman anggota mana pun.
  4. Sistem memeriksa bahwa peminjaman belum dikembalikan.
  5. Sistem mencatat waktu kembali dan menambah stok buku 1.
  6. Sistem menampilkan data peminjaman yang sudah selesai.
- **Alur alternatif:** 2a. Peminjaman tidak ditemukan: sistem menolak. 3a. Anggota mengembalikan peminjaman milik anggota lain: sistem menolak. 4a. Sudah dikembalikan: sistem menolak dan stok tidak bertambah lagi.
- **Pascakondisi:** Peminjaman selesai, stok bertambah 1, tanpa denda.
- **Kebutuhan:** FR-08, BR-03, BR-05.

#### UC-09 Melihat riwayat peminjaman sendiri

- **Aktor:** Anggota, Petugas.
- **Prasyarat:** Pengguna sudah masuk.
- **Alur utama:**
  1. Pengguna meminta riwayat peminjamannya.
  2. Sistem menampilkan semua peminjaman milik pengguna, terbaru lebih dulu.
- **Alur alternatif:** 2a. Belum pernah meminjam: sistem menampilkan daftar kosong.
- **Pascakondisi:** Tidak ada data yang berubah.
- **Kebutuhan:** FR-09.

#### UC-10 Melihat laporan buku populer

- **Aktor:** Petugas.
- **Prasyarat:** Petugas sudah masuk.
- **Alur utama:**
  1. Petugas meminta laporan buku populer.
  2. Sistem menghitung jumlah peminjaman setiap buku sejak sistem digunakan.
  3. Sistem menampilkan paling banyak 10 buku, terbanyak lebih dulu.
- **Alur alternatif:** 2a. Belum ada peminjaman sama sekali: sistem menampilkan laporan kosong.
- **Pascakondisi:** Tidak ada data yang berubah.
- **Kebutuhan:** FR-10.

#### UC-11 Memantau peminjaman

- **Aktor:** Petugas.
- **Prasyarat:** Petugas sudah masuk.
- **Alur utama:**
  1. Petugas meminta daftar peminjaman, dengan atau tanpa pilihan tampilan (aktif, lewat jatuh tempo, selesai).
  2. Sistem memeriksa pilihan tampilan.
  3. Sistem menampilkan peminjaman yang sesuai beserta nama dan email anggota serta judul buku.
- **Alur alternatif:** 2a. Pilihan tampilan tidak dikenal: sistem menolak. 3a. Tidak ada peminjaman yang sesuai: sistem menampilkan daftar kosong.
- **Pascakondisi:** Tidak ada data yang berubah.
- **Kebutuhan:** FR-12.

## 4. Kebutuhan non-fungsional

Setiap kebutuhan non-fungsional memiliki kriteria penerimaan terukur dan cara uji yang tercatat di 04-validasi-uat.md.

| ID | Kategori | Kebutuhan | Kriteria penerimaan | Cara uji |
| --- | --- | --- | --- | --- |
| NFR-01 | Keamanan akses | Sistem harus melindungi kata sandi dan membatasi akses menurut peran. | (a) Kata sandi tidak tersimpan dalam bentuk aslinya, melainkan sebagai hash satu arah. (b) Tanda akses kedaluwarsa tepat 3.600 detik setelah diterbitkan. (c) 100% percobaan anggota memakai fungsi petugas ditolak. | UAT-10, UAT-26, UAT-27 |
| NFR-02 | Keamanan data | Sistem harus mengakses basis data dengan hak minimum dan tidak membuka rahasia. | (a) Akun basis data yang dipakai aplikasi tidak dapat membuat atau menghapus tabel. (b) Berkas rahasia tidak ikut tersimpan di repositori kode. (c) Basis data hanya dapat dihubungi dari mesin yang sama. | UAT-28 |
| NFR-03 | Kinerja | Pencarian judul harus tetap cepat pada katalog besar. | Pada katalog 10.000 buku, pencarian dengan kata kunci minimal 3 karakter memakai index dan lebih cepat daripada tanpa index. Hasil ukur (median 3 kali): 10.015 buku 0,224 ms dengan index dan 3,668 ms tanpa index; 200.015 buku 1,956 ms dengan index dan 78,048 ms tanpa index. | UAT-29 |
| NFR-04 | Kebergunaan antarmuka | Sistem harus menolak masukan tidak valid dengan pesan yang jelas. | Body kosong, tipe data salah, stok negatif, dan format email salah ditolak dengan pesan yang menyebut data yang bermasalah. Semua pesan kesalahan memakai satu format yang sama (5.2). | UAT-03, UAT-11 |
| NFR-05 | Portabilitas | Sistem harus dapat dipasang dari nol dengan langkah singkat. | Pada mesin bersih dengan Docker dan Node.js 22, tiga perintah instalasi selesai tanpa error dan dokumentasi API dapat dibuka. | UAT-00 |
| NFR-06 | Integritas data | Sistem harus menjaga data stok dan peminjaman tetap benar saat ada permintaan bersamaan. | Dua anggota meminjam salinan terakhir secara bersamaan menghasilkan tepat satu peminjaman berhasil, satu ditolak, dan stok akhir 0. | UAT-20 |
| NFR-07 | Dokumentasi | Sistem harus menyediakan dokumentasi API yang dapat dicoba langsung. | Halaman dokumentasi interaktif (OpenAPI) dapat dibuka tanpa login dan memuat semua fungsi di 5.1. | UAT-00 |

NFR-06 dan NFR-07 adalah kebutuhan yang sudah dipenuhi sistem tetapi belum ditulis terpisah di versi 1.1. NFR-06 sebelumnya hanya tercatat sebagai aturan BR-04.

## 5. Kebutuhan antarmuka eksternal

Bagian ini menetapkan bagaimana kebutuhan fungsional di bagian 3 diakses dari luar sistem.

### 5.1 Antarmuka perangkat lunak (API)

| Aspek | Ketentuan |
| --- | --- |
| Gaya | REST melalui HTTP/1.1, alamat dasar http://localhost:3000 |
| Format data | JSON untuk permintaan dan respons |
| Autentikasi | Tanda akses JWT di header `Authorization: Bearer <token>`, wajib untuk semua fungsi kecuali pendaftaran, masuk, dan dokumentasi |
| Dokumentasi | OpenAPI, dibuka melalui Swagger UI di /docs |

| Kebutuhan | Method | Path | Akses | Kode sukses |
| --- | --- | --- | --- | --- |
| FR-01 | POST | /auth/register | Publik | 201 |
| FR-02 | POST | /auth/login | Publik | 200 |
| FR-03 | GET | /books?q={kata kunci} | Anggota, Petugas | 200 |
| FR-04 | POST | /books | Petugas | 201 |
| FR-05 | PUT | /books/{id} | Petugas | 200 |
| FR-06 | DELETE | /books/{id} | Petugas | 204 |
| FR-07 | POST | /loans | Anggota | 201 |
| FR-08 | POST | /loans/{id}/return | Anggota pemilik, Petugas | 200 |
| FR-09 | GET | /loans/me | Anggota, Petugas | 200 |
| FR-10 | GET | /reports/popular-books | Petugas | 200 |
| FR-12 | GET | /loans?status={active\|overdue\|returned} | Petugas | 200 |

### 5.2 Format pesan kesalahan

Semua penolakan memakai bentuk JSON yang sama dengan satu field pesan, misalnya `{ "message": "Stok buku habis" }`.

| Kode | Arti | Contoh keadaan |
| --- | --- | --- |
| 400 | Masukan tidak valid | Stok negatif, email salah format, pilihan tampilan peminjaman tidak dikenal (FR-01.2, FR-04.2, FR-12.5) |
| 401 | Belum masuk atau tanda akses tidak berlaku | Tanpa tanda akses, tanda akses kedaluwarsa (FR-02.3, FR-11.1) |
| 403 | Peran tidak berhak atau bukan pemilik data | Anggota menambah buku, mengembalikan pinjaman orang lain (FR-08.2, FR-11.2) |
| 404 | Data tidak ditemukan | Buku atau peminjaman tidak ada, termasuk buku yang sudah dihapus (FR-05.3, FR-06.4, FR-06.5, FR-07.2, FR-08.4) |
| 409 | Bertentangan dengan aturan bisnis atau data ganda | Email atau ISBN ganda, stok habis, pinjaman ke-4, buku yang sama masih dipinjam, buku masih dipinjam, sudah dikembalikan |
| 500 | Kesalahan server | Pesan umum tanpa detail internal |

### 5.3 Antarmuka basis data

Sistem menyimpan data di PostgreSQL 16. Aplikasi terhubung dengan akun basis data berhak minimum, sedangkan migrasi skema memakai akun pemilik (NFR-02). Data yang disimpan mengikuti Class Diagram (6.4): pengguna, buku, dan peminjaman. Buku yang dihapus tetap tersimpan dengan waktu penghapusannya, agar riwayat peminjaman tidak hilang (FR-06.3).

### 5.4 Antarmuka pengguna dan perangkat keras

Tidak ada. Sistem tidak menyediakan antarmuka pengguna dan tidak berinteraksi langsung dengan perangkat keras. Swagger UI dipakai hanya untuk demo dan pengujian.

### 5.5 Antarmuka komunikasi

Klien berkomunikasi dengan API melalui HTTP di port 3000. API berkomunikasi dengan basis data melalui TCP di 127.0.0.1:5433, yang hanya terbuka untuk mesin lokal.

## 6. Model kebutuhan (diagram UML)

Lima diagram berikut melengkapi kebutuhan di bagian 3 sampai 5 dengan notasi UML 2.5. Diagram dibuat dengan PlantUML; berkas sumbernya (.puml) disimpan bersama dokumen agar dapat diubah dan digambar ulang. Di bawah setiap diagram tercantum isi dan notasi UML yang dipakai.

### 6.1 Use Case Diagram

![Gambar 6.1 Use Case Diagram API Perpustakaan](diagram/use-case.png)

*Gambar 6.1 Use Case Diagram API Perpustakaan.*

- **Isi:** batas sistem "API Perpustakaan"; aktor Pengunjung, Anggota, Petugas; use case UC-01 sampai UC-11.
- **Hubungan:** Pengunjung ke UC-01 dan UC-02. Anggota ke UC-03, UC-07, UC-08, UC-09. Petugas ke UC-03, UC-04, UC-05, UC-06, UC-08, UC-09, UC-10, UC-11. Anggota dan Petugas dapat digambarkan sebagai turunan (generalisasi) aktor "Pengguna Terdaftar" yang terhubung ke UC-03, UC-08, dan UC-09.
- **Notasi wajib:** aktor berbentuk stick figure, use case berbentuk elips, persegi panjang batas sistem, garis asosiasi, panah generalisasi bermata segitiga kosong.

### 6.2 Activity Diagram

![Gambar 6.2a Activity Diagram Meminjam Buku](diagram/activity-pinjam.png)

*Gambar 6.2a Activity Diagram Meminjam Buku (UC-07).*

![Gambar 6.2b Activity Diagram Mengembalikan Buku](diagram/activity-kembali.png)

*Gambar 6.2b Activity Diagram Mengembalikan Buku (UC-08).*

- **Isi 6.2a:** dua swimlane (Anggota, Sistem). Alur: kirim permintaan pinjam, cek buku ada, cek pinjaman aktif kurang dari 3, cek buku yang sama tidak sedang dipinjam anggota itu, cek stok lebih dari 0, catat peminjaman dan kurangi stok, tampilkan hasil. Setiap cek yang gagal menuju aksi "Tolak dengan pesan" lalu ke final node.
- **Isi 6.2b:** dua swimlane (Pengguna, yaitu Anggota atau Petugas, dan Sistem). Cek peminjaman ada; jika pengguna anggota, cek peminjaman miliknya, sedangkan petugas melewati cek ini; cek belum dikembalikan; catat waktu kembali dan tambah stok.
- **Notasi wajib:** initial node (bulatan hitam), activity final node (bulatan bercincin), aksi (persegi sudut tumpul), decision dan merge node (belah ketupat) dengan guard di setiap cabang, misalnya \[stok > 0\], panah alur, partisi swimlane.

### 6.3 Sequence Diagram

![Gambar 6.3 Sequence Diagram Meminjam Buku](diagram/sequence-pinjam.png)

*Gambar 6.3 Sequence Diagram Meminjam Buku (UC-07).*

- **Isi:** lifeline Anggota (aktor), Aplikasi Klien, API Perpustakaan, Basis Data. Urutan pesan: permintaan pinjam dengan tanda akses, pemeriksaan tanda akses dan peran, pemeriksaan buku, batas pinjaman, pinjaman ganda untuk buku yang sama, dan stok, pencatatan peminjaman dan pengurangan stok, respons ke anggota.
- **Fragmen:** fragmen alt bersarang untuk setiap penolakan (tanda akses tidak sah, bukan anggota, buku tidak ada, sudah 3 pinjaman, buku yang sama masih dipinjam, stok habis) dan untuk jalur berhasil.
- **Notasi wajib:** lifeline dengan garis putus-putus, activation bar, pesan sinkron (panah mata penuh), pesan balasan (panah putus-putus), combined fragment alt dengan guard.

### 6.4 Class Diagram

![Gambar 6.4 Class Diagram domain API Perpustakaan](diagram/class.png)

*Gambar 6.4 Class Diagram domain API Perpustakaan.*

- **Kelas Pengguna:** id: Integer, nama: String, email: String {unik}, kataSandiHash: String, peran: Peran, dibuatPada: DateTime.
- **Kelas Buku:** id: Integer, judul: String, pengarang: String, isbn: String {unik}, stok: Integer, dibuatPada: DateTime, dihapusPada: DateTime \[0..1\]. Buku dengan dihapusPada terisi dianggap sudah dihapus (FR-06.3, FR-06.5).
- **Kelas Peminjaman:** id: Integer, waktuPinjam: DateTime, jatuhTempo: DateTime, waktuKembali: DateTime \[0..1\].
- **Enumerasi Peran:** ADMIN (Petugas), MEMBER (Anggota).
- **Asosiasi:** Pengguna 1 ke 0..\* Peminjaman ("meminjam"); Buku 1 ke 0..\* Peminjaman ("dipinjam dalam").
- **Notasi wajib:** kelas tiga kompartemen (nama, atribut, operasi), visibilitas atribut, tipe data, multiplisitas di kedua ujung asosiasi, stereotip «enumeration».
- **Catatan:** model ini adalah model domain (konseptual). Kode sistem tidak memiliki kelas domain dengan method, sehingga operasi di kompartemen ketiga (kurangiStok, tambahStok, isAktif, kembalikan) adalah operasi konseptual yang mewakili FR-07 dan FR-08.

### 6.5 Component Diagram

![Gambar 6.5 Component Diagram API Perpustakaan](diagram/component.png)

*Gambar 6.5 Component Diagram API Perpustakaan.*

- **Isi:** komponen Aplikasi Klien (di luar sistem), lalu di dalam API Perpustakaan: Modul Autentikasi, Modul Katalog Buku, Modul Peminjaman, Modul Laporan, Komponen Keamanan Akses (pemeriksa tanda akses dan peran), Penanganan Kesalahan, Dokumentasi API, Akses Data. Permintaan masuk melalui port http. Di luar API: Basis Data PostgreSQL.
- **Antarmuka:** API Perpustakaan menyediakan antarmuka REST/HTTP yang dipakai Aplikasi Klien. Akses Data membutuhkan antarmuka SQL yang disediakan Basis Data.
- **Notasi wajib:** simbol komponen (persegi dengan ikon komponen atau stereotip «component»), provided interface (lollipop), required interface (socket), panah dependensi putus-putus, port bila perlu.
- **Catatan:** pembagian modul sesuai rancangan di 02-arsitektur.md.

## 7. Matriks keterlacakan

Setiap kebutuhan fungsional terhubung ke use case, aturan bisnis, diagram, dan skenario uji. Kolom UAT merujuk 04-validasi-uat.md; uji otomatis ada di tests/api.test.ts. Keterlacakan ke berkas kode ada di 02-arsitektur.md.

| Kebutuhan | Use case | Aturan dan NFR terkait | Diagram | UAT |
| --- | --- | --- | --- | --- |
| FR-01 | UC-01 | NFR-01, NFR-04 | 6.1, 6.4 | UAT-01, UAT-02, UAT-03 |
| FR-02 | UC-02 | NFR-01 | 6.1, 6.4 | UAT-04, UAT-05, UAT-27 |
| FR-03 | UC-03 | NFR-03 | 6.1, 6.4 | UAT-06, UAT-07, UAT-08, UAT-29, UAT-30 |
| FR-04 | UC-04 | BR-03, NFR-04 | 6.1, 6.4 | UAT-09, UAT-10, UAT-11 |
| FR-05 | UC-05 | BR-03, NFR-04 | 6.1, 6.4 | UAT-12, UAT-13 |
| FR-06 | UC-06 | NFR-06 | 6.1, 6.4 | UAT-14, UAT-15, UAT-38 |
| FR-07 | UC-07 | BR-01, BR-02, BR-03, BR-04, BR-06, NFR-06 | 6.1, 6.2a, 6.3, 6.4 | UAT-16, UAT-17, UAT-18, UAT-19, UAT-20, UAT-37 |
| FR-08 | UC-08 | BR-03, BR-05 | 6.1, 6.2b, 6.4 | UAT-21, UAT-22, UAT-23, UAT-31, UAT-32, UAT-34 |
| FR-09 | UC-09 | NFR-01 | 6.1, 6.4 | UAT-24 |
| FR-10 | UC-10 | NFR-01 | 6.1, 6.4 | UAT-25, UAT-26, UAT-33 |
| FR-11 | UC-03 sampai UC-11 | NFR-01, NFR-04 | 6.1, 6.3, 6.5 | UAT-08, UAT-10, UAT-19, UAT-26, UAT-36 |
| FR-12 | UC-11 | NFR-01 | 6.1, 6.4 | UAT-35, UAT-36 |

| NFR | UAT |
| --- | --- |
| NFR-01 Keamanan akses | UAT-10, UAT-26, UAT-27 |
| NFR-02 Keamanan data | UAT-28 |
| NFR-03 Kinerja | UAT-29 |
| NFR-04 Kebergunaan antarmuka | UAT-03, UAT-11 |
| NFR-05 Portabilitas | UAT-00 |
| NFR-06 Integritas data | UAT-20 |
| NFR-07 Dokumentasi | UAT-00 |

Sub-kebutuhan berikut hanya diuji oleh uji otomatis, belum oleh skenario UAT: FR-06.4 (uji "409 saat masih dipinjam, 204 setelah dikembalikan, lalu 404"), FR-06.5 untuk mengubah dan meminjam buku yang dihapus, FR-12.5, urutan daftar di FR-12.4 dan tampilan "selesai" di FR-12.2 (uji "urutan lewat jatuh tempo, urutan default, dan tampilan selesai"), serta bagian FR-06.3 bahwa buku yang dihapus tetap dihitung dalam laporan (uji "buku yang dihapus tetap dihitung dalam laporan buku populer"). Kedua uji terakhir ditambahkan pada 4 Desember 2026 dan terbukti gagal saat urutan jatuh tempo dibalik atau laporan menyaring buku yang dihapus. Tidak ada lagi sub-kebutuhan yang belum diuji sama sekali.

## 8. Isu terbuka dan penyelesaiannya

Isu berikut ditemukan saat menulis ulang SRS ke versi 2.0, dan semuanya diselesaikan pada 4 Desember 2026. Keputusan IT-02 sampai IT-05 diambil penyusun berdasarkan kebutuhan layanan perpustakaan. Dalam proyek nyata, keputusan ini perlu disetujui kepala perpustakaan.

| ID | Isu | Penyelesaian |
| --- | --- | --- |
| IT-01 | FR-03.4, FR-08.4, FR-08.6, dan FR-10.4 belum memiliki skenario UAT atau uji otomatis. | Selesai. Ditambah UAT-30 sampai UAT-33 dan uji otomatis untuk keempat sub-kebutuhan. Semuanya lulus. |
| IT-02 | Pengembalian hanya dapat dilakukan anggota sendiri. Petugas tidak dapat mencatat pengembalian buku yang diserahkan di meja layanan. | Selesai. Ditambah FR-08.7: petugas dapat mencatat pengembalian peminjaman anggota mana pun. UC-08 diperluas ke aktor Petugas. Diuji UAT-34. |
| IT-03 | Petugas tidak dapat melihat seluruh peminjaman aktif atau yang sudah lewat jatuh tempo. | Selesai. Ditambah FR-12 dan UC-11: petugas memantau peminjaman semua anggota, dengan pilihan tampilan aktif, lewat jatuh tempo, atau selesai. Diuji UAT-35 dan UAT-36. |
| IT-04 | Tidak ada aturan yang melarang anggota meminjam judul yang sama lebih dari satu kali sekaligus. | Selesai. Ditambah BR-06 dan FR-07.8: anggota tidak boleh memiliki dua peminjaman aktif untuk buku yang sama, juga saat permintaan datang bersamaan. Diuji UAT-37. |
| IT-05 | Menghapus buku ikut menghapus riwayat peminjamannya (FR-06.3), sehingga buku itu hilang dari laporan buku populer. | Selesai. FR-06.3 diubah: menghapus buku tidak lagi menghapus riwayatnya. Buku ditandai terhapus dan hilang dari katalog (FR-06.5), sedangkan riwayatnya tetap tersimpan dan dihitung di laporan. Diuji UAT-38. |
