# MoveiHub Native Legal Streaming & Zero-Ad OTT Business Roadmap

**Versi Dokumen:** 2.0 (Edisi **100% Zero-Ad** & Ekspansi 60+ Rekomendasi Katalog Legal Non-YouTube)  
**Tanggal:** 21 Desember 2026  
**Status:** Blueprint Perencanaan Strategis & Teknis (Tahap Pemetaan — Belum Dieksekusi)  
**Cakupan:** Transisi penuh dari embed YouTube menuju platform streaming **Native HLS/DASH 100% Legal & 100% Bebas Iklan dari Mana Pun**, lengkap dengan ekspansi katalog 60+ rekomendasi judul terkurasi lintas 6 strand dan mesin rekomendasi 5-lapis.

---

## 1. Ringkasan Eksekutif (BLUF)

MoveiHub saat ini sudah menjalankan **Screening Room v1** dengan 18 film legal berbasis embed resmi YouTube (`/watch` dan `/watch/[slug]`). Namun, untuk mewujudkan visi pengalaman menonton **benar-benar tanpa iklan sedikit pun dari mana pun** (*Zero Pre-Roll, Zero Mid-Roll, Zero Post-Roll, Zero Pop-Up, Zero Tracker Ads*) sekaligus memperbanyak katalog tontonan berkualitas tinggi di luar YouTube, MoveiHub perlu mengadopsi **Arsitektur Owned-Media Zero-Ad OTT**:

1. **Mengapa Harus Lepas dari Embed YouTube untuk Menjamin 0% Iklan?**  
   Meskipun `youtube-nocookie.com` menghapus cookie pelacakan, **YouTube tetap memegang kendali penuh atas penayangan iklan** pada kanal yang dimonetisasi atau oleh pemegang hak cipta. Satu-satunya cara menjamin penonton **0% terkena iklan dari mana pun** adalah menyajikan video secara langsung sebagai stream **HLS/DASH milik MoveiHub sendiri** dari CDN pribadi (**Bunny Stream / Cloudflare Stream**) melalui **MoveiHub Native Theater Player**.
2. **Ekspansi Katalog 60+ Judul Legal Berkualitas Tinggi (Non-YouTube):**  
   Di luar YouTube, tersedia puluhan hingga ratusan film layar lebar klasik, animasi 4K *Open Cinema*, dokumenter sains/sejarah 4K (NASA, Library of Congress, arsip Nusantara EYE Filmmuseum), kartun emas Technicolor, serta jalur langsung film indie Indonesia & festival global yang seluruh file masternya dapat di-ingest secara legal ke CDN bebas iklan MoveiHub.
3. **Model Bisnis 100% Tanpa Iklan (Zero-Ad Sustainable Economics):**  
   Iklan video (AVOD) dan pop-up **dihapus permanen** dari arsitektur. Biaya CDN & pengembangan didanai melalui kombinasi **MoveiHub Pro Membership (SVOD)**, **Sewa Satuan Tanpa Iklan (TVOD 48 jam bagi hasil 70/30 untuk kreator indie)**, **Akses Institusional/Kampus**, **Affiliate OTT resmi**, serta **B2B Partner Widgets** — yang sekaligus mensubsidi **Tier Gratis Bebas Iklan** berisi 30–50+ film kurasi sebagai magnet pertumbuhan organik.
4. **Mesin Rekomendasi 5-Lapis (Rekomendasi Tajam & Kontekstual):**  
   Memadukan *Taste DNA*, kurasi *Double-Feature Pairing*, pemilih *Mood & Durasi*, integrasi *MoveiBot Concierge* bebas spoiler, dan kalender pemrograman mingguan agar setiap pengunjung selalu menemukan tontonan berkualitas tanpa *scroll fatigue*.

> **Catatan Epistemik:** Kondisi produksi saat ini adalah fakta terverifikasi dari repositori `d:\MoveiHub`. Daftar 60+ film rekomendasi merupakan judul nyata berstatus Domain Publik, Creative Commons, atau arsip pemerintah/museum yang tetap wajib melewati audit lisensi per judul (`RightsLicense`) sebelum dipublikasikan (khusus lisensi `CC BY-NC-SA` wajib ditempatkan hanya pada tier gratis non-komersial). Proyeksi biaya & jadwal fase merupakan estimasi perencanaan teknis.

