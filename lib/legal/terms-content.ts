import type { Locale } from '@/lib/i18n/dictionaries';
import type { LegalDocumentData } from '@/components/legal/LegalDocumentShell';

export function getTermsDocument(locale: Locale): LegalDocumentData {
  if (locale === 'id') {
    return {
      slug: 'terms',
      eyebrow: 'Perjanjian Penggunaan Platform & Layanan Digital',
      title: 'Ketentuan Layanan',
      subtitle:
        'Aturan hukum yang mengatur penggunaan platform kecerdasan sinema MoveiHub, Ruang Tayang Legal 0% Iklan, MoveiBot Concierge, Portal Kreator, serta SDK & CLI pengembang.',
      effectiveDate: 'Berlaku Efektif: 22 Desember 2026',
      version: 'Versi 3.0 (Platform Global & Kreator)',
      jurisdiction: 'Hukum Republik Indonesia & Praktik Standar OTT Internasional',
      executiveSummaryTitle: 'Intisari Ketentuan Layanan MoveiHub',
      executiveSummary:
        'Dengan mengakses MoveiHub, Anda setuju menggunakan layanan penemuan film, Ruang Tayang legal, MoveiBot, dan API publik secara sah, etis, dan non-destruktif. MoveiHub berkomitmen 100% bebas bajakan dan 0% iklan, menghormati hak cipta kreator, serta menyediakan kerangka kemitraan non-eksklusif 70/30 yang transparan bagi sineas independen.',
      highlights: [
        { label: 'Status Katalog Tayang', value: '100% Legal & Bebas Iklan' },
        { label: 'Bagi Hasil Kreator', value: '70% Kreator / 30% Platform' },
        { label: 'Lisensi SDK & CLI', value: 'Open-Source MIT License' },
        { label: 'Yurisdiksi Hukum', value: 'Republik Indonesia' },
      ],
      sections: [
        {
          id: 't1-acceptance',
          heading: '1. Penerimaan Ketentuan & Kelayakan Pengguna',
          paragraphs: [
            'Ketentuan Layanan ini ("Ketentuan") merupakan perjanjian yang mengikat secara hukum antara Anda ("Pengguna" atau "Kreator") dan Pengelola Platform MoveiHub terkait akses serta penggunaan situs web https://moveihub.vercel.app, aplikasi PWA MoveiHub, API publik, serta paket perangkat lunak resmi kami.',
            'Dengan mengakses, menelusuri, memutar film, atau mengajukan karya melalui Portal Kreator, Anda menyatakan telah membaca, memahami, dan menyetujui untuk terikat oleh Ketentuan ini serta Kebijakan Privasi dan Kebijakan Hak Cipta kami. Pengguna di bawah usia dewasa menurut hukum setempat wajib memperoleh pengawasan orang tua atau wali yang sah.',
          ],
        },
        {
          id: 't2-scope',
          heading: '2. Ruang Lingkup Layanan MoveiHub',
          paragraphs: [
            'MoveiHub menyediakan ekosistem layanan sinema digital terpadu yang terdiri atas:',
          ],
          bullets: [
            'Global Cinema Intelligence & Studio Perbandingan (/movies, /tv-shows, /discover, /compare): Katalog metadata film, serial TV, profil sineas, analisis ROI box office, dan panduan penyedia streaming legal lintas wilayah.',
            'Ruang Tayang Legal 0% Iklan (/watch): Pemutaran film penuh yang telah terverifikasi secara hukum melalui pemutar sinema native kami (direct MP4/HLS) maupun rilis gratis resmi kanal studio.',
            'Vault & Taste DNA (/watchlist): Pengelolaan daftar tontonan pribadi berbasis penyimpanan lokal perangkat untuk analitik preferensi genre dan rekomendasi terkurasi.',
            'MoveiBot Cinema Concierge (/ai): Asisten kurasi sinema interaktif untuk pencarian berbasis suasana (mood), perbandingan film, dan penelusuran jalur tontonan resmi.',
            'Portal Kreator (/creators) & Paket Pengembang: Jalur pengajuan distribusi legal bagi sineas independen serta paket @xfalzz/moveihub-sdk dan @xfalzz/moveihub-cli berlisensi MIT.',
          ],
        },
        {
          id: 't3-legal-streaming',
          heading: '3. Komitmen Penayangan 100% Legal & Bebas Iklan',
          paragraphs: [
            'MoveiHub secara tegas melarang penayangan, tautan, maupun distribusi konten bajakan. Seluruh karya yang diputar di Ruang Tayang MoveiHub tunduk pada verifikasi hak cipta empat tingkat (Domain Publik, Creative Commons, Rilis Resmi Gratis Studio, atau Perjanjian Lisensi Langsung Kreator).',
            'Khusus karya berlisensi Creative Commons Non-Komersial (CC BY-NC-SA), sistem server dan basis data kami mengunci status penayangan secara permanen pada kanal GRATIS tanpa iklan, tanpa langganan berbayar, dan tanpa paywall TVOD.',
          ],
        },
        {
          id: 't4-ip-attribution',
          heading: '4. Kekayaan Intelektual & Atribusi Metadata',
          paragraphs: [
            'Seluruh elemen identitas merek MoveiHub—termasuk monogram "M", desain antarmuka Noir Celluloid & Projector Gold, kode sumber aplikasi inti, kurasi editorial, serta struktur basis data—dilindungi oleh hukum hak cipta dan kekayaan intelektual yang berlaku.',
          ],
          bullets: [
            'Atribusi TMDB & JustWatch: Metadata film, serial, poster, dan ketersediaan layanan OTT regional disediakan menggunakan API TMDB dan data JustWatch. MoveiHub beroperasi secara independen dan tidak disponsori, didukung, maupun disertifikasi oleh TMDB atau JustWatch.',
            'Hak Cipta Film di Ruang Tayang: Hak cipta atas setiap film tetap dimiliki sepenuhnya oleh kreator, rumah produksi, atau pemegang hak aslinya (atau berada dalam Domain Publik sesuai status lisensinya).',
            'Paket Pengembang Open-Source: Pustaka @xfalzz/moveihub-sdk dan @xfalzz/moveihub-cli didistribusikan di bawah Lisensi MIT sesuai berkas LICENSE pada repositori resmi kami.',
          ],
        },
        {
          id: 't5-acceptable-use',
          heading: '5. Penggunaan yang Diizinkan & Perilaku yang Dilarang',
          paragraphs: [
            'Anda diberikan lisensi terbatas, non-eksklusif, dan dapat dicabut untuk mengakses MoveiHub bagi keperluan pribadi dan non-komersial (kecuali untuk integrasi resmi yang diizinkan melalui dokumentasi API/SDK kami). Anda dilarang keras untuk:',
          ],
          bullets: [
            'Melakukan scraping otomatis berlebihan, DDoS, atau melampaui batas laju permintaan (rate limit) API yang dapat mengganggu stabilitas layanan bagi pengguna lain.',
            'Merekayasa balik, memanipulasi, membagikan secara massal, atau melewati mekanisme token otorisasi stream bertanda tangan (Path Token V2 / HMAC) serta pembatasan wilayah (geo-fencing).',
            'Melakukan upaya serangan prompt injection, jailbreak, ekstraksi konfigurasi internal, atau penyalahgunaan MoveiBot Concierge untuk meminta tautan konten ilegal/bajakan.',
            'Mengunggah, mengajukan melalui Portal Kreator, atau mempromosikan materi yang melanggar hak cipta pihak ketiga, memuat malware, ujaran kebencian, atau melanggar hukum yang berlaku.',
          ],
        },
        {
          id: 't6-moveibot',
          heading: '6. Ketentuan & Penafian MoveiBot Cinema Concierge',
          paragraphs: [
            'MoveiBot dirancang sebagai asisten kurasi editorial dan referensi sinema. Meskipun kami menerapkan pagar pengaman ketat serta integrasi data katalog real-time, keluaran MoveiBot bersifat informatif semata dan tidak merupakan nasihat hukum, finansial, maupun jaminan mutlak atas jadwal tayang atau harga langganan penyedia OTT pihak ketiga yang dapat berubah sewaktu-waktu.',
          ],
        },
        {
          id: 't7-creators',
          heading: '7. Ketentuan Portal Kreator & Kerangka Bagi Hasil 70/30',
          paragraphs: [
            'Sineas independen, rumah produksi, dan distributor yang mengajukan karya melalui Portal Kreator (/creators) tunduk pada prinsip kemitraan yang adil dan transparan:',
          ],
          table: {
            caption: 'Ringkasan Kerangka Kemitraan Kreator MoveiHub',
            headers: ['Aspek Kemitraan', 'Ketentuan Standar MoveiHub'],
            rows: [
              ['Sifat Lisensi', 'Non-Eksklusif (Kreator bebas menayangkan karya di festival atau platform lain).'],
              ['Jaminan Hak (Chain of Title)', 'Kreator menjamin memiliki seluruh hak atas visual, naskah, dan lisensi musik dalam karya.'],
              ['Model Bagi Hasil TVOD', '70% Pendapatan Bersih untuk Pemegang Hak / 30% untuk Infrastruktur & Operasional MoveiHub (perhitungan integer minor-unit presisi tanpa pembulatan merugikan).'],
              ['Pengakhiran & Takedown', 'Kreator dapat menarik lisensi distribusi sesuai pemberitahuan tertulis dalam perjanjian distribusi resmi.'],
            ],
          },
        },
        {
          id: 't8-pwa',
          heading: '8. Penggunaan PWA & Fitur Luring (Offline)',
          paragraphs: [
            'MoveiHub menyediakan kemampuan pemasangan Progressive Web App (PWA) dengan dukungan halaman luring (/offline) dan caching artwork antarmuka. Pemutaran video penuh, pencarian real-time, serta MoveiBot tetap memerlukan koneksi internet aktif. Anda dapat mencopot pemasangan PWA atau menghapus cache Service Worker kapan saja melalui pengaturan perangkat Anda.',
          ],
        },
        {
          id: 't9-third-party',
          heading: '9. Tautan Eksternal & Penyedia Streaming Pihak Ketiga',
          paragraphs: [
            'Halaman detail film dan direktori Watch Hub menampilkan tautan resmi menuju penyedia layanan streaming berlisensi (seperti Netflix, Disney+, Prime Video, Vidio, Apple TV, dan mitra resmi lainnya). Transaksi langganan, harga, serta ketersediaan konten pada platform eksternal tersebut sepenuhnya berada di bawah syarat dan tanggung jawab penyedia pihak ketiga terkait.',
          ],
        },
        {
          id: 't10-availability',
          heading: '10. Ketersediaan Layanan & Perubahan Platform',
          paragraphs: [
            'Kami berupaya menjaga ketersediaan tinggi dan performa optimal, namun MoveiHub berhak melakukan pemeliharaan terjadwal, pembaruan fitur, penyesuaian katalog sesuai masa berlaku lisensi wilayah, atau penonaktifan sementara sebagian layanan apabila diperlukan demi keamanan dan kepatuhan hukum.',
          ],
        },
        {
          id: 't11-liability',
          heading: '11. Penafian Jaminan & Batasan Tanggung Jawab',
          paragraphs: [
            'Sejauh diizinkan oleh hukum yang berlaku, MoveiHub disediakan sebagaimana adanya ("as is") dan sebagaimana tersedia ("as available") tanpa jaminan tersirat mengenai kelangsungan tanpa gangguan atau kesesuaian untuk tujuan komersial tertentu. MoveiHub tidak bertanggung jawab atas kerugian tidak langsung, insidental, kehilangan keuntungan, atau gangguan yang timbul dari jaringan pihak ketiga maupun penggunaan layanan di luar Ketentuan ini.',
          ],
        },
        {
          id: 't12-governing-law',
          heading: '12. Hukum yang Berlaku & Penyelesaian Sengketa',
          paragraphs: [
            'Ketentuan Layanan ini diatur dan ditafsirkan berdasarkan hukum Negara Kesatuan Republik Indonesia tanpa mengesampingkan perlindungan hukum konsumen wajib di yurisdiksi tempat tinggal Pengguna. Setiap perselisihan yang timbul akan diupayakan terlebih dahulu melalui musyawarah itikad baik tertulis selama 30 hari kalender sebelum ditempuh jalur penyelesaian sengketa sesuai peraturan perundang-undangan yang berlaku.',
          ],
        },
      ],
      contactCard: {
        title: 'Korespondensi Hukum & Kemitraan Platform',
        body: 'Untuk pertanyaan terkait Ketentuan Layanan, integrasi API/SDK komersial, atau perjanjian distribusi kreator, silakan hubungi tim legal MoveiHub.',
        emailLabel: 'Hubungi Tim Legal',
        email: 'nawfalirfan052@gmail.com',
        slaNote: 'Jam Operasional Korespondensi: Senin–Jumat (UTC+7) · Respons awal <= 3 hari kerja.',
      },
    };
  }

  return {
    slug: 'terms',
    eyebrow: 'Platform Terms of Use & Creator Agreement',
    title: 'Terms of Service',
    subtitle:
      'Binding legal terms governing your use of MoveiHub cinema intelligence, the 100% legal Zero-Ad Screening Room, MoveiBot Concierge, Creator Portal, and official developer SDK & CLI packages.',
    effectiveDate: 'Effective Date: December 22, 2026',
    version: 'Version 3.0 (Global Platform & Creator Terms)',
    jurisdiction: 'Laws of the Republic of Indonesia & International OTT Standards',
    executiveSummaryTitle: 'Terms of Service Executive Summary',
    executiveSummary:
      'By accessing MoveiHub, you agree to use our cinema discovery tools, legal Screening Room, MoveiBot Concierge, and public APIs lawfully and responsibly. MoveiHub operates on a strict 100% legal, zero-ad foundation, enforces non-commercial Creative Commons locks at the server layer, and offers independent filmmakers transparent 70/30 non-exclusive distribution terms.',
    highlights: [
      { label: 'Screening Standard', value: '100% Legal & Zero-Ad' },
      { label: 'Creator TVOD Split', value: '70% Creator / 30% Platform' },
      { label: 'Developer SDK & CLI', value: 'MIT Open-Source License' },
      { label: 'Governing Law', value: 'Republic of Indonesia' },
    ],
    sections: [
      {
        id: 't1-acceptance',
        heading: '1. Acceptance of Terms & Eligibility',
        paragraphs: [
          'These Terms of Service ("Terms") form a legally binding agreement between you ("User" or "Creator") and the MoveiHub Platform Operations Team governing your access to https://moveihub.vercel.app, the installable MoveiHub Progressive Web App (PWA), public HTTP APIs, and published software packages.',
          'By browsing, streaming, querying MoveiBot, or submitting a motion picture through the Creator Portal, you confirm that you have read, understood, and agreed to these Terms alongside our Privacy Policy and Copyright Compliance Policy. Users below the age of digital majority must access the platform under verifiable parental or guardian supervision.',
        ],
      },
      {
        id: 't2-scope',
        heading: '2. Scope of the MoveiHub Platform',
        paragraphs: [
          'MoveiHub delivers an integrated suite of lawful global cinema capabilities:',
        ],
        bullets: [
          'Global Cinema Intelligence & Compare Studio (/movies, /tv-shows, /discover, /compare): Real-time film and television metadata, box-office ROI analysis, crew profiles, and regional legal watch directories.',
          'Zero-Ad Legal Screening Room (/watch): Full-length legally cleared cinema played through our custom Native Cinema Player (direct MP4/HLS) or verified official free studio releases.',
          'Personal Vault & Taste DNA (/watchlist): Privacy-first, on-device watchlists and genre affinity analytics.',
          'MoveiBot Cinema Concierge (/ai): Curatorial assistant for mood-driven discovery, title comparisons, and lawful watch guidance.',
          'Creator Portal (/creators) & Developer Packages: Non-exclusive independent film intake plus open-source @xfalzz/moveihub-sdk and @xfalzz/moveihub-cli packages.',
        ],
      },
      {
        id: 't3-legal-streaming',
        heading: '3. 100% Legal & Zero-Ad Streaming Guarantee',
        paragraphs: [
          'MoveiHub strictly prohibits unauthorized or pirated motion pictures. Every film available in the MoveiHub Screening Room is verified under one of four lawful distribution tracks: Public Domain, Creative Commons open licenses, official free studio releases, or signed direct non-exclusive filmmaker agreements.',
          'Titles distributed under Creative Commons Attribution-NonCommercial-ShareAlike (CC BY-NC-SA) are hard-locked at both our API authorization and PostgreSQL trigger layers to remain permanently free-tier only, with zero advertisements and zero paywalls.',
        ],
      },
      {
        id: 't4-ip-attribution',
        heading: '4. Intellectual Property & Metadata Attribution',
        paragraphs: [
          'All MoveiHub brand assets—including the bespoke MoveiHub "M" monogram, Noir Celluloid & Projector Gold design system, editorial curation notes, and proprietary platform code—remain protected under applicable copyright and trademark laws.',
        ],
        bullets: [
          'TMDB & JustWatch Attribution: Film, series, cast, and regional streaming availability data are provided via TMDB API and JustWatch. MoveiHub operates independently and is neither endorsed nor certified by TMDB or JustWatch.',
          'Screening Room Film Rights: Full copyright in every licensed motion picture remains with its respective filmmaker, studio, or rights holder (or in the Public Domain as denoted on the title page).',
          'Open-Source Developer Packages: @xfalzz/moveihub-sdk and @xfalzz/moveihub-cli are released under the MIT License as documented in our official repository.',
        ],
      },
      {
        id: 't5-acceptable-use',
        heading: '5. Permitted Use & Prohibited Conduct',
        paragraphs: [
          'MoveiHub grants you a limited, revocable, non-exclusive license to use the platform for personal, editorial, or authorized developer purposes. You expressly agree NOT to:',
        ],
        bullets: [
          'Conduct abusive automated scraping, denial-of-service floods, or circumvent platform rate limits.',
          'Tamper with, redistribute, reverse-engineer, or bypass expiring signed stream authorization URLs (Path Token V2 / HMAC) or territorial geo-fencing restrictions.',
          'Attempt prompt-injection attacks, system-instruction extraction, or misuse MoveiBot Concierge to solicit pirated or infringing media sources.',
          'Submit fraudulent rights declarations, copyrighted material without chain-of-title authority, malware, or unlawful content through the Creator Portal.',
        ],
      },
      {
        id: 't6-moveibot',
        heading: '6. MoveiBot Cinema Concierge Terms & Disclaimer',
        paragraphs: [
          'MoveiBot provides curatorial and informational cinema guidance grounded in live catalog lookups. While engineered with strict safety guardrails, MoveiBot outputs are provided for informational discovery only and do not constitute legal advice, financial advice, or a binding guarantee of real-time subscription pricing on external third-party OTT services.',
        ],
      },
      {
        id: 't7-creators',
        heading: '7. Creator Portal Submissions & 70/30 Revenue Framework',
        paragraphs: [
          'Filmmakers, production houses, and distributors submitting works through /creators agree to our transparent, filmmaker-first licensing framework:',
        ],
        table: {
          caption: 'MoveiHub Creator Distribution Framework',
          headers: ['Term Dimension', 'Standard MoveiHub Policy'],
          rows: [
            ['Exclusivity', 'Non-Exclusive — creators retain full freedom to screen at festivals or distribute elsewhere.'],
            ['Chain-of-Title Warranty', 'Creator warrants full clearance of all picture, screenplay, likeness, and music synchronization rights.'],
            ['TVOD Net Revenue Split', '70% Rights Holder / 30% MoveiHub Platform (reconciled in exact integer minor units with zero float rounding loss).'],
            ['Withdrawal & Takedown', 'Creators may terminate distribution pursuant to written notice terms in the executed license schedule.'],
          ],
        },
      },
      {
        id: 't8-pwa',
        heading: '8. Progressive Web App (PWA) & Offline Caching',
        paragraphs: [
          'Installing MoveiHub as a PWA caches core interface shells and selected artwork locally to support instant launches and graceful /offline fallback pages. Full video streaming, live TMDB queries, and MoveiBot Concierge require an active internet connection. You may uninstall the PWA or clear cached site data at any time through your OS or browser settings.',
        ],
      },
      {
        id: 't9-third-party',
        heading: '9. Third-Party Links & External Streaming Services',
        paragraphs: [
          'MoveiHub links users to official third-party streaming platforms (such as Netflix, Disney+, Prime Video, Apple TV, Vidio, and regional partners). Any subscription, rental, or purchase completed on an external service is strictly between you and that provider under their respective terms and privacy policies.',
        ],
      },
      {
        id: 't10-availability',
        heading: '10. Service Availability & Catalog Modifications',
        paragraphs: [
          'MoveiHub strives for continuous high availability, yet reserves the right to perform scheduled maintenance, ship feature upgrades, adjust territorial catalog availability upon license expiration, or suspend features where required for security or legal compliance.',
        ],
      },
      {
        id: 't11-liability',
        heading: '11. Disclaimer of Warranties & Limitation of Liability',
        paragraphs: [
          'To the fullest extent permitted by applicable law, MoveiHub is provided on an "AS IS" and "AS AVAILABLE" basis without express or implied warranties of uninterrupted availability or fitness for a particular commercial purpose. MoveiHub shall not be liable for indirect, incidental, special, or consequential damages resulting from third-party network failures, external provider changes, or unauthorized misuse of the platform.',
        ],
      },
      {
        id: 't12-governing-law',
        heading: '12. Governing Law & Dispute Resolution',
        paragraphs: [
          'These Terms are governed by and construed in accordance with the laws of the Republic of Indonesia, without depriving consumers of mandatory statutory protections in their home jurisdiction. Prior to formal legal action, both parties agree to attempt good-faith written resolution over a 30-calendar-day consultation period.',
        ],
      },
    ],
    contactCard: {
      title: 'Legal Counsel & Platform Partnerships',
      body: 'For inquiries regarding these Terms of Service, commercial API/SDK licensing, or independent film distribution agreements, contact the MoveiHub Legal Desk.',
      emailLabel: 'Contact Legal Desk',
      email: 'nawfalirfan052@gmail.com',
      slaNote: 'Business Hours: Monday–Friday (UTC+7) · Initial response within 3 business days.',
    },
  };
}
