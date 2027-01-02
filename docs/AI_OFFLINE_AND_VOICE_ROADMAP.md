# Roadmap Smart AI Offline dan Voice Note

Konsolidasi 1 Januari 2027. **Perencanaan; belum ada model diunduh atau runtime diintegrasikan pada tahap ini.** Acuan: master roadmap Bagian17–43 dan keputusan K01–K07. Penamaan kandidat di bawah berasal dari draf pemilik, bukan verifikasi live model card atau hasil benchmark baru.

## Kondisi existing dan penomoran

Gunakan penomoran Goal SI terbaru di [SMART_INPUT_IMPLEMENTATION.md](SMART_INPUT_IMPLEMENTATION.md), bukan urutan SI pada rancangan awal:

| ID existing | Kondisi | Kelanjutan |
|---|---|---|
| SI.01 arsitektur, SI.02 parser | IMPLEMENTED; parser deterministik | Reuse normalizer/parser/adapter/types; perluasan corpus diukur, bukan dibangun ulang |
| SI.03 Chat, SI.04 Dynamic Form | IMPLEMENTED | Pertahankan percakapan dan pola UI actual |
| SI.05 transaksi, SI.06 multi-command | IMPLEMENTED untuk grammar yang diuji | Reuse engine, draft, repository, undo dan konfirmasi |
| SI.07 Voice Note | PARTIAL | `VoiceInput.tsx` tersedia, tidak ditemukan pemanggil UI aktif; rekam bukan transkripsi |
| SI.08 STT offline | Belum implementasi; jeda historis tidak berarti dihapus | Adapter `speechToText.ts` mengembalikan unavailable; eksperimen harus diaktifkan tersendiri |
| SI.09 testing, SI.10 native integration | Chat mempunyai bukti historis; AI/suara NOT VERIFIED | Perlu benchmark dan integrasi Windows/Android setelah eksperimen layak |

`entitlements.ts` masih kontrak `enforced:false`, bukan lisensi Pro production. Keputusan terbaru AI/VN wajib Pro sebelum dijual menggantikan status historis paket belum ditetapkan; tidak otomatis mengaktifkan eksperimen sekarang.

## Kandidat dan status kelayakan

| Prioritas | Kandidat dari prompt | Runtime/format target eksperimen | Status |
|---|---|---|---|
| Chat utama | `alphaedge-ai/gemma-3-270m-it-ind-16384` | llama.cpp / GGUF Q4 jika kompatibel | Belum diverifikasi model card, parameter aktual, format, hak komersial/redistribusi, revision atau file |
| Chat alternatif | Qwen2.5 0.5B Instruct, lalu Qwen3 0.6B | GGUF terkuantisasi; non-thinking bila sesuai | Hanya jika utama tidak layak; bukan unduh semua |
| Chat tambahan | Qwen2.5 1.5B/3B | Q4_K_M sebagai kandidat | >0.6B perlu persetujuan tambahan, bukti kegagalan kandidat kecil dan biaya RAM/storage |
| VN utama | Whisper Tiny multilingual `ggml-tiny-q5_1.bin` | whisper.cpp | Belum verifikasi file/lisensi/checksum/latensi/akurasi |
| VN alternatif | Tiny Q8_0, Tiny FP16, Base multilingual | whisper.cpp | Perbandingan hanya bila diperlukan dalam milestone aktif; di luar batas kandidat perlu persetujuan |

Penyebutan lama Gemma111M/56MB tidak dipakai sebagai fakta. Gemma270M adalah nama kandidat dalam prompt, masih perlu verifikasi; ukuran estimasi prompt bukan ukuran file aktual. Tidak ada klaim model production-ready. Runtime juga kandidat evaluasi, bukan dependency produk yang telah dipasang. Tidak melakukan training/fine-tuning; jangan mewajibkan Python, Ollama atau server AI bagi pengguna akhir.

## Kontrak integrasi yang dituju

Input teks / rekaman → transkripsi lokal bila VN → teks dapat dikoreksi → normalizer/parser/context existing → LLM bila perlu/mode AI → output terstruktur → validasi domain/master → engine existing → preview → konfirmasi → repository/SQLite.

AI hanya mengusulkan intent, referensi layanan, parameter dan klarifikasi. AI tidak menghitung harga, menjalankan SQL/perintah sistem, mengubah tarif, mengarang pembayaran, atau menyimpan/menghapus transaksi otomatis. JSON valid tetap perlu validasi semantik, integer/range, referensi katalog, konteks dan aturan transaksi. Data nota/pelanggan/audio tidak dikirim ke layanan inferensi eksternal. Reset konteks antar-nota; gunakan konteks terstruktur aplikasi, bukan ingatan model sebagai sumber kebenaran.