---

## 2. Prinsip Arsitektur 100% Zero-Ad (Bebas Iklan dari Mana Pun)

| Sumber Potensi Iklan | Masalah pada Embed Pihak Ketiga | Solusi Arsitektur MoveiHub Zero-Ad |
| :--- | :--- | :--- |
| **Pre-Roll / Mid-Roll YouTube** | YouTube menyisipkan iklan otomatis meskipun menggunakan `youtube-nocookie.com` | **Self-Hosted HLS/DASH** di Bunny Stream / Cloudflare Stream — 0% kontrol pihak ketiga |
| **Overlay & Saran Video Luar** | Player pihak ketiga memunculkan banner, tombol "Watch on YouTube", & video acak di akhir | **MoveiHub Native Player** (Vidstack / `hls.js`) — antarmuka bersih 100% milik MoveiHub |
| **Iklan Jaringan / Pop-Up / Banner** | Merusak estetika bioskop & kepercayaan pengguna | **Zero-Ad Hard Policy:** Dilarang permanen memasang AdSense, VAST/VMAP video ads, pop-under, atau script iklan pihak ketiga |
| **Tracker & Cookie Iklan** | Memperlambat halaman & melanggar privasi minimal | Hanya cookie fungsional (`moveihub_locale`, `moveihub_region`, sesi auth) + analitik privasi-pertama |

---

## 3. Audit Kondisi Saat Ini vs Target Zero-Ad OTT v4.0

| Dimensi | Kondisi Saat Ini (Produksi) | Target Platform (Zero-Ad Native OTT v4.0) |
| :--- | :--- | :--- |
| **Jaminan Bebas Iklan** | Tergantung kebijakan iklan kanal YouTube | **100% Zero-Ad Terjamin** (stream HLS langsung dari CDN milik MoveiHub) |
| **Jumlah Film Penuh** | 18 film (Screening Room v1 via YouTube) | **Fase 1: 45+ film** → **Fase 2: 80+ film** → **Fase 4: 200+ film legal** |
| **Pemutar Video** | Iframe `youtube-nocookie.com` | **MoveiHub Native Player**: pilih resolusi, speed, subtitle `.vtt` ID/EN, Resume Watching, Cinema Mode |
| **Rekomendasi Cerdas** | Rail statis TMDB + MoveiBot + Taste DNA dasar | **Mesin Rekomendasi 5-Lapis**: Taste DNA matching, Double-Feature, Mood/Durasi, MoveiBot-to-Player langsung |
| **Monetisasi** | Belum aktif | **100% Tanpa Iklan:** MoveiHub Pro (SVOD) + TVOD Sewa Indie 48 Jam + Campus Pass + Affiliate OTT + B2B |

---

## 4. Katalog Ekspansi: 60+ Rekomendasi Tontonan Legal Berkualitas (6 Strand Kurasi)

Seluruh strand di bawah disusun menggunakan prinsip *Hub-and-Spoke Content Strategy* agar setiap kategori punya identitas editorial kuat, dicari di Google/AI search, dan mudah dibagikan.

### Strand 1 — Cinema Canon, Hitchcock & Film Noir (20 Film Layar Lebar Penuh, 68–140 Menit)
*Sumber Master Non-YouTube: Internet Archive HD Masters & Library of Congress (Domain Publik AS/Global — di-transcode mandiri ke HLS MoveiHub + subtitle Bahasa Indonesia `.vtt`).*

