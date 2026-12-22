import type { Locale } from '@/lib/i18n/dictionaries';
import type { LegalDocumentData } from '@/components/legal/LegalDocumentShell';

export function getCopyrightDocument(locale: Locale): LegalDocumentData {
  if (locale === 'id') {
    return {
      slug: 'copyright',
      eyebrow: 'Tata Kelola Hak Cipta, Lisensi & Kepatuhan OTT',
      title: 'Kebijakan Hak Cipta & Notice-and-Takedown',
      subtitle:
        'Standar verifikasi hukum empat tingkat MoveiHub, isolasi teknis lisensi Non-Komersial (CC BY-NC-SA), prosedur Notice-and-Takedown SLA 24 jam, serta mekanisme Counter-Notice resmi.',
      effectiveDate: 'Berlaku Efektif: 22 Desember 2026',
      version: 'Versi 3.0 (UU Hak Cipta & DMCA)',
      jurisdiction: 'Selaras dengan UU No. 28/2014 (Hak Cipta RI) & DMCA 17 U.S.C. § 512',
      executiveSummaryTitle: 'Komitmen Anti-Pembajakan & Kepatuhan Hak Cipta',
      executiveSummary:
        'MoveiHub menerapkan kebijakan nol toleransi terhadap pelanggaran hak cipta. Seluruh 90 film di Ruang Tayang kami melewati verifikasi jalur lisensi legal, penguncian basis data untuk lisensi non-komersial, serta jaminan penonaktifan akses (takedown) maksimal 24 jam sejak diterimanya pemberitahuan resmi yang valid dari pemegang hak cipta.',
      highlights: [
        { label: 'Kebijakan Konten', value: '100% Legal · Anti-Bajakan' },
        { label: 'SLA Takedown Darurat', value: '<= 24 Jam Kerja' },
        { label: 'Isolasi CC BY-NC-SA', value: 'Terkunci di Database & API' },
        { label: 'Audit Trail Takedown', value: 'Log Imutabel Terverifikasi' },
      ],
      sections: [
        {
          id: 'c1-mandate',
          heading: '1. Mandat Anti-Pembajakan & Penayangan 100% Legal',
          paragraphs: [
            'MoveiHub menghormati hak moral dan hak ekonomi para pembuat film, penulis skenario, komposer, rumah produksi, dan distributor di seluruh dunia. MoveiHub tidak pernah meng-host, mengindeks, atau menyediakan tautan menuju berkas bajakan, camrip, torrent ilegal, maupun re-upload tanpa izin.',
            'Setiap aset yang tayang di Ruang Tayang MoveiHub (/watch) wajib memiliki catatan lisensi eksplisit (RightsLicense) yang memuat jenis lisensi, nama pemegang hak, wilayah tayang yang diizinkan, serta tanggal berlaku lisensi sebelum dapat diterbitkan.',
          ],
        },
        {
          id: 'c2-licensing-matrix',
          heading: '2. Matriks Verifikasi Lisensi Empat Tingkat MoveiHub',
          paragraphs: [
            'Seluruh katalog Ruang Tayang MoveiHub diklasifikasikan secara ketat ke dalam kategori hak distribusi legal berikut:',
          ],
          table: {
            caption: 'Matriks Kepatuhan Lisensi & Monetisasi MoveiHub',
            headers: ['Jalur Lisensi', 'Status Komersial / Paywall', 'Atribusi Wajib', 'Contoh Implementasi'],
            rows: [
              ['1. Domain Publik (Public Domain)', 'Bebas Iklan · Gratis Native MP4/HLS', 'Kredit sutradara & tahun restorasi', 'Karya klasik terverifikasi Domain Publik (M 1931, Charade 1963, The Kid 1921, The 39 Steps 1935).'],
              ['2. Creative Commons (CC0 / CC BY / CC BY-SA)', 'Diizinkan sesuai syarat atribusi/ShareAlike', 'Wajib mencantumkan kredit pencipta & tautan lisensi', 'Blender Studio Open Movies (Sintel, Tears of Steel, Charge, Wing It!, Caminandes).'],
              ['3. Creative Commons Non-Komersial (CC BY-NC-SA)', 'TERKUNCI GRATIS PERMANEN (0% Iklan, 0% Paywall)', 'Wajib kredit penuh + penanda Non-Komersial', 'Dokumenter & karya terbuka CC BY-NC-SA khusus kanal pendidikan/publik gratis.'],
              ['4. Rilis Resmi Gratis Studio & Lisensi Langsung Kreator', 'Sesuai kontrak tertulis (Gratis Resmi atau TVOD 70/30)', 'Wajib kredit resmi rumah produksi / pemegang hak', 'Rilis resmi Sony Pictures Animation, Ravacana Films, DUST, Omeleto, Short of the Week, serta mitra Portal Kreator.'],
            ],
          },
        },
        {
          id: 'c3-nc-isolation',
          heading: '3. Penguncian Teknis Lisensi Non-Komersial (CC BY-NC-SA)',
          paragraphs: [
            'Untuk mencegah pelanggaran tidak disengaja terhadap ketentuan NonCommercial pada lisensi CC BY-NC-SA, MoveiHub tidak hanya mengandalkan pemeriksaan manual. Kami menerapkan pengamanan berlapis di tingkat kode otorisasi API maupun pemicu basis data PostgreSQL (trg_enforce_cc_nc_rights_license & trg_enforce_cc_nc_screening_asset) yang secara otomatis menolak setiap upaya menetapkan accessTier selain FREE, priceMinor > 0, atau isCommercialAllowed = TRUE pada aset CC BY-NC-SA.',
          ],
        },
        {
          id: 'c4-attribution',
          heading: '4. Standar Atribusi, Kredit & Integritas Metadata',
          paragraphs: [
            'Setiap halaman penayangan film (/watch/[slug]) menampilkan secara transparan: judul orisinal, tahun rilis, sutradara, negara asal, nama pemegang hak (rightsHolder), lencana kategori lisensi, serta tautan arsip/sumber resmi apabila berlaku. Pemegang hak cipta dapat mengajukan pembaruan kredit atau koreksi atribusi kapan saja tanpa biaya.',
          ],
        },
        {
          id: 'c5-takedown-procedure',
          heading: '5. Prosedur Resmi Notice-and-Takedown (UU Hak Cipta & DMCA)',
          paragraphs: [
            'Apabila Anda adalah pemegang hak cipta atau kuasa hukum resmi yang meyakini bahwa suatu karya, gambar, subtitle, atau metadata di MoveiHub melanggar hak cipta Anda atau memiliki ketidaktepatan wilayah/status lisensi, kirimkan pemberitahuan tertulis ke nawfalirfan052@gmail.com dengan subjek "[COPYRIGHT TAKEDOWN] <Judul Karya>" yang memuat 6 unsur wajib sesuai Pasal 55–56 UU Hak Cipta RI & 17 U.S.C. § 512(c)(3):',
          ],
          bullets: [
            '1. Identitas Lengkap Pelapor: Nama lengkap, entitas hukum/studio, alamat korespondensi, nomor telepon, dan alamat email aktif.',
            '2. Identifikasi Karya Berhak Cipta: Judul film/karya asli yang diklaim dilindungi hak cipta beserta nomor registrasi atau bukti kepemilikan hak (chain of title).',
            '3. Lokasi URL Spesifik di MoveiHub: Tautan URL persis halaman atau aset yang diminta untuk diturunkan (misalnya https://moveihub.vercel.app/watch/<slug>).',
            '4. Pernyataan Iktikad Baik (Good-Faith Belief): Pernyataan bahwa penggunaan materi tersebut tidak diizinkan oleh pemegang hak cipta, agen resminya, maupun ketentuan hukum yang berlaku.',
            '5. Pernyataan Keakuratan & Kewenangan: Pernyataan di bawah ancaman sanksi hukum bahwa informasi dalam pemberitahuan akurat dan pelapor adalah pemegang hak atau pihak yang diberi kuasa resmi.',
            '6. Tanda Tangan Elektronik atau Fisik dari pemegang hak cipta atau kuasa sahnya.',
          ],
          callout: {
            tone: 'crimson',
            title: 'Jaminan SLA Takedown Darurat <= 24 Jam',
            body: 'Setelah menerima pemberitahuan lengkap yang valid, tim kepatuhan MoveiHub menjalankan prosedur atomik fn_execute_rights_takedown untuk segera mengunci status aset menjadi TAKEDOWN, menonaktifkan seluruh otorisasi stream dalam maksimal 24 jam, dan mencatat bukti tindakan ke tabel TakedownAuditLog secara imutabel.',
          },
        },
        {
          id: 'c6-counter-notice',
          heading: '6. Prosedur Sanggahan Resmi (Counter-Notification)',
          paragraphs: [
            'Apabila kreator atau mitra distribusi meyakini bahwa karyanya diturunkan akibat kekeliruan identifikasi atau kesalahan klaim hak (sesuai 17 U.S.C. § 512(g)), pihak terdampak dapat mengajukan Counter-Notification tertulis yang memuat: (a) identitas lengkap dan tanda tangan, (b) identifikasi URL materi sebelum diturunkan, (c) pernyataan itikad baik disertai bukti lisensi sah atau surat izin pemegang hak, serta (d) persetujuan atas yurisdiksi penyelesaian sengketa.',
            'MoveiHub akan meneruskan sanggahan tersebut kepada pelapor awal. Apabila dalam 10 hingga 14 hari kerja tidak diterima pemberitahuan gugatan hukum resmi, MoveiHub dapat memulihkan penayangan materi tersebut.',
          ],
        },
        {
          id: 'c7-geofencing-repeat',
          heading: '7. Kepatuhan Geo-Fencing Wilayah & Kebijakan Pelanggar Berulang',
          paragraphs: [
            'Untuk karya berlisensi wilayah terbatas (regional windows), MoveiHub menegakkan filter kode negara ISO-3166 secara ketat di sisi server sebelum menerbitkan token pemutaran. MoveiHub juga menerapkan kebijakan Repeat-Infringer: setiap akun kreator atau pengaju yang terbukti melakukan pelanggaran hak cipta berulang atau memalsukan deklarasi kepemilikan hak akan diblokir secara permanen dari Portal Kreator.',
          ],
        },
        {
          id: 'c8-agent',
          heading: '8. Agen Hak Cipta Terdaftar & Kemitraan Lisensi Resmi',
          paragraphs: [
            'Seluruh pemberitahuan Notice-and-Takedown, sanggahan (Counter-Notice), koreksi wilayah tayang, serta penawaran lisensi distribusi film resmi ditangani langsung oleh Agen Kepatuhan Hak Cipta MoveiHub. Kami menyambut baik kerja sama resmi dengan rumah produksi, festival film, dan distributor global.',
          ],
        },
      ],
      contactCard: {
        title: 'Agen Kepatuhan Hak Cipta & DMCA MoveiHub',
        body: 'Kirimkan pemberitahuan Notice-and-Takedown resmi, koreksi atribusi lisensi, atau permohonan Counter-Notice langsung ke email kepatuhan hak cipta kami.',
        emailLabel: 'Kirim Notice Hak Cipta',
        email: 'nawfalirfan052@gmail.com',
        slaNote: 'SLA Penonaktifan Stream Valid: <= 24 jam · Seluruh tindakan tercatat pada Log Audit Imutabel.',
      },
    };
  }

  return {
    slug: 'copyright',
    eyebrow: 'Copyright Governance, Licensing & OTT Compliance',
    title: 'Copyright Compliance & Takedown Policy',
    subtitle:
      'MoveiHub’s four-tier lawful clearance architecture, database-enforced Creative Commons Non-Commercial isolation, 24-hour Notice-and-Takedown SLA, and formal Counter-Notification process.',
    effectiveDate: 'Effective Date: December 22, 2026',
    version: 'Version 3.0 (Indonesian Copyright Law & DMCA)',
    jurisdiction: 'Aligned with Indonesian Law No. 28/2014 & U.S. DMCA 17 U.S.C. § 512',
    executiveSummaryTitle: 'Anti-Piracy & Rights Compliance Commitment',
    executiveSummary:
      'MoveiHub enforces a zero-tolerance policy against copyright infringement. All 90 titles in our Screening Room pass multi-layer rights verification, automated database locks for non-commercial licenses, and a guaranteed <= 24-hour stream disablement SLA upon receipt of a valid rights-holder Notice-and-Takedown request.',
    highlights: [
      { label: 'Catalog Clearance', value: '100% Lawful · Zero Piracy' },
      { label: 'Emergency Takedown SLA', value: '<= 24 Hours Upon Verification' },
      { label: 'CC BY-NC-SA Guardrail', value: 'Enforced in DB & API Layers' },
      { label: 'Compliance Audit Log', value: 'Immutable Takedown Ledger' },
    ],
    sections: [
      {
        id: 'c1-mandate',
        heading: '1. Zero-Tolerance Anti-Piracy & 100% Legal Clearance Mandate',
        paragraphs: [
          'MoveiHub respects the moral and economic rights of filmmakers, screenwriters, composers, studios, and distributors worldwide. MoveiHub never hosts, streams, embeds, or links to pirated files, camrips, unauthorized torrents, or unlicensed re-uploads.',
          'Every motion picture published in the MoveiHub Screening Room (/watch) must maintain an explicit RightsLicense record documenting its license classification, verified rights holder, authorized territories, and validity window prior to publication.',
        ],
      },
      {
        id: 'c2-licensing-matrix',
        heading: '2. Four-Tier Lawful Distribution Matrix',
        paragraphs: [
          'All Screening Room titles are rigorously categorized under four verified legal distribution tracks:',
        ],
        table: {
          caption: 'MoveiHub Licensing & Monetization Compliance Matrix',
          headers: ['Clearance Track', 'Commercial / Paywall Rule', 'Attribution Requirement', 'Verified Examples'],
          rows: [
            ['1. Verified Public Domain', 'Zero-Ad · Free Native Direct MP4/HLS', 'Director, year & archival restoration credit', 'Verified Public Domain classics (M 1931, Charade 1963, The Kid 1921, The 39 Steps 1935).'],
            ['2. Creative Commons (CC0 / CC BY / CC BY-SA)', 'Permitted subject to license attribution / ShareAlike terms', 'Full creator attribution & license badge mandatory', 'Blender Studio Open Movies (Sintel, Tears of Steel, Charge, Wing It!, Caminandes).'],
            ['3. Creative Commons Non-Commercial (CC BY-NC-SA)', 'HARD-LOCKED FREE ONLY (0% Ads, 0% Paywall)', 'Full attribution + explicit Non-Commercial badge', 'Open educational & documentary films permanently isolated to free tier.'],
            ['4. Official Free Studio Releases & Direct Creator Licenses', 'Governed by studio release or 70/30 written contract', 'Official rights-holder & production house credit', 'Official releases from Sony Pictures Animation, Ravacana Films, DUST, Omeleto, Short of the Week & Creator Portal partners.'],
          ],
        },
      },
      {
        id: 'c3-nc-isolation',
        heading: '3. Database-Enforced Non-Commercial Protection (CC BY-NC-SA)',
        paragraphs: [
          'To prevent inadvertent violation of NonCommercial clauses, MoveiHub enforces hard technical guardrails beyond editorial review. Both our server authorization endpoints and PostgreSQL database triggers (trg_enforce_cc_nc_rights_license & trg_enforce_cc_nc_screening_asset) automatically reject any attempt to assign a PRO/TVOD tier, non-zero price, or commercial flag to a CC BY-NC-SA title.',
        ],
      },
      {
        id: 'c4-attribution',
        heading: '4. Mandatory Attribution & Metadata Integrity Standards',
        paragraphs: [
          'Every Screening Room theater page (/watch/[slug]) prominently displays original title, release year, director, country of origin, rights holder name, legal license tier badge, and official archival reference links where applicable. Rights holders may request credit updates or metadata corrections at any time free of charge.',
        ],
      },
      {
        id: 'c5-takedown-procedure',
        heading: '5. Formal Notice-and-Takedown Procedure (UU Hak Cipta & DMCA)',
        paragraphs: [
          'If you are a copyright owner or authorized agent who believes a film, artwork, subtitle track, or metadata listing on MoveiHub infringes your rights or reflects an inaccurate territorial restriction, send a written notice to nawfalirfan052@gmail.com with subject line "[COPYRIGHT TAKEDOWN] <Title>" containing all six statutory elements under Indonesian Law No. 28/2014 and 17 U.S.C. § 512(c)(3):',
        ],
        bullets: [
          '1. Claimant Identification: Full legal name, studio/company entity, mailing address, phone number, and verified email address.',
          '2. Identification of the Copyrighted Work: Title of the protected work plus proof of ownership, registration, or chain-of-title authority.',
          '3. Exact MoveiHub URL(s): The specific MoveiHub web address(es) where the challenged material appears (e.g., https://moveihub.vercel.app/watch/<slug>).',
          '4. Good-Faith Statement: A statement that you have a good-faith belief the disputed use is not authorized by the copyright owner, its agent, or applicable law.',
          '5. Accuracy & Authority Declaration: A statement under penalty of perjury that the notice is accurate and that you are the copyright owner or authorized to act on their behalf.',
          '6. Physical or Electronic Signature of the rights holder or authorized representative.',
        ],
        callout: {
          tone: 'crimson',
          title: '24-Hour Emergency Takedown SLA & Immutable Audit Log',
          body: 'Upon verifying a complete notice, MoveiHub executes our atomic takedown procedure (fn_execute_rights_takedown) to transition the asset immediately to TAKEDOWN status, revoke all playback authorization within 24 hours, and append an immutable record to TakedownAuditLog.',
        },
      },
      {
        id: 'c6-counter-notice',
        heading: '6. Counter-Notification & Restoration Procedure',
        paragraphs: [
          'If a filmmaker or authorized distributor believes a title was disabled due to mistake or misidentification (pursuant to 17 U.S.C. § 512(g)), they may submit a formal written Counter-Notification including: (a) legal identity and signature, (b) identification of the removed URL, (c) a good-faith statement backed by valid chain-of-title or license documentation, and (d) consent to dispute jurisdiction.',
          'MoveiHub forwards valid counter-notices to the original claimant. Unless we receive official notice of court action within 10 to 14 business days, MoveiHub may restore access to the verified title.',
        ],
      },
      {
        id: 'c7-geofencing-repeat',
        heading: '7. Territorial Geo-Fencing & Repeat-Infringer Policy',
        paragraphs: [
          'For titles cleared only in designated territories, MoveiHub enforces server-side ISO-3166 country verification prior to issuing any stream authorization token. MoveiHub also maintains a strict Repeat-Infringer Policy: any submitter or creator who repeatedly submits unauthorized material or falsifies rights declarations is permanently barred from the Creator Portal.',
        ],
      },
      {
        id: 'c8-agent',
        heading: '8. Designated Copyright Agent & Official Partnerships',
        paragraphs: [
          'All Notice-and-Takedown submissions, Counter-Notifications, territorial window adjustments, and official distribution inquiries are handled directly by MoveiHub’s Designated Copyright Compliance Agent. Filmmakers and studios interested in lawful, zero-ad global distribution may also apply directly via our Creator Portal.',
        ],
      },
    ],
    contactCard: {
      title: 'Designated Copyright & DMCA Compliance Agent',
      body: 'Submit formal Notice-and-Takedown claims, license attribution corrections, or Counter-Notifications directly to our Copyright Compliance Desk.',
      emailLabel: 'Submit Copyright Notice',
      email: 'nawfalirfan052@gmail.com',
      slaNote: 'Verified Takedown SLA: <= 24 hours · Every compliance action is logged in an immutable audit trail.',
    },
  };
}