System prompt/few-shot awal 2–3 contoh representatif; konteks katalog hanya yang relevan. Grammar/structured generation dievaluasi jika runtime mendukung. Satu workflow pembayaran, kalkulasi dan penyimpanan untuk Manual/Standar/AI/VN; input manual dan Smart Chat Standar tetap tersedia tanpa model.

## Tahapan dan gate

| Tahap sesuai master prompt | Dependency | Deliverable / acceptance sebelum lanjut | Risiko / keputusan |
|---|---|---|---|
| D eksperimen chat terisolasi | Milestone D diaktifkan; kesiapan QA dan corpus | Identitas/revision/lisensi/file/checksum; inferensi Windows/ARM64, JSON, konteks/koreksi/ambigu, perbandingan parser; catatan diterima/ditolak | Model kecil mungkin tidak cukup; K05/K06 final sesudah bukti; K07 untuk model besar |
| E integrasi chat | D layak dan milestone E aktif | Adapter, pembatalan, validasi semantik, responsif, fallback aman, isolasi nota, konfirmasi existing | Crash/OOM/hallucination tidak boleh memengaruhi transaksi; tanpa redesign |
| F VN, SI.07/SI.08 | Milestone eksperimen/integrasi suara aktif; recorder diaudit ulang | Izin mic atas tindakan pengguna, stop/batal/background, rekaman kosong/gagal, koreksi teks, offline Windows/Android, penghapusan audio sementara | Mikrofon fisik/bising/angka pembayaran; jangan hanya menguji audio sintetis |
| G Model Manager | Model/runtime layak dan milestone G aktif | Satu kategori Smart AI mengikuti pola settings; unduh/progres/batal/retry, ruang kosong/checksum/manifest/format, corrupt/reload/delete, model chat dan VN independen | Model tidak ikut backup SQLite/Drive; hapus model tidak menghapus transaksi; jangan menambah server tanpa keputusan |
| H stabilisasi / SI.09–SI.10 | E/F/G selesai sesuai cakupan rilis | Regresi domain/native/offline/low-memory/lifecycle dan visual area terdampak | Beban CPU/RAM/thermal dapat mengganggu pembayaran/backup; spesifikasi resmi perlu hasil nyata |

Bobot tidak dibundel ke installer/APK utama. Model diunduh terpisah setelah persetujuan pengguna, disimpan terpisah dari database; berkas sementara tidak dianggap siap sebelum validasi. Load saat dibutuhkan di luar thread UI, batasi concurrency/context/thread, cancel/unload dan tangani penyimpanan/RAM rendah; hindari LLM/STT berat bersamaan pada perangkat rendah.

## Pengujian yang masih direncanakan

Target dataset evaluasi, bukan training: minimal100 instruksi teks dan50 rekaman sintetis/berizin tanpa data usaha nyata. Mencakup fotokopi/print/satuan/ATK, typo, singkatan, nominal angka/kata, multi-turn, koreksi, ambigu, unknown service dan instruksi yang mencoba melewati validasi. Rekaman mencakup suara cepat/pelan dan mesin fotokopi; nilai ketepatan angka/ukuran/sisi/metode terpisah dari WER.

Target awal prompt: akurasi field kritis minimal95%, bukan hasil tercapai. Laporkan per kategori dan field, output invalid yang ditolak, transaksi perlu koreksi, konteks silang, harga karangan dan simpan tanpa konfirmasi. Ambiguitas harus diklarifikasi. Uji jaringan mati setelah model terpasang, mic ditolak, model rusak/hilang, batal, background, low-memory dan pemulihan. Tidak boleh ada crash pada perangkat yang dinyatakan didukung.

Catat model/repo/revision/format/kuantisasi/byte/SHA256/lisensi/runtime, dataset/denominator, latency load/inference/transkripsi, peakRAM/CPU/baterai/thermal, ukuran paket sebelum/sesudah, OS/perangkat dan alasan terima/tolak. Target RAM/latensi final dan perangkat minimum resmi **belum ditetapkan**. Profil Windows4/8GB dan AndroidARM64 3–4/6–8GB hanya target pengujian prompt. Seluruh benchmark AI/VN saat ini NOT VERIFIED.

## Gate penjualan dan hal tertunda

AI Offline dan VN wajib tersedia serta diterima sebagai fitur Pro saat penjualan pertama; ketidaklayakan model menjadi blocker rilis, bukan janji fitur menyusul. Basic69rb/Pro99rb, tiga perangkat gabungan dan perlindungan fitur pembelian dicatat di [DECISIONS.md](DECISIONS.md). Pembahasan implementasi lisensi ditunda. PWA iOS tidak termasuk milestone ini; kompatibilitas browser tidak diasumsikan.

Milestone D–G belum diperintahkan. Unduhan, eksperimen, pemasangan toolchain, integrasi mic/runtime dan perubahan UI belum dilakukan oleh konsolidasi ini. Model card/repo eksternal belum diverifikasi live; lakukan saat eksperimen diaktifkan, sebelum unduh/distribusi.