| Judul & Tahun | Sutradara | Durasi | Genre & Daya Tarik Kuratorial |
| :--- | :--- | :---: | :--- |
| **Metropolis (1927)** | Fritz Lang | 148 mnt | Mahakarya fiksi ilmiah distopia yang melahirkan estetika *Blade Runner* dan *Star Wars* |
| **M (1931)** | Fritz Lang | 110 mnt | Thriller psikologis brilian tentang perburuan pembunuh berantai di Berlin; pelopor *leitmotif* modern |
| **The Passion of Joan of Arc (1928)** | Carl Theodor Dreyer | 82 mnt | Secara konsisten masuk 10 besar film terbaik sepanjang masa berkat akting *close-up* Renée Falconetti |
| **The 39 Steps (1935)** | Alfred Hitchcock | 86 mnt | Thriller spionase cepat penuh ketegangan dan humor tajam khas Hitchcock |
| **The Lady Vanishes (1938)** | Alfred Hitchcock | 96 mnt | Misteri hilangnya penumpang di kereta lintas Eropa; tempo brilian dan menghibur |
| **The Man Who Knew Too Much (1934)** | Alfred Hitchcock | 75 mnt | Thriller penculikan & konspirasi politik klasik versi asli Inggris |
| **The Stranger (1946)** | Orson Welles | 95 mnt | Film noir pemburuan penjahat perang di kota kecil Amerika, disutradarai & dibintangi Orson Welles |
| **Scarlet Street (1945)** | Fritz Lang | 103 mnt | Film noir psikologis kelam tentang obsesi, penipuan, dan kehancuran moral |
| **Detour (1945)** | Edgar G. Ulmer | 68 mnt | Film noir jalanan paling padat dan sinis dalam sejarah Hollywood — tontonan singkat penuh tensi |
| **D.O.A. (1950)** | Rudolph Maté | 83 mnt | Premis noir legendaris: seorang pria diracun dan hanya punya 24 jam untuk memecahkan pembunuhannya sendiri |
| **Suddenly (1954)** | Lewis Allen | 77 mnt | Thriller penyanderaan intens dengan Frank Sinatra sebagai pembunuh bayaran berdarah dingin |
| **The Kid (1921)** | Charlie Chaplin | 68 mnt | Komedi-drama hangat paling menyentuh dari Charlie Chaplin; aman ditonton lintas generasi |
| **The Gold Rush (1925)** | Charlie Chaplin | 95 mnt | Petualangan komedi klasik dengan adegan ikonik kabin di tepi jurang |
| **Sherlock Jr. (1924)** | Buster Keaton | 45 mnt | Komedi metafilm jenius tentang proyektor bioskop yang masuk ke dalam layar film |
| **Steamboat Bill, Jr. (1928)** | Buster Keaton | 70 mnt | Aksi komedi praktis ikonik (termasuk adegan dinding rumah runtuh paling legendaris) |
| **Safety Last! (1923)** | Fred C. Newmeyer | 73 mnt | Komedi menegangkan dengan adegan legendaris Harold Lloyd bergantung di menara jam gedung pencakar langit |
| **The Cabinet of Dr. Caligari (1920)** | Robert Wiene | 76 mnt | Pelopor horor psikologis & *plot twist* modern dengan desain set Ekspresionisme Jerman |
| **The Last Man on Earth (1964)** | Ubaldo Ragona | 86 mnt | Adaptasi film pertama novel *I Am Legend*, dibintangi Vincent Price dengan atmosfer sepi mencekam |
| **Dementia 13 (1963)** | Francis Ford Coppola | 75 mnt | Debut horor gotik sutradara *The Godfather* berlatar kastil Irlandia |
| **The Little Shop of Horrors (1960)** | Roger Corman | 72 mnt | Komedi horor kultus klasik (menampilkan penampilan awal Jack Nicholson) |

*(Melengkapi 7 film klasik layar lebar yang sudah ada di v1: Charade 1963, Night of the Living Dead 1968, Nosferatu 1922, His Girl Friday 1940, The General 1926, Carnival of Souls 1962, dan House on Haunted Hill 1959 — total **27 film layar lebar klasik penuh**!)*

---

### Strand 2 — Open Cinema 4K & Film Panjang Creative Commons (15 Judul)
*Sumber Master Non-YouTube: Unduhan master resolusi penuh resmi dari `studio.blender.org` (CC BY) dan distribusi resmi pembuat film (CC0 / CC BY-NC-SA).*

- **Koleksi Lengkap Blender Studio Open Movies (CC BY 3.0 / 4.0 — 100% Bebas Komersial & Bebas Iklan):**
  - *Elephants Dream* (2006, 11 mnt — sci-fi surealis), *Caminandes 1–3* (trilogi komedi pendek keluarga), *Glass Half* (2015, komedi seni), *Agent 327: Operation Barbershop* (2017, aksi spionase bergaya Pixar), *Hero* (2018, animasi 2D Grease Pencil), *Coffee Run* (2020, drama animasi ekspresif), *Settlers* (2020), *Wing It!* (2023, komedi aksi penerbangan) — melengkapi 7 judul Blender v1 (*Sintel, Tears of Steel, Spring, Charge, Sprite Fright, Cosmos Laundromat, Big Buck Bunny*).
