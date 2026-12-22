import type { Locale } from '@/lib/i18n/dictionaries';
import type { LegalDocumentData } from '@/components/legal/LegalDocumentShell';

export function getPrivacyDocument(locale: Locale): LegalDocumentData {
  if (locale === 'id') {
    return {
      slug: 'privacy',
      eyebrow: 'Tata Kelola Privasi & Perlindungan Data Pribadi',
      title: 'Kebijakan Privasi',
      subtitle:
        'Transparansi penuh mengenai bagaimana MoveiHub mengumpulkan, memproses, menyimpan secara lokal, mengamankan, dan menghapus data Anda lintas web desktop, mobile, dan Progressive Web App (PWA).',
      effectiveDate: 'Berlaku Efektif: 22 Desember 2026',
      version: 'Versi 3.0 (Global & UU PDP)',
      jurisdiction: 'Selaras dengan UU No. 27/2022 (UU PDP Indonesia), GDPR & CCPA',
      executiveSummaryTitle: 'Ringkasan Eksekutif Privasi MoveiHub',
      executiveSummary:
        'MoveiHub dibangun dengan prinsip Privacy-by-Design dan Local-First: daftar tontonan (Vault), Taste DNA, serta riwayat lanjut nonton Anda tersimpan langsung di perangkat Anda tanpa wajib membuat akun. Kami tidak menjual data pribadi, tidak menanamkan piksel pelacakan iklan lintas situs, dan menerapkan jadwal retensi otomatis untuk seluruh data operasional server.',
      highlights: [
        { label: 'Model Penyimpanan', value: 'Local-First (Tanpa Wajib Akun)' },
        { label: 'Pelacakan Iklan', value: '0% Ad-Tech & Data Broker' },
        { label: 'Standar Regulasi', value: 'UU PDP 27/2022 · GDPR · CCPA' },
        { label: 'SLA Hak Subjek Data', value: 'Respons <= 72 Jam Kerja' },
      ],
      sections: [
        {
          id: 's1-controller',
          heading: '1. Ruang Lingkup & Pengendali Data',
          paragraphs: [
            'Kebijakan Privasi ini berlaku bagi seluruh layanan digital yang dioperasikan di bawah platform MoveiHub, mencakup situs web utama (https://moveihub.vercel.app), aplikasi Progressive Web App (PWA) yang terpasang di perangkat mobile/desktop, Ruang Tayang Legal (/watch), Studio Perbandingan (/compare), MoveiBot Cinema Concierge (/ai), Portal Kreator (/creators), serta layanan API publik dan dokumentasi pengembang.',
            'Pengendali Data Pribadi untuk pemrosesan yang dijelaskan dalam dokumen ini adalah Tim Pengelola MoveiHub (xFalzz Digital Cinema Platform). Segala pertanyaan, permintaan akses data, atau permohonan penghapusan dapat dikirimkan langsung ke alamat korespondensi resmi privasi kami di nawfalirfan052@gmail.com.',
          ],
        },
        {
          id: 's2-data-categories',
          heading: '2. Kategori Data yang Kami Proses',
          paragraphs: [
            'MoveiHub menerapkan prinsip minimalisasi data: kami hanya memproses informasi yang benar-benar diperlukan untuk menghadirkan pengalaman penemuan sinema global dan penayangan legal bebas iklan.',
          ],
          bullets: [
            'Preferensi Wilayah & Bahasa (Cookie Fungsional): Kode wilayah ISO-3166 (seperti ID, SG, US, GB, JP, KR, AU) dan preferensi bahasa (EN/ID) agar daftar penyedia streaming legal dan antarmuka tampil relevan.',
            'Vault, Taste DNA & Lanjut Nonton (Penyimpanan Lokal Perangkat): Daftar film favorit, status tontonan, catatan pribadi, serta posisi detik terakhir pemutaran disimpan di localStorage browser Anda dan tetap berada di bawah kendali penuh perangkat Anda.',
            'Interaksi MoveiBot Concierge (Sementara / Ephemeral): Pertanyaan sinema yang Anda kirim ke MoveiBot diproses secara real-time untuk menghasilkan rekomendasi katalog dan ketersediaan resmi. Kami melarang penyimpanan profil iklan dari percakapan Anda dan hanya mencatat metrik latensi agregat tanpa menyimpan data pribadi sensitif.',
            'Pengajuan Portal Kreator (/creators): Apabila sineas, produser, atau pemegang hak mengirimkan karya film untuk kurasi, kami memproses nama studio, alamat email korespondensi kreator, tautan screener, sinopsis, deklarasi kepemilikan hak cipta, dan status peninjauan editorial.',
            'Sesi Administrator Terotorisasi (/admin): Akses CMS internal dibatasi ketat pada daftar email administrator resmi dengan validasi passcode sisi server serta cookie sesi bertanda tangan kriptografis (HttpOnly, Secure, SameSite=Lax).',
            'Data Keamanan Jaringan & Edge: Alamat IP yang diproses sesaat di lapisan edge CDN digunakan semata-mata untuk deteksi wilayah hak tayang (geo-fencing), pembatasan laju permintaan (rate limiting), pencegahan penyalahgunaan, serta hashing anonim sesi pemutaran.',
          ],
        },
        {
          id: 's3-legal-basis',
          heading: '3. Dasar Hukum Pemrosesan Data (UU PDP & GDPR)',
          paragraphs: [
            'Sesuai Pasal 20 Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP Indonesia) dan Pasal 6 Peraturan Perlindungan Data Umum Uni Eropa (GDPR), kami memproses data pribadi berdasarkan dasar hukum berikut:',
          ],
          bullets: [
            'Persetujuan Eksplisit (Consent): Pengiriman formulir pengajuan film melalui Portal Kreator, pemasangan PWA, serta pilihan preferensi bahasa/wilayah oleh pengguna.',
            'Pelaksanaan Layanan (Contractual Necessity): Memproses otorisasi token stream bebas iklan, memuat katalog berdasarkan wilayah, dan menangani pertanyaan interaktif MoveiBot yang Anda minta secara aktif.',
            'Kepentingan Sah yang Proporsional (Legitimate Interest): Menjaga keamanan platform dari serangan DDoS, injeksi prompt, penyalahgunaan API, serta memastikan kepatuhan lisensi wilayah pemegang hak cipta.',
            'Kewajiban Hukum (Legal Obligation): Menindaklanjuti pemberitahuan resmi Notice-and-Takedown berdasarkan UU Hak Cipta No. 28/2014 atau DMCA beserta log audit kepatuhannya.',
          ],
        },
        {
          id: 's4-storage-matrix',
          heading: '4. Inventaris Cookie, Local Storage & Cache PWA',
          paragraphs: [
            'Kami tidak menggunakan cookie pelacakan pihak ketiga, piksel retargeting, maupun fingerprinting lintas situs. Tabel berikut merinci seluruh mekanisme penyimpanan yang digunakan MoveiHub:',
          ],
          table: {
            caption: 'Tabel Inventaris Penyimpanan Sisi Klien & Server MoveiHub',
            headers: ['Mekanisme', 'Nama / Ruang Lingkup', 'Tujuan Fungsional', 'Masa Berlaku'],
            rows: [
              ['Cookie Fungsional', 'mh_locale, mh_region', 'Menyimpan pilihan bahasa (EN/ID) dan wilayah katalog legal.', '12 bulan (dapat dihapus kapan saja)'],
              ['Cookie Sesi Admin', 'mh_admin_session (HttpOnly)', 'Otentikasi terenkripsi khusus kurator & admin resmi di /admin.', '8 jam / berakhir saat logout'],
              ['Local Storage', 'moveihub_vault_v1, playback_progress', 'Menyimpan Watchlist, Taste DNA, dan posisi lanjut nonton di perangkat Anda.', 'Persisten hingga Anda hapus di browser'],
              ['PWA Service Worker', 'Cache aset statis & artwork TMDB', 'Mempercepat pemuatan ulang & menyediakan halaman /offline. API, /admin, dan video dikecualikan.', 'Otomatis diperbarui saat rilis versi baru'],
            ],
          },
        },
        {
          id: 's5-no-adtech',
          heading: '5. Komitmen Nol Iklan & Larangan Penjualan Data',
          paragraphs: [
            'MoveiHub berkomitmen terhadap pengalaman sinema yang bersih dan bermartabat. Kami TIDAK menjual, menyewakan, atau memperdagangkan data pribadi pengguna kepada jaringan periklanan, pialang data (data brokers), atau pihak ketiga mana pun. Pemutar sinema native kami tidak menyuntikkan skrip pelacak iklan praputar (pre-roll) maupun pelacak perilaku penonton.',
          ],
          callout: {
            tone: 'gold',
            title: 'Jaminan Privasi Penonton Ruang Tayang',
            body: 'Anda dapat menjelajahi katalog, membandingkan judul, serta menonton seluruh 90 film legal di MoveiHub tanpa mendaftar akun, tanpa verifikasi kartu kredit, dan tanpa pelacakan jaringan iklan pihak ketiga.',
          },
        },
        {
          id: 's6-processors',
          heading: '6. Penyedia Infrastruktur & Katalog Metadata Pihak Ketiga',
          paragraphs: [
            'Untuk menghadirkan metadata film global yang akurat serta pengiriman video yang cepat dan stabil di berbagai negara, MoveiHub bekerja sama dengan penyedia infrastruktur terpercaya yang terikat standar keamanan industri:',
          ],
          bullets: [
            'Metadata Katalog & Ketersediaan Resmi: Data sinopsis, poster, pemeran, dan direktori penyedia streaming regional bersumber dari TMDB dan JustWatch API sesuai ketentuan atribusi non-afiliasi resmi.',
            'Hosting Aplikasi & Basis Data Terkelola: Infrastruktur komputasi serverless HTTPS dan basis data PostgreSQL terenkripsi saat transit (TLS 1.2+) maupun saat istirahat (encryption at rest).',
            'Pengiriman Media & CDN Edge: Aset video HLS/MP4 legal dan gambar poster dikirimkan melalui jaringan CDN global dengan token otorisasi sementara. Pemutaran embed rilis resmi studio (seperti kanal resmi YouTube studio) tunduk pada kebijakan privasi penyedia pemutar eksternal tersebut saat Anda memilih memutarnya.',
          ],
        },
        {
          id: 's7-retention',
          heading: '7. Jadwal Retensi & Penghapusan Data Otomatis',
          paragraphs: [
            'Kami tidak menyimpan data operasional lebih lama dari yang dibutuhkan. Prosedur pembersihan otomatis tingkat basis data (fn_run_privacy_retention_sweep) menjalankan jadwal minimalisasi berikut:',
          ],
          table: {
            caption: 'Jadwal Retensi Data MoveiHub',
            headers: ['Kategori Data', 'Periode Retensi', 'Mekanisme Penghapusan / Anonimisasi'],
            rows: [
              ['Hash Sesi Pemutaran Anonim', 'Maksimal 90 hari', 'Dihapus (anonHash di-null-kan otomatis) oleh prosedur retensi berkala.'],
              ['Log Telemetri Latensi Operasional', 'Maksimal 180 hari', 'Penghapusan permanen (hard delete) otomatis untuk log melebihi 180 hari.'],
              ['Draft Transaksi Tertunda (Pending)', 'Maksimal 24 jam', 'Otomatis ditandai EXPIRED jika tidak diselesaikan dalam 24 jam.'],
              ['Pengajuan Portal Kreator', 'Selama masa peninjauan & kontrak aktif', 'Dapat dihapus permanen kapan saja atas permintaan tertulis kreator.'],
              ['Log Audit Takedown Hak Cipta', '5 tahun (kewajiban pembuktian hukum)', 'Disimpan terbatas untuk kepatuhan hukum & audit kepatuhan hak cipta.'],
            ],
          },
        },
        {
          id: 's8-security',
          heading: '8. Pengamanan Teknis & Organisasional',
          paragraphs: [
            'Kami menerapkan lapisan pertahanan berlapis (Defense-in-Depth) guna melindungi integritas sistem dan data pengguna:',
          ],
          bullets: [
            'Enkripsi penuh HTTPS/TLS pada seluruh jalur komunikasi klien, API, CDN media, dan basis data.',
            'Header pertahanan HTTP ketat (X-Content-Type-Options: nosniff, Referrer-Policy: strict-origin-when-cross-origin, pencegahan kebocoran header server internal).',
            'Penandatanganan token stream berbasis HMAC-SHA256 / Path Token V2 berbatas waktu serta perbandingan kriptografis constant-time.',
            'Pembatasan laju permintaan (rate limiting), validasi skema runtime ketat (Zod) di seluruh gerbang API, serta isolasi Row-Level Security (RLS) pada tabel data pengguna di PostgreSQL.',
          ],
        },
        {
          id: 's9-rights',
          heading: '9. Hak Subjek Data Pribadi Anda',
          paragraphs: [
            'Berdasarkan UU PDP No. 27/2022, GDPR, dan CCPA, Anda berhak penuh atas data pribadi Anda yang diproses oleh MoveiHub:',
          ],
          bullets: [
            'Hak Akses & Salinan Data: Meminta konfirmasi dan salinan terstruktur atas data pribadi Anda (misalnya data pengajuan Portal Kreator).',
            'Hak Perbaikan (Rectification): Memperbarui atau melengkapi informasi kontak atau metadata kreator yang tidak akurat.',
            'Hak Penghapusan (Right to Erasure): Meminta penghapusan permanen data pribadi Anda dari sistem kami (dan untuk data Vault lokal, Anda dapat menghapusnya seketika dari browser Anda).',
            'Hak Pembatasan, Keberatan & Penarikan Persetujuan: Menarik persetujuan pemrosesan atau menolak pemrosesan tertentu tanpa mengurangi akses terhadap konten publik gratis.',
            'Hak Portabilitas Data: Meminta ekspor data dalam format mesin yang umum dibaca (JSON).',
          ],
        },
        {
          id: 's10-children',
          heading: '10. Perlindungan Anak di Bawah Umur',
          paragraphs: [
            'MoveiHub merupakan platform direktori sinema umum dan tidak ditujukan untuk mengumpulkan data pribadi secara sadar dari anak di bawah usia 13 tahun (atau di bawah usia persetujuan digital sesuai UU PDP Indonesia tanpa persetujuan orang tua/wali). Apabila Anda adalah orang tua atau wali yang mengetahui seorang anak telah mengirimkan data pribadi melalui Portal Kreator tanpa izin, segera hubungi kami agar kami dapat menghapus data tersebut secara permanen.',
          ],
        },
        {
          id: 's11-updates',
          heading: '11. Perubahan Kebijakan Privasi',
          paragraphs: [
            'Kami dapat memperbarui Kebijakan Privasi ini dari waktu ke waktu untuk mencerminkan peluncuran fitur baru, peningkatan keamanan, atau perubahan peraturan perundang-undangan. Setiap pembaruan material akan ditandai dengan pembaruan nomor versi dan tanggal berlaku efektif pada bagian atas halaman ini.',
          ],
        },
      ],
      contactCard: {
        title: 'Petugas Perlindungan Data & Korespondensi Privasi',
        body: 'Untuk mengajukan permintaan akses, koreksi, ekspor, atau penghapusan data pribadi berdasarkan UU PDP No. 27/2022 maupun GDPR, hubungi tim kepatuhan privasi MoveiHub.',
        emailLabel: 'Email Tim Privasi',
        email: 'nawfalirfan052@gmail.com',
        slaNote: 'SLA Konfirmasi Penerimaan: Maksimal 72 jam kerja · Penyelesaian Permintaan: Maksimal 14 hari kerja.',
      },
    };
  }

  return {
    slug: 'privacy',
    eyebrow: 'Privacy Governance & Personal Data Protection',
    title: 'Privacy Policy',
    subtitle:
      'Complete transparency on how MoveiHub collects, minimizes, locally stores, secures, and deletes data across desktop web, mobile browsers, and our installable Progressive Web App (PWA).',
    effectiveDate: 'Effective Date: December 22, 2026',
    version: 'Version 3.0 (Global, UU PDP & GDPR)',
    jurisdiction: 'Aligned with Indonesian PDP Law No. 27/2022, EU/UK GDPR & CCPA',
    executiveSummaryTitle: 'MoveiHub Privacy Executive Summary',
    executiveSummary:
      'MoveiHub is architected on Privacy-by-Design and Local-First principles: your Cinema Vault, Taste DNA, and Continue Watching progress remain on your own device with zero account requirement. We never sell personal data, never embed third-party ad-tech trackers, and enforce automated database retention sweeps across operational records.',
    highlights: [
      { label: 'Storage Architecture', value: 'Local-First (No Account Needed)' },
      { label: 'Ad-Tech Tracking', value: '0% Trackers & Zero Data Sales' },
      { label: 'Regulatory Alignment', value: 'UU PDP 27/2022 · GDPR · CCPA' },
      { label: 'Data Request SLA', value: 'Acknowledged <= 72 Hours' },
    ],
    sections: [
      {
        id: 's1-controller',
        heading: '1. Scope & Data Controller',
        paragraphs: [
          'This Privacy Policy governs all digital services operated under MoveiHub, including our primary web application (https://moveihub.vercel.app), installable Progressive Web App (PWA), Legal Screening Room (/watch), Compare Studio (/compare), MoveiBot Cinema Concierge (/ai), Creator Portal (/creators), and public API documentation.',
          'The Data Controller responsible for the processing activities described herein is the MoveiHub Platform Operations Team (xFalzz Digital Cinema Platform). All privacy inquiries and statutory data subject requests may be directed to nawfalirfan052@gmail.com.',
        ],
      },
      {
        id: 's2-data-categories',
        heading: '2. Categories of Information We Process',
        paragraphs: [
          'MoveiHub adheres strictly to data minimization: we process only the narrow set of operational inputs required to deliver accurate global film intelligence and zero-ad legal streaming.',
        ],
        bullets: [
          'Region & Locale Preferences (Functional Cookies): ISO-3166 country codes (e.g., ID, SG, US, GB, JP, KR, AU) and interface language (EN/ID) to personalize legal streaming provider availability.',
          'Cinema Vault, Taste DNA & Resume Progress (On-Device Local Storage): Watchlists, favorite marks, personal ratings, and playback resume timestamps are stored locally in your browser storage under your direct control.',
          'MoveiBot Concierge Prompts (Ephemeral Processing): Cinema discovery queries submitted to MoveiBot are processed in real time to return curated recommendations and legal availability. We never build advertising profiles from your prompts and retain only anonymized operational latency metrics.',
          'Creator Portal Submissions (/creators): When independent filmmakers or studios submit legal works for curation, we process studio name, creator contact email, screener URL, synopsis, license preference, and rights declaration records.',
          'Authorized Admin Sessions (/admin): Internal editorial CMS access is strictly restricted to allowlisted administrator identities backed by server-verified passcodes and cryptographically signed HttpOnly session cookies.',
          'Edge Network & Security Signals: Transient IP addresses processed at our edge layer are used strictly for territorial geo-fencing compliance, rate-limit abuse protection, and one-way anonymized playback session hashing.',
        ],
      },
      {
        id: 's3-legal-basis',
        heading: '3. Lawful Bases for Processing (UU PDP & GDPR)',
        paragraphs: [
          'Pursuant to Article 20 of Indonesian Law No. 27 of 2022 on Personal Data Protection (UU PDP) and Article 6 of the EU/UK General Data Protection Regulation (GDPR), MoveiHub relies on the following lawful bases:',
        ],
        bullets: [
          'Explicit Consent: Voluntary Creator Portal submissions, PWA installation, and user-selected regional/language preferences.',
          'Performance of Requested Service: Authorizing time-limited zero-ad stream playback tokens, serving regional watch directories, and answering interactive MoveiBot queries.',
          'Legitimate Interests: Protecting platform availability against DDoS, automated scraping, prompt injection, and enforcing territorial film licensing boundaries.',
          'Legal Obligation: Processing and logging verified Copyright Notice-and-Takedown claims under Indonesian Copyright Law No. 28/2014 and the U.S. DMCA.',
        ],
      },
      {
        id: 's4-storage-matrix',
        heading: '4. Cookies, Local Storage & PWA Service Worker Inventory',
        paragraphs: [
          'MoveiHub deploys zero third-party advertising cookies, zero cross-site behavioral pixels, and zero browser fingerprinting scripts. The table below documents every storage layer we use:',
        ],
        table: {
          caption: 'MoveiHub Client & Server Storage Inventory',
          headers: ['Mechanism', 'Identifier / Scope', 'Functional Purpose', 'Duration'],
          rows: [
            ['Functional Cookies', 'mh_locale, mh_region', 'Persists selected language (EN/ID) and legal watch region.', '12 months (user-clearable anytime)'],
            ['Admin Session Cookie', 'mh_admin_session (HttpOnly)', 'Authenticated editorial access strictly for allowlisted admins on /admin.', '8 hours or until sign-out'],
            ['Browser Local Storage', 'moveihub_vault_v1, playback_progress', 'Stores personal Watchlist, Taste DNA, and playback resume position on device.', 'Persistent until cleared in browser'],
            ['PWA Service Worker', 'Static shell & TMDB artwork cache', 'Accelerates repeat loads and powers /offline fallback. Strictly bypasses /api/*, /admin, and video streams.', 'Auto-refreshed on app release'],
          ],
        },
      },
      {
        id: 's5-no-adtech',
        heading: '5. Zero-Ad Commitment & Prohibition on Data Sales',
        paragraphs: [
          'MoveiHub operates on an uncompromising zero-ad screening commitment. We do NOT sell, rent, share, or broker personal information to ad networks, data brokers, or cross-context behavioral advertisers (as defined under CCPA/CPRA). Our native cinema player executes zero third-party ad-tag scripts.',
        ],
        callout: {
          tone: 'gold',
          title: 'Viewer Privacy Guarantee',
          body: 'You may discover titles, compare dossiers, and stream all 90 verified legal films on MoveiHub without creating an account, without entering payment details, and without third-party advertising surveillance.',
        },
      },
      {
        id: 's6-processors',
        heading: '6. Infrastructure Providers & Metadata Disclosures',
        paragraphs: [
          'To deliver fast global catalog intelligence and smooth playback across regions, MoveiHub relies on carefully vetted infrastructure and metadata partners bound by strict security commitments:',
        ],
        bullets: [
          'Global Cinema Metadata: Film, series, cast, and regional streaming provider availability metadata are sourced via TMDB and JustWatch under non-affiliated attribution standards.',
          'Cloud Hosting & Managed PostgreSQL: Serverless HTTPS application delivery and encrypted-at-rest managed PostgreSQL storage with strict least-privilege access.',
          'Edge Media Delivery: Verified direct MP4/HLS streams and artwork are delivered via global edge networks using expiring authorization tokens. When you choose to play an official studio-hosted YouTube release, that external player is governed by the external host’s own privacy terms.',
        ],
      },
      {
        id: 's7-retention',
        heading: '7. Data Retention & Automated Minimization Schedule',
        paragraphs: [
          'We enforce strict automated retention limits via scheduled PostgreSQL minimization procedures (fn_run_privacy_retention_sweep) so operational records never accumulate indefinitely:',
        ],
        table: {
          caption: 'Automated Data Retention Schedule',
          headers: ['Data Category', 'Maximum Retention', 'Deletion / Anonymization Control'],
          rows: [
            ['Anonymous Playback Session Hashes', '90 days maximum', 'Automatically scrubbed (anonHash nullified) by periodic retention sweep.'],
            ['Operational Latency Telemetry', '180 days maximum', 'Automatically hard-deleted once older than 180 days.'],
            ['Unpaid Pending Checkout Drafts', '24 hours maximum', 'Automatically transitioned to EXPIRED after 24 hours.'],
            ['Creator Portal Submissions', 'Duration of review / active license', 'Permanently erasable upon written creator request.'],
            ['Copyright Takedown Audit Logs', '5 years (statutory defense)', 'Retained solely for legal compliance and rights-holder verification.'],
          ],
        },
      },
      {
        id: 's8-security',
        heading: '8. Technical & Organizational Security Safeguards',
        paragraphs: [
          'MoveiHub employs layered Defense-in-Depth controls engineered to protect platform integrity and user privacy:',
        ],
        bullets: [
          'End-to-end HTTPS/TLS encryption across all web routes, API endpoints, media CDN edges, and database connections.',
          'Hardened HTTP response headers (X-Content-Type-Options: nosniff, Referrer-Policy: strict-origin-when-cross-origin, zero server-vendor header leakage).',
          'Time-bounded HMAC-SHA256 / Bunny Path Token V2 stream authorization using constant-time cryptographic verification.',
          'Runtime Zod schema validation on every API boundary, sharded rate limiting, and PostgreSQL Row-Level Security (RLS) policies on user-scoped tables.',
        ],
      },
      {
        id: 's9-rights',
        heading: '9. Your Privacy Rights & How to Exercise Them',
        paragraphs: [
          'Under Indonesian UU PDP No. 27/2022, EU/UK GDPR, and California CCPA/CPRA, you hold enforceable rights regarding any personal data we process:',
        ],
        bullets: [
          'Right of Access & Portability: Request confirmation and a machine-readable JSON copy of personal data associated with your correspondence or Creator Portal submission.',
          'Right to Rectification: Request prompt correction of inaccurate creator, attribution, or contact records.',
          'Right to Erasure: Request permanent deletion of personal records held on our servers (on-device Vault data may be cleared instantly in your browser settings).',
          'Right to Restrict, Object & Withdraw Consent: Withdraw consent or object to non-essential processing without losing access to public free screenings.',
        ],
      },
      {
        id: 's10-children',
        heading: '10. Children’s Privacy',
        paragraphs: [
          'MoveiHub is a general-audience cinema intelligence platform and does not knowingly collect personal data from children under 13 years of age (or under 18 without verifiable parental/guardian consent where mandated by Indonesian UU PDP). If you believe a minor has submitted personal information via our Creator Portal without authorization, contact us immediately for permanent removal.',
        ],
      },
      {
        id: 's11-updates',
        heading: '11. Amendments to This Policy',
        paragraphs: [
          'We may revise this Privacy Policy periodically to reflect architectural enhancements, newly launched features, or evolving legal requirements. Material revisions will always be reflected by an updated version number and effective date at the top of this page.',
        ],
      },
    ],
    contactCard: {
      title: 'Data Protection Officer & Privacy Desk',
      body: 'To exercise your access, rectification, portability, or erasure rights under UU PDP No. 27/2022, GDPR, or CCPA, contact the MoveiHub Privacy Compliance Desk directly.',
      emailLabel: 'Email Privacy Desk',
      email: 'nawfalirfan052@gmail.com',
      slaNote: 'Acknowledgment SLA: Within 72 business hours · Resolution Window: Within 14 business days.',
    },
  };
}