- **Film Panjang Independen Creative Commons (Full-Length 80–105 Menit):**
  - **Sita Sings the Blues (2008, 82 mnt — Nina Paley, CC0 / Domain Publik):** Film panjang musikal animasi peraih penghargaan internasional yang memadukan kisah Ramayana dengan jazz klasik 1920-an.
  - **Seder-Masochism (2018, 78 mnt — Nina Paley, CC0):** Film panjang animasi musikal satir bergaya visual eksentrik.
  - **The Internet's Own Boy: The Story of Aaron Swartz (2014, 105 mnt — Brian Knappenberger, CC BY-NC-SA 4.0):** Dokumenter teknologi paling berpengaruh tentang aktivis internet Aaron Swartz *(Catatan Lisensi: karena bertanda `NC / Non-Commercial`, wajib ditempatkan khusus di tier gratis non-komersial tanpa monetisasi/iklan sama sekali)*.
  - **TPB AFK (2013, 82 mnt — Simon Klose, CC BY-NC-SA):** Dokumenter sejarah internet & hak cipta digital *(Tier Gratis Non-Komersial)*.

---

### Strand 3 — Sains, Antariksa & Arsip Warisan Nusantara (4K Public Domain & CC BY-SA)
*Sumber Master Non-YouTube: NASA Image & Video Library / Scientific Visualization Studio (Domain Publik Federal AS), National Archives (NARA), serta EYE Filmmuseum / Open Images Netherlands (`CC BY-SA`).*

- **NASA 4K Space Cinema (Domain Publik Global — Master 4K MP4 Resmi):**
  - *Apollo 11 Restored Mission Films*, *James Webb Space Telescope: Deep Field Explorations*, *Earth from Orbit 4K (ISS)*, dan dokumenter misi Mars *Perseverance*. Tontonan relaksasi visual & sains kelas IMAX yang 100% bebas iklan.
- **Dokumenter Sejarah Peraih Oscar (Domain Publik NARA / Library of Congress):**
  - *The Battle of Midway* (1942, 18 mnt — John Ford, pemenang Oscar Dokumenter), *The Battle of San Pietro* (1945, 32 mnt — John Huston), dan seri *Why We Fight* (Frank Capra).
- **Arsip Warisan Nusantara 1910–1940 (EYE Filmmuseum / OpenBeelden — CC BY-SA):**
  - Rekaman film dokumenter sejarah terestorasi tentang Batavia, Bandung, Yogyakarta, Bali, dan kehidupan kepulauan Indonesia awal abad ke-20 yang dirilis terbuka di bawah lisensi `CC BY-SA` dengan atribusi resmi museum. Ini menjadi **pembeda unik MoveiHub** yang tidak dimiliki platform streaming lain di Indonesia!

---

### Strand 4 — Golden Age Animation & Vintage Shorts Vault (20+ Judul)
*Sumber Master Non-YouTube: Arsip Domain Publik HD & National Film Archive of Japan (Japanese Animated Film Classics).*

- **Fleischer Studios' Superman (1941–1943 — 17 Episode Technicolor Domain Publik):** Serial animasi superhero legendaris beranggaran raksasa yang secara langsung menginspirasi Hayao Miyazaki (*Castle in the Sky*), *Batman: The Animated Series*, dan animasi aksi modern.
- **Gulliver's Travels (1939, 76 mnt — Fleischer Studios):** Film panjang animasi klasik penuh warna.
- **Popeye the Sailor Meets Sindbad the Sailor (1936, 16 mnt — Technicolor Two-Reel Special):** Salah satu pencapaian animasi 3D-multiplane terbaik era klasik.
- **Japanese Animated Film Classics (Arsip Publik Nasional Jepang 1917–1941):** Koleksi sejarah awal lahirnya anime Jepang bagi penikmat sejarah animasi.

---

### Strand 5 — Sinema Indie Indonesia & Asia Tenggara (MoveiHub Creator Portal)
*Jalur Direct Licensing Non-Eksklusif (0% Iklan — Didanai TVOD Terjangkau / MoveiHub Pro Pool / Patron Tip).*

- **Target Mitra Komunitas & Studio:** Rumah produksi independen (seperti model Ravacana Films, Fourcolours, Kolektif), festival film pendek/dokumenter (Jogja-NETPAC Asian Film Festival, Minikino Bali, FFI Film Pendek, Festival Film Dokumenter Yogyakarta), serta karya tugas akhir terbaik kampus film (IKJ, ISI Yogyakarta, UMN, SAE, Binus Film).
- **Program Kurasi Bulanan:** *"Bulan Horor Folklor Nusantara"*, *"Potret Kota & Keluarga Indonesia"*, *"Dokumenter Alam & Budaya Nusantara"*, dan *"Debut Sutradara Muda ASEAN"*.

---

### Strand 6 — Film Panjang Indie & Arthouse Global (Lisensi SVOD/TVOD Tanpa Iklan)
- Setelah Fase 2–3 stabil, MoveiHub membuka perjanjian lisensi non-eksklusif **SVOD/TVOD** (bukan AVOD beriklan!) dengan agregator film independen internasional (*Filmhub*, distributor festival Eropa/Asia/Amerika Latin) untuk menambah 100–200+ film panjang modern (thriller, sci-fi indie, drama festival, dokumenter investigasi) bagi anggota MoveiHub Pro dan penyewa TVOD.

---

## 5. Mesin Rekomendasi 5-Lapis (Rekomendasi Cerdas & Personal)

Untuk menjawab kebutuhan *"berikan rekomendasi yang bagus juga"*, MoveiHub tidak sekadar menampilkan daftar acak, melainkan membangun **Mesin Rekomendasi 5-Lapis** yang memadukan data *Taste DNA*, kurasi manusia, dan MoveiBot:

1. **Lapis 1 — Taste DNA Affinity Scoring (Personal Otomatis):**  
   Menghitung profil selera penonton secara real-time dari Vault, rating favorit, dan riwayat tontonan (`PlaybackSession`): bobot genre, dekade favorit, durasi ideal (< 90 mnt vs epik > 120 mnt), serta negara asal favorit — lalu mengurutkan rekomendasi film gratis & OTT sesuai profil tersebut.
2. **Lapis 2 — Curated Double-Feature Pairings (Kurasi Editorial):**  
   Setiap film di Screening Room dipasangkan dengan satu film modern/klasik pembanding (contoh: nonton *Nosferatu 1922* → dipasangkan dengan *The Lighthouse* atau horor gotik modern; nonton *M 1931* → dipasangkan dengan *Zodiac* / *Memories of Murder*; nonton *Tilik 2018* → dipasangkan dengan satir sosial Indonesia) lengkap dengan tombol **"Bandingkan Keduanya di Compare Studio"**.
3. **Lapis 3 — Pemilih Mood, Waktu & Energi ("Nonton Apa Malam Ini?"):**  
   Filter cepat berbasis konteks nyata pengguna: *"Cuma Punya 15 Menit"* (Blender 4K / Superman Fleischer), *"Malam Hujan & Hangat"* (*Charade*, *The Kid*, *Spring*), *"Tegang Tanpa Jump-Scare"* (*The 39 Steps*, *D.O.A.*, *M*), *"Horor Tengah Malam"* (*Night of the Living Dead*, *Carnival of Souls*, *Nosferatu*), *"Eksplorasi Sains & Sejarah"* (NASA 4K & Arsip Nusantara).
4. **Lapis 4 — MoveiBot-to-Player Direct Routing:**  
   Saat pengguna bertanya ke MoveiBot (mis. *"Kasih film thriller klasik pintar di bawah 90 menit yang bisa langsung saya tonton sekarang tanpa iklan"*), MoveiBot secara otomatis memprioritaskan judul yang tersedia langsung di **MoveiHub Native Screening Room** lengkap dengan tombol **"Putar Penuh Sekarang"** tanpa keluar aplikasi.
5. **Lapis 5 — Kalender Editorial Mingguan (SEO & Retensi):**  
   Menampilkan 1 **"Film Pilihan Minggu Ini"** dengan esai pengantar singkat (3–4 kalimat) dan 1 **"Retrospektif Bulanan"** (mis. *Bulan Hitchcock*, *Bulan Film Noir*, *Bulan Sineas Muda Nusantara*) untuk menciptakan alasan rutin pengunjung kembali setiap minggu.

---

## 6. Arsitektur Teknis Native Video Pipeline (Non-YouTube, 0% Iklan)

```mermaid
flowchart LR
    A["Master Legal\n(PD Archive / Blender 4K /\nNASA / Creator Upload)"] --> B["Private Staging Storage\n(R2 / S3 Private Bucket)"]
    B --> C["Transcoder & Packager\n(HLS/DASH ABR 360p-4K +\nSprites + Subtitle .vtt ID/EN)"]
    C --> D["Encrypted Origin Segments\n(Zero Third-Party Ads)"]
    D --> E["Edge CDN PoP\n(Jakarta / SG / Global)"]
    F["MoveiHub Web App\n(Next.js + Prisma DB)"] --> G["Stream Auth API\n(Cek Lisensi, Wilayah,\n& Pro/TVOD Status)"]
    G -->|"Signed URL (TTL <= 15m)\n/ DRM Token"| H["MoveiHub Native Player\n(Vidstack / hls.js)"]
    E -->|"Clean Ad-Free HLS"| H
```

### Perbandingan Vendor Infrastruktur Video (Estimasi Referensi Industri)

| Vendor | Skema Biaya (Referensi) | Keunggulan untuk MoveiHub Zero-Ad | Rekomendasi |
| :--- | :--- | :--- | :--- |
| **Bunny Stream** | Storage rendah + bandwidth pay-as-you-go + transcoding otomatis | Sangat ekonomis di Indonesia/ASEAN (PoP Jakarta & Singapura), *Token Auth* + *MediaCage DRM*, HLS murni tanpa branding | **Pilihan Utama Fase 1–2** |
| **Cloudflare Stream** | Per 1.000 menit simpan + per 1.000 menit tonton | Biaya mudah diprediksi tanpa kejutan egress, *Signed URLs* bawaan, integrasi Cloudflare WAF | **Alternatif Fase 1–2** |
| **Mux Video** | Per menit encoding + storage + delivery | Kualitas QoE analytics tertinggi (startup time, rebuffer ratio) | **Tahap Skala (Fase 2–3)** |
| **AWS MediaConvert + CloudFront + Multi-DRM** | Granular per menit transcode + GB + DRM | Kontrol penuh tingkat enterprise (Widevine/FairPlay) untuk kontrak studio besar | **Skala Global (Fase 4)** |

---

## 7. Desain MoveiHub Native Theater Player & Perluasan Skema Prisma

### Fitur Native Player (UX Setara MUBI / Netflix, 0% Iklan)
- **Tampilan Noir Celluloid:** 100% UI MoveiHub tanpa logo pihak ketiga, bebas iklan, bebas saran video luar.
- **Adaptive Bitrate (ABR) + Kualitas Manual:** Otomatis menyesuaikan jaringan Indonesia/global (`Auto`, `4K`, `1080p`, `720p`, `480p`).
- **Multi-Subtitle WebVTT (`.vtt`):** Subtitle Bahasa Indonesia & Inggris *native* dengan pengaturan ukuran huruf & latar kontras tinggi (WCAG AA).
- **Resume Watching & Up-Next Otomatis:** Menyimpan detik terakhir tontonan ke `localStorage` / database Prisma dan menawarkan film rekomendasi berikutnya dari *Double-Feature* atau strand serupa.
- **Cinema Mode & Pintasan Keyboard:** Redupkan layar (`Lights Off`), `Space`/`K`, `F`, `M`, `J`/`L` (±10 detik), dan `C` (Subtitle).

### 7 Entitas Baru Prisma (`prisma/schema.prisma`)
| Model Prisma | Fungsi Utama | Kolom Kunci |
| :--- | :--- | :--- |
| **`ScreeningAsset`** | Katalog film native bebas iklan | `id`, `slug`, `tmdbId`, `title`, `strand`, `runtimeSec`, `hlsMasterPath`, `providerAssetId`, `accessTier` (`FREE`/`PRO`/`TVOD`), `priceMinor`, `currency`, `status` |
| **`RightsLicense`** | Bukti kontrak & gerbang hukum | `id`, `assetId`, `licenseType` (`PUBLIC_DOMAIN`/`CC_BY`/`CC_BY_NC_SA`/`DIRECT_NON_EXCLUSIVE`/`SVOD_AGGREGATOR`), `isCommercialAllowed`, `rightsHolderName`, `allowedTerritories[]`, `validUntil` |
| **`SubtitleTrack`** | Track subtitle `.vtt` ID/EN | `id`, `assetId`, `langCode`, `label`, `vttUrl`, `isDefault` |
| **`CreatorSubmission`** | Portal pendaftaran film indie | `id`, `creatorEmail`, `studioName`, `filmTitle`, `screenerUrl`, `rightsDeclarationAccepted`, `reviewStatus` |
| **`PlaybackSession`** | *Resume Watching*, *Taste DNA* & analitik | `id`, `userId?`, `anonHash`, `assetId`, `lastPositionSec`, `completed`, `watchDurationSec`, `countryCode` |
| **`TvodTransaction`** | Sewa 48 jam & langganan Pro | `id`, `userId`, `assetId?`, `planType`, `idempotencyKey`, `amountMinor`, `currency`, `gateway`, `status`, `accessExpiresAt` |
| **`TakedownAuditLog`** | Log audit hak cipta (SLA ≤ 24 jam) | `id`, `assetId`, `claimant`, `reason`, `receivedAt`, `resolvedAt`, `actionTaken` |

---

## 8. Keamanan Konten, DRM & Kepatuhan Hukum

1. **Perlindungan Teknis Stream:** *Signed URL* berbatas waktu (`TTL ≤ 15 menit`), *Domain Lock* + CORS ketat agar bandwidth tidak dicuri situs lain, enkripsi **HLS AES-128** untuk konten kurasi kreator, dan **Multi-DRM (Widevine + FairPlay)** untuk rilis TVOD/Pro berbayar.
2. **Gerbang Lisensi Ketat (`isCommercialAllowed`):** Film berlisensi `CC BY-NC-SA` (seperti *The Internet's Own Boy*) secara otomatis dikunci pada level kode agar **hanya tampil di tier Gratis Non-Komersial** dan tidak pernah masuk paket berbayar.
3. **Kepatuhan Indonesia & Global:** Selaras dengan **UU Hak Cipta No. 28/2014**, **UU PDP No. 27/2022**, **DMCA** (halaman `/legal/copyright` + SLA takedown ≤ 24 jam), serta pendaftaran **PSE Lingkup Privat Komdigi** sebelum aktivasi transaksi berbayar di Fase 3.

---

## 9. Model Bisnis 100% Tanpa Iklan (Zero-Ad Unit Economics)

Karena MoveiHub berkomitmen **0% iklan di mana pun**, seluruh keberlanjutan bisnis bertumpu pada nilai langsung bagi penonton dan mitra (*Value-First Monetization*):

1. **Tier Gratis Bebas Iklan (Growth Magnet — 30–50+ Film):** Film Domain Publik terestorasi, NASA 4K, Blender Open Cinema 4K, Arsip Nusantara, dan *Film Pilihan Minggu Ini* — 100% gratis tanpa iklan untuk membangun cinta merek & *word-of-mouth*.
2. **MoveiHub Pro Membership (SVOD — Target Rp29.000–Rp49.000/bln ID | \$4.99–\$6.99/bln Global):** Akses tak terbatas ke seluruh perpustakaan kurasi, koleksi festival bulanan, kualitas 4K penuh, sinkronisasi cloud *Vault & Taste DNA*, serta prioritas *MoveiBot Concierge*.
3. **Zero-Ad TVOD (Sewa Film Indie/Festival 48 Jam — Rp10.000–Rp25.000 via QRIS/GoPay/VA/Stripe):** Bagi hasil adil **70% kreator / 30% MoveiHub** + opsi **Patron Tip** langsung ke sutradara.
4. **Institutional / Campus Cinema Pass & B2B Widgets:** Lisensi akses perpustakaan/kampus film, *Official OTT Affiliate* (Vidio, Disney+, Prime Video, Apple TV+, Catchplay+), dan widget kurasi B2B untuk festival film.

### Prioritas Fitur (MoSCoW — Zero-Ad Edition)
- **Must Have (Fase 1–2):** MoveiHub Native HLS Player (0% YouTube, 0% iklan), ingest 45+ master legal lintas Strand 1–4 ke CDN sendiri, subtitle `.vtt` ID/EN, *Signed URL*, *Resume Watching*, tabel `RightsLicense`, & Mesin Rekomendasi Lapis 1–3.
- **Should Have (Fase 2–3):** MoveiHub Creator Portal + kontrak digital non-eksklusif, pembayaran MoveiHub Pro & TVOD (QRIS/Midtrans + Stripe), MoveiBot-to-Player direct routing, halaman `/legal/copyright`.
- **Could Have (Fase 3–4):** Multi-DRM (Widevine/FairPlay), *Watch Party* sinkron bebas iklan, Campus Cinema Pass, kemitraan agregator arthouse global, PWA/Smart TV.
- **Won't Have (Dilarang Permanen):** **Segala bentuk iklan video (pre-roll/mid-roll/post-roll AVOD), pop-up/pop-under, banner iklan pihak ketiga**, serta segala bentuk konten bajakan/tidak berlisensi.

---

## 10. Roadmap 4 Fase, Risiko & 4 Keputusan Awal

| Fase | Estimasi | Deliverable Utama | Kriteria Selesai (DoD) |
| :--- | :--- | :--- | :--- |
| **Fase 1: Zero-Ad Native Player & 45+ Film** | Minggu 1–3 | Setup Bunny/Cloudflare Stream; bangun **MoveiHub Native Player** (HLS, subtitle ID/EN, Cinema Mode, Resume); ingest 45+ judul dari Strand 1–4; aktifkan filter Mood/Durasi & Double-Feature | 45+ film penuh memutar **100% tanpa iklan & 0% YouTube**, startup < 2 detik, Signed URL aktif |
| **Fase 2: Creator Portal & Smart Engine** | Minggu 4–8 | Migrasi 7 tabel Prisma; luncurkan `/creators` untuk sineas indie Indonesia & festival; aktifkan Taste DNA Affinity & MoveiBot-to-Player routing | 80+ total judul legal (termasuk 10+ film indie Indonesia berlisensi kontrak digital), dasbor analitik kreator aktif |
| **Fase 3: MoveiHub Pro, TVOD & DRM** | Bulan 3–4 | Integrasi Midtrans (QRIS/VA/GoPay) + Stripe, Multi-DRM konten berbayar, halaman Copyright Takedown + persiapan PSE Komdigi | Transaksi Pro & sewa TVOD 48 jam lulus end-to-end tanpa satu pun iklan di seluruh situs |
| **Fase 4: Skala Global & 200+ Katalog** | Bulan 5–6 | Lisensi SVOD/TVOD agregator arthouse/festival global, Campus Cinema Pass, optimasi SEO/GEO untuk ratusan `/watch/[slug]` & halaman strand | 200+ film legal 100% bebas iklan, unit economics berkelanjutan, siap skala global/investor |

### Mitigasi Risiko Utama Khusus Model Zero-Ad
- **Biaya Bandwidth Tier Gratis Tanpa Iklan:** Dibatasi cerdas melalui *domain lock*, *Signed URL TTL ≤ 15 menit*, cap bitrate default hemat (`720p/1080p` untuk tamu, `4K` penuh untuk member Pro), dan subsidi silang dari margin MoveiHub Pro + TVOD + Affiliate OTT.
- **Validasi Lisensi & Hak Non-Komersial (`CC BY-NC-SA`):** Ditegakkan lewat flag `isCommercialAllowed` di `RightsLicense` dan audit pra-tayang wajib sebelum film dapat dipublikasikan.

### 4 Keputusan Konfirmasi Saat Anda Siap Memulai Fase 1
1. **Vendor CDN Video:** **Bunny Stream** (termurah di Asia Tenggara, PoP Jakarta/SG) atau **Cloudflare Stream** (tarif flat berbasis menit)?
2. **Database PostgreSQL Produksi:** **Supabase** atau **Neon Postgres** untuk mengaktifkan 7 tabel Prisma baru?
3. **Prioritas Batch Ingest Pertama (45+ Judul):** Langsung kombinasikan **Klasik Noir/Hitchcock + Blender 4K + NASA 4K + Superman Fleischer + Arsip Nusantara**, atau fokus satu strand dulu?
4. **Target Harga MoveiHub Pro Indonesia (Fase 3):** Kisaran **Rp29.000/bulan** (mass-market cinephile/mahasiswa) atau **Rp49.000/bulan** (boutique arthouse ala MUBI)?
