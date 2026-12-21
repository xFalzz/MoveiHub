import type { Locale } from '@/lib/i18n/dictionaries';

export type ScreeningCategory =
  | 'classics'
  | 'scifi'
  | 'indonesian'
  | 'animation'
  | 'documentary'
  | 'vintage_animation';

export type LicenseType = 'public_domain' | 'cc_by' | 'cc_zero' | 'cc_by_nc_sa' | 'studio_free';

export type ScreeningMoodTag =
  | 'short'
  | 'warm'
  | 'suspense'
  | 'midnight'
  | 'scifi'
  | 'heritage';

export interface ScreeningSubtitle {
  lang: string;
  label: string;
  src: string;
}

export interface ScreeningFilm {
  slug: string;
  tmdbId: number;
  /** False when archival reel uses related TMDB artwork rather than exact theatrical feature match */
  isDirectTmdbMatch?: boolean;
  title: string;
  year: number;
  runtimeMinutes: number;
  director: string;
  countryEn: string;
  countryId: string;
  category: ScreeningCategory;
  licenseType: LicenseType;
  licenseLabelEn: string;
  licenseLabelId: string;
  rightsHolder: string;
  /** Optional Bunny Stream HLS path (e.g. /films/charade/playlist.m3u8) */
  hlsPath?: string;
  /** Optional Cloudflare Stream UID */
  cloudflareUid?: string;
  /** Verified direct HTTP 200 video/mp4 master stream (Zero-Ad Native Player) */
  directMp4Url?: string;
  /** Verified official embeddable YouTube ID (fallback or official studio release) */
  youtubeId?: string;
  archiveUrl?: string;
  subtitles?: ScreeningSubtitle[];
  accessTier?: 'FREE' | 'PRO' | 'TVOD';
  /** Hard commercial license gate: false for CC BY-NC-SA works (strictly Free tier only) */
  isCommercialAllowed?: boolean;
  allowedTerritories?: string[];
  moodTags: ScreeningMoodTag[];
  companionSlug?: string;
  companionNoteEn?: string;
  companionNoteId?: string;
  posterPath: string;
  backdropPath: string;
  rating: number;
  genresEn: string[];
  genresId: string[];
  synopsisEn: string;
  synopsisId: string;
  curatorNoteEn: string;
  curatorNoteId: string;
  featured?: boolean;
}

/**
 * 100% Legal Full-Length Screening Room Catalog (39 Verified Titles · 28 Direct Zero-Ad Native MP4)
 * - Every directMp4Url is verified HTTP 200 video/mp4 with byte-range seeking (Zero Ads, Zero YouTube chrome).
 * - Every youtubeId is verified live via oEmbed HTTP 200 embeddable official release.
 * - Every tmdbId, posterPath, backdropPath, and TMDB rating is matched directly against TMDB API.
 * - Non-commercial Creative Commons titles (CC BY-NC-SA) enforce isCommercialAllowed: false at API level.
 */
export const SCREENING_CATALOG: ScreeningFilm[] = [
  {
    slug: 'charade-1963',
    tmdbId: 4808,
    title: 'Charade',
    year: 1963,
    runtimeMinutes: 113,
    director: 'Stanley Donen',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'classics',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Archive / Shout! Studios',
    directMp4Url:
      'https://archive.org/download/la35ca-Cinema_35_-_Charade_1963/Cinema_35_-_Charade_1963.mp4',
    youtubeId: 'SLQc9kSkRmo',
    archiveUrl: 'https://archive.org/details/la35ca-Cinema_35_-_Charade_1963',
    moodTags: ['suspense', 'warm'],
    companionSlug: 'the-lady-vanishes-1938',
    companionNoteEn: 'Pair Parisian espionage wit with Hitchcock\'s iconic transcontinental train mystery.',
    companionNoteId: 'Padukan intrik spionase elegan Paris dengan misteri kereta legendaris karya Hitchcock.',
    posterPath: '/qqaPjC5FQidtKY65jbAKZPiOTaS.jpg',
    backdropPath: '/1Q1yTxHjadsLMf7yy9xABUH6zaT.jpg',
    rating: 7.7,
    genresEn: ['Mystery', 'Thriller', 'Comedy', 'Romance'],
    genresId: ['Misteri', 'Thriller', 'Komedi', 'Romantis'],
    synopsisEn:
      'After her husband is murdered in Paris, Regina Lampert is pursued by three ruthless conspirators hunting a missing fortune, while a charming stranger with shifting identities offers protection.',
    synopsisId:
      'Setelah suaminya terbunuh secara misterius di Paris, Regina Lampert diburu tiga komplotan kejam demi harta hilang, sementara seorang pria penuh teka-teki menawarkan perlindungan dengan identitas yang terus berubah.',
    curatorNoteEn:
      'Often called "the best Hitchcock film Hitchcock never made," uniting Cary Grant and Audrey Hepburn in razor-sharp Parisian intrigue.',
    curatorNoteId:
      'Sering dijuluki "film Hitchcock terbaik yang tidak disutradarai Hitchcock", memadukan Cary Grant dan Audrey Hepburn dalam intrik Paris yang elegan dan tajam.',
    featured: true,
  },
  {
    slug: 'night-of-the-living-dead-1968',
    tmdbId: 10331,
    title: 'Night of the Living Dead',
    year: 1968,
    runtimeMinutes: 96,
    director: 'George A. Romero',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'classics',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native 1080p Zero-Ad',
    licenseLabelId: 'Domain Publik · Native 1080p 0% Iklan',
    rightsHolder: 'Public Domain Cinema Archive',
    directMp4Url:
      'https://archive.org/download/Night.Of.The.Living.Dead_1080p/NightOfTheLivingDead_1080p.mp4',
    youtubeId: 'yuuLDvWORaQ',
    archiveUrl: 'https://archive.org/details/Night.Of.The.Living.Dead_1080p',
    moodTags: ['midnight', 'suspense'],
    companionSlug: 'the-last-man-on-earth-1964',
    companionNoteEn: 'Double-feature Romero\'s zombie blueprint with the Vincent Price plague classic that inspired it.',
    companionNoteId: 'Sandingkan cetak biru horor zombi Romero dengan klasik wabah Vincent Price yang menginspirasinya.',
    posterPath: '/cnVAhFo8S8tVQL91RKmK53ZoXUD.jpg',
    backdropPath: '/5KtmBSqFtHY3I9t8lgH27Mc0bqY.jpg',
    rating: 7.6,
    genresEn: ['Horror', 'Thriller'],
    genresId: ['Horor', 'Thriller'],
    synopsisEn:
      'Seven strangers barricade themselves inside an isolated Pennsylvania farmhouse as the recently deceased mysteriously rise and lay siege through the night.',
    synopsisId:
      'Tujuh orang asing bertahan di sebuah rumah pertanian terpencil di Pennsylvania ketika mayat hidup secara misterius bangkit dan mengepung mereka sepanjang malam.',
    curatorNoteEn:
      'The independent horror landmark that invented the modern zombie genre and redefined low-budget social commentary in cinema.',
    curatorNoteId:
      'Tonggak horor independen yang melahirkan genre zombi modern sekaligus kritik sosial paling berpengaruh dalam sejarah sinema.',
    featured: true,
  },
  {
    slug: 'metropolis-1927',
    tmdbId: 19,
    title: 'Metropolis',
    year: 1927,
    runtimeMinutes: 148,
    director: 'Fritz Lang',
    countryEn: 'Germany',
    countryId: 'Jerman',
    category: 'scifi',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Cinema Archive',
    directMp4Url:
      'https://archive.org/download/metropolis-1927-english-titles/Metropolis-1927-EnglishTitles.mp4',
    archiveUrl: 'https://archive.org/details/metropolis-1927-english-titles',
    moodTags: ['scifi', 'heritage'],
    companionSlug: 'the-cabinet-of-dr-caligari-1920',
    companionNoteEn: 'Explore the twin pillars of German Expressionist architecture and dystopian cinema.',
    companionNoteId: 'Telusuri dua pilar utama arsitektur Ekspresionisme Jerman dan sinema distopia klasik.',
    posterPath: '/kr9wXRN23zLuWJIelahas1mtnYj.jpg',
    backdropPath: '/eeMoFKxjjiCi6iep2GEZtSAMYIr.jpg',
    rating: 8.1,
    genresEn: ['Sci-Fi', 'Drama'],
    genresId: ['Fiksi Ilmiah', 'Drama'],
    synopsisEn:
      'In a towering futuristic megacity sharply divided between privileged sky-dwellers and underground machine workers, the industrialist\'s son discovers a prophetic woman inspiring rebellion.',
    synopsisId:
      'Di megakota masa depan yang terbelah tajam antara kaum elit di menara langit dan buruh mesin bawah tanah, putra sang penguasa kota bertemu sosok perempuan yang menyalakan harapan perubahan.',
    curatorNoteEn:
      'The mother of all science-fiction cinema: every dystopian skyline from Blade Runner to Star Wars traces back to Fritz Lang\'s monumental miniature sets.',
    curatorNoteId:
      'Induk dari seluruh sinema fiksi ilmiah modern: setiap kota distopia dari Blade Runner hingga Star Wars berakar pada visi monumental Fritz Lang.',
    featured: true,
  },
  {
    slug: 'tilik-2018',
    tmdbId: 614173,
    title: 'Tilik',
    year: 2018,
    runtimeMinutes: 32,
    director: 'Wahyu Agung Prasetyo',
    countryEn: 'Indonesia',
    countryId: 'Indonesia',
    category: 'indonesian',
    licenseType: 'studio_free',
    licenseLabelEn: 'Official Free Studio Release',
    licenseLabelId: 'Rilis Resmi Gratis Studio',
    rightsHolder: 'Ravacana Films',
    youtubeId: 'GAyvgz8_zV8',
    moodTags: ['warm', 'heritage'],
    companionSlug: 'his-girl-friday-1940',
    companionNoteEn: 'Two razor-sharp ensemble comedies powered by rapid-fire social dialogue.',
    companionNoteId: 'Dua komedi ansambel tajam yang digerakkan dialog sosial serba cepat dan penuh sindiran.',
    posterPath: '/pPJIF1zGW1kIwIHrYzn80zdx98t.jpg',
    backdropPath: '/b89QuopST6TQu1rIdN3MbFcx3gt.jpg',
    rating: 8.0,
    genresEn: ['Comedy', 'Drama'],
    genresId: ['Komedi', 'Drama'],
    synopsisEn:
      'A group of village mothers ride in the back of a truck to visit their hospitalized village chief, igniting sharp, hilarious, and revealing gossip led by the unforgettable Bu Tejo.',
    synopsisId:
      'Rombongan ibu-ibu desa menumpang bak truk menuju rumah sakit untuk menjenguk Bu Lurah, memicu perbincangan tajam, jenaka, dan penuh sindiran sosial yang dipimpin sosok ikonik Bu Tejo.',
    curatorNoteEn:
      'Winner of Piala Maya Best Short Film and a cultural milestone in modern Indonesian cinema, officially screened for free by Ravacana Films.',
    curatorNoteId:
      'Pemenang Film Pendek Terpilih Piala Maya dan fenomena budaya sinema Indonesia modern, ditayangkan resmi secara gratis oleh Ravacana Films.',
    featured: true,
  },
  {
    slug: 'the-internets-own-boy-2014',
    tmdbId: 250658,
    title: "The Internet's Own Boy: The Story of Aaron Swartz",
    year: 2014,
    runtimeMinutes: 105,
    director: 'Brian Knappenberger',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'documentary',
    licenseType: 'cc_by_nc_sa',
    licenseLabelEn: 'CC BY-NC-SA 4.0 · Non-Commercial Free Native',
    licenseLabelId: 'CC BY-NC-SA 4.0 · Gratis Non-Komersial 0% Iklan',
    rightsHolder: 'Luminant Media / Brian Knappenberger',
    directMp4Url:
      'https://archive.org/download/TheInternetsOwnBoyTheStoryOfAaronSwartz/TheInternetsOwnBoy_TheStoryofAaronSwartz-HD.mp4',
    archiveUrl: 'https://archive.org/details/TheInternetsOwnBoyTheStoryOfAaronSwartz',
    isCommercialAllowed: false,
    accessTier: 'FREE',
    moodTags: ['heritage', 'suspense'],
    companionSlug: 'apollo-11-16mm-1969',
    companionNoteEn: 'From the public-domain spirit of space exploration to the battle for open digital knowledge.',
    companionNoteId: 'Dari semangat keterbukaan eksplorasi antariksa hingga perjuangan akses pengetahuan digital publik.',
    posterPath: '/6yfXtkVPWxeU3OonoKDem4Hrdbb.jpg',
    backdropPath: '/o85Xk5nCcx4NWlYKLm9ebrQaqMI.jpg',
    rating: 7.9,
    genresEn: ['Documentary', 'History'],
    genresId: ['Dokumenter', 'Sejarah'],
    synopsisEn:
      'The gripping story of programming prodigy and open-access activist Aaron Swartz, whose work helped build RSS, Creative Commons, and Reddit before a fierce legal battle over public academic archives.',
    synopsisId:
      'Kisah menggugah tentang programmer jenius sekaligus aktivis keterbukaan informasi Aaron Swartz yang ikut membangun RSS, Creative Commons, dan Reddit hingga menghadapi konflik hukum besar demi akses ilmu publik.',
    curatorNoteEn:
      'Screened strictly on MoveiHub\'s non-commercial free tier in full compliance with its Creative Commons Attribution-NonCommercial-ShareAlike 4.0 license.',
    curatorNoteId:
      'Ditayangkan secara ketat di kanal gratis non-komersial MoveiHub sesuai ketentuan penuh lisensi Creative Commons Attribution-NonCommercial-ShareAlike 4.0.',
    featured: true,
  },
  {
    slug: 'sintel-2010',
    tmdbId: 45745,
    title: 'Sintel',
    year: 2010,
    runtimeMinutes: 15,
    director: 'Colin Levy',
    countryEn: 'Netherlands',
    countryId: 'Belanda',
    category: 'animation',
    licenseType: 'cc_by',
    licenseLabelEn: 'CC BY 3.0 · Native Zero-Ad Master',
    licenseLabelId: 'CC BY 3.0 · Stream Native 0% Iklan',
    rightsHolder: 'Blender Foundation',
    directMp4Url:
      'https://archive.org/download/Sintel/sintel-2048-surround_512kb.mp4',
    youtubeId: 'eRsGyueVLvQ',
    archiveUrl: 'https://archive.org/details/Sintel',
    moodTags: ['short', 'warm'],
    companionSlug: 'spring-2019',
    companionNoteEn: 'Two emotionally resonant open-cinema fantasy shorts crafted with theatrical score and lighting.',
    companionNoteId: 'Dua animasi fantasi terbuka penuh emosi dengan tata cahaya dan skor orkestra sekelas bioskop.',
    posterPath: '/l98Zns4oQe1BSvbF4hJ8oL6VSf0.jpg',
    backdropPath: '/msqeiEyIRpPAtrCeRGFNZQ9tkJL.jpg',
    rating: 7.3,
    genresEn: ['Animation', 'Fantasy', 'Drama'],
    genresId: ['Animasi', 'Fantasi', 'Drama'],
    synopsisEn:
      'A wandering young woman named Sintel braves harsh wastelands searching for Scales, the injured baby dragon she once rescued and raised as her only companion.',
    synopsisId:
      'Seorang pengembara muda bernama Sintel menembus gurun dan pegunungan berbahaya demi mencari Scales, anak naga terluka yang pernah ia selamatkan dan rawat.',
    curatorNoteEn:
      'A landmark open-source animated fantasy that proved independent global teams could achieve theatrical storytelling craft.',
    curatorNoteId:
      'Film fantasi animasi terbuka ikonik yang membuktikan tim kreatif independen mampu menghadirkan penceritaan emosional sekelas bioskop.',
    featured: true,
  },
  {
    slug: 'the-general-1926',
    tmdbId: 961,
    title: 'The General',
    year: 1926,
    runtimeMinutes: 78,
    director: 'Buster Keaton & Clyde Bruckman',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'classics',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Cinema Archive',
    directMp4Url:
      'https://archive.org/download/The_General_Buster_Keaton/The_General.mp4',
    youtubeId: 'jX86l2QKqH0',
    archiveUrl: 'https://archive.org/details/The_General_Buster_Keaton',
    moodTags: ['warm', 'heritage'],
    companionSlug: 'the-gold-rush-1925',
    companionNoteEn: 'Compare silent comedy\'s two greatest physical geniuses: Buster Keaton and Charlie Chaplin.',
    companionNoteId: 'Bandingkan dua jenius komedi fisik terbesar era sinema bisu: Buster Keaton dan Charlie Chaplin.',
    posterPath: '/4NmV1Wei4LxT2lpjViCAScgCZLq.jpg',
    backdropPath: '/mzox4HbcV9W42MH2dB1QsdDVGo3.jpg',
    rating: 7.9,
    genresEn: ['Action', 'Adventure', 'Comedy'],
    genresId: ['Aksi', 'Petualangan', 'Komedi'],
    synopsisEn:
      'When Union spies steal locomotive engineer Johnnie Gray\'s beloved steam engine along with his fiancée, he launches a daring single-handed pursuit across enemy lines.',
    synopsisId:
      'Ketika mata-mata mencuri lokomotif kesayangan masinis Johnnie Gray beserta tunangannya, ia melancarkan pengejaran solo paling nekat melintasi jalur musuh.',
    curatorNoteEn:
      'Widely ranked among the greatest action films ever made, featuring real practical train stunts with zero digital trickery.',
    curatorNoteId:
      'Diakui luas sebagai salah satu film aksi terbaik sepanjang masa, menampilkan aksi nyata lokomotif tanpa rekayasa digital.',
    featured: true,
  },
  {
    slug: 'the-gold-rush-1925',
    tmdbId: 962,
    title: 'The Gold Rush',
    year: 1925,
    runtimeMinutes: 95,
    director: 'Charlie Chaplin',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'classics',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Cinema Archive',
    directMp4Url:
      'https://archive.org/download/the-gold-rush-film-1925/The-Gold-Rush-1925.mp4',
    archiveUrl: 'https://archive.org/details/the-gold-rush-film-1925',
    moodTags: ['warm', 'heritage'],
    companionSlug: 'the-general-1926',
    companionNoteEn: 'Chaplin\'s warm Klondike comedy paired with Keaton\'s kinetic locomotive chase.',
    companionNoteId: 'Komedi hangat Klondike karya Chaplin dipasangkan dengan aksi lokomotif kinetik Buster Keaton.',
    posterPath: '/eQRFo1qwRREYwj47Yoe1PisgOle.jpg',
    backdropPath: '/66h0ReXG6DVOKtdVCRwMduAia9P.jpg',
    rating: 8.0,
    genresEn: ['Adventure', 'Comedy', 'Drama'],
    genresId: ['Petualangan', 'Komedi', 'Drama'],
    synopsisEn:
      'A lone prospector journeys into the freezing Klondike wilderness during the 1898 gold rush, braving blizzards, a teetering cliffside cabin, and an unlikely romance.',
    synopsisId:
      'Seorang pencari emas soliter menembus badai salju Klondike pada demam emas 1898, menghadapi kabin di tepi jurang hingga kisah cinta penuh kehangatan.',
    curatorNoteEn:
      'Charlie Chaplin once declared this the film he wanted to be remembered by, blending slapstick mastery with unforgettable pathos.',
    curatorNoteId:
      'Charlie Chaplin menyebut karya inilah yang paling ingin ia tinggalkan sebagai warisan, memadukan komedi fisik jenius dengan haru yang tulus.',
    featured: true,
  },
  {
    slug: 'the-passion-of-joan-of-arc-1928',
    tmdbId: 780,
    title: 'The Passion of Joan of Arc',
    year: 1928,
    runtimeMinutes: 82,
    director: 'Carl Theodor Dreyer',
    countryEn: 'France',
    countryId: 'Prancis',
    category: 'classics',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Cinema Archive',
    directMp4Url:
      'https://archive.org/download/the-passion-of-joan-of-arc/The%20Passion%20of%20Joan%20of%20Arc.mp4',
    archiveUrl: 'https://archive.org/details/the-passion-of-joan-of-arc',
    moodTags: ['heritage', 'suspense'],
    companionSlug: 'the-cabinet-of-dr-caligari-1920',
    companionNoteEn: 'Two towering monuments of 1920s European visual art and expressive camera framing.',
    companionNoteId: 'Dua monumen seni visual Eropa era 1920-an dengan kekuatan bingkai kamera yang tak tertandingi.',
    posterPath: '/8OYGtQlO8k9PcOm49apV62eVJQo.jpg',
    backdropPath: '/uyYwhxRnXGuGWoCxiAdINlRExud.jpg',
    rating: 8.0,
    genresEn: ['Drama', 'History'],
    genresId: ['Drama', 'Sejarah'],
    synopsisEn:
      'Drawing directly from 1431 trial transcripts, Carl Theodor Dreyer chronicles the final hours and spiritual resolve of Jeanne d\'Arc before an inquisitorial tribunal.',
    synopsisId:
      'Diangkat langsung dari transkrip pengadilan tahun 1431, Carl Theodor Dreyer merekam jam-jam terakhir dan keteguhan batin Jeanne d\'Arc di hadapan pengadilan inkuisisi.',
    curatorNoteEn:
      'Renée Jeanne Falconetti delivers what critics worldwide still regard as the single greatest screen performance in film history.',
    curatorNoteId:
      'Renée Jeanne Falconetti menghadirkan akting layar lebar yang hingga kini diakui kritikus dunia sebagai salah satu performa terbaik sepanjang sejarah sinema.',
  },
  {
    slug: 'the-cabinet-of-dr-caligari-1920',
    tmdbId: 234,
    title: 'The Cabinet of Dr. Caligari',
    year: 1920,
    runtimeMinutes: 74,
    director: 'Robert Wiene',
    countryEn: 'Germany',
    countryId: 'Jerman',
    category: 'classics',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Cinema Archive',
    directMp4Url:
      'https://archive.org/download/DasKabinettdesDoktorCaligariTheCabinetofDrCaligari/The_Cabinet_of_Dr._Caligari_512kb.mp4',
    archiveUrl: 'https://archive.org/details/DasKabinettdesDoktorCaligariTheCabinetofDrCaligari',
    moodTags: ['midnight', 'heritage'],
    companionSlug: 'nosferatu-1922',
    companionNoteEn: 'The essential Weimar horror double bill: jagged painted nightmares and Gothic shadows.',
    companionNoteId: 'Pasangan horor Weimar esensial: mimpi buruk arsitektur miring dan bayangan Gotik abadi.',
    posterPath: '/myK9DeIsXWGKgUTZyGXg2IfFk0W.jpg',
    backdropPath: '/sLq72hBx8Xs2IISVsZJqgjOd31b.jpg',
    rating: 7.9,
    genresEn: ['Horror', 'Mystery', 'Thriller'],
    genresId: ['Horor', 'Misteri', 'Thriller'],
    synopsisEn:
      'At a German village fair, the sinister Dr. Caligari exhibits a sleepwalking clairvoyant named Cesare as a string of nocturnal murders grips the town.',
    synopsisId:
      'Di sebuah pasar malam desa di Jerman, Dr. Caligari yang misterius memamerkan peramal tidur berjalan bernama Cesare sementara rangkaian pembunuhan menghantui kota.',
    curatorNoteEn:
      'Cinema\'s first psychological twist thriller, where painted angular sets externalize an unreliable narrator\'s fractured psyche.',
    curatorNoteId:
      'Thriller psikologis dengan plot twist pertama dalam sejarah film, di mana set lukisan bersudut tajam memvisualisasikan jiwa narator yang retak.',
  },
  {
    slug: 'scarlet-street-1945',
    tmdbId: 17058,
    title: 'Scarlet Street',
    year: 1945,
    runtimeMinutes: 103,
    director: 'Fritz Lang',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'classics',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Cinema Archive',
    directMp4Url:
      'https://archive.org/download/ScarletStreet/Scarlet_Street.mp4',
    archiveUrl: 'https://archive.org/details/ScarletStreet',
    moodTags: ['suspense', 'midnight'],
    companionSlug: 'detour-1945',
    companionNoteEn: 'A ruthless 1945 film noir double feature tracing obsession, fate, and moral collapse.',
    companionNoteId: 'Double feature film noir 1945 yang menelusuri obsesi, jebakan takdir, dan keruntuhan moral.',
    posterPath: '/eGEDor1BWSQGaLtOntPHUSqNzRC.jpg',
    backdropPath: '/g0phljbAcccz7bkSZpFEPVLuIRP.jpg',
    rating: 7.6,
    genresEn: ['Crime', 'Drama', 'Thriller'],
    genresId: ['Kriminal', 'Drama', 'Thriller'],
    synopsisEn:
      'A timid middle-aged bank cashier and amateur painter falls into a ruinous web of deception spun by an opportunistic femme fatale and her scheming accomplice in Greenwich Village.',
    synopsisId:
      'Seorang kasir paruh baya yang juga pelukis amatir terjebak dalam jaring tipu daya mematikan oleh perempuan licik dan rekannya di sudut gelap New York.',
    curatorNoteEn:
      'Fritz Lang\'s bleakest American noir, showcasing Edward G. Robinson and Joan Bennett in razor-sharp chiaroscuro lighting.',
    curatorNoteId:
      'Film noir Amerika tergelap karya Fritz Lang yang menampilkan Edward G. Robinson dan Joan Bennett dalam tata cahaya kontras tajam.',
  },
  {
    slug: 'the-lady-vanishes-1938',
    tmdbId: 940,
    title: 'The Lady Vanishes',
    year: 1938,
    runtimeMinutes: 96,
    director: 'Alfred Hitchcock',
    countryEn: 'United Kingdom',
    countryId: 'Inggris',
    category: 'classics',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Cinema Archive',
    directMp4Url:
      'https://archive.org/download/the-lady-vanishes-1938/The%20Lady%20Vanishes%20(1938).mp4',
    archiveUrl: 'https://archive.org/details/the-lady-vanishes-1938',
    moodTags: ['suspense', 'warm'],
    companionSlug: 'charade-1963',
    companionNoteEn: 'Classic Hitchcock suspense paired with Stanley Donen\'s glamorous Parisian homage.',
    companionNoteId: 'Ketegangan klasik Alfred Hitchcock dipadukan dengan penghormatan elegan Stanley Donen di Paris.',
    posterPath: '/oSRERgL8olY936xwOunqd1nfW6b.jpg',
    backdropPath: '/15HEZcSKtLcl69avXfmjoIJBuay.jpg',
    rating: 7.4,
    genresEn: ['Mystery', 'Thriller', 'Comedy'],
    genresId: ['Misteri', 'Thriller', 'Komedi'],
    synopsisEn:
      'Aboard a speeding European express train, young traveler Iris Henderson investigates when a kindly elderly governess vanishes without a trace and every passenger insists she never existed.',
    synopsisId:
      'Di atas kereta ekspres lintas Eropa, Iris Henderson menyelidiki hilangnya seorang wanita tua ramah secara misterius saat seluruh penumpang lain bersikeras sosok itu tak pernah ada.',
    curatorNoteEn:
      'Alfred Hitchcock\'s final British triumph before Hollywood, balancing locomotive paranoia with sparkling British wit.',
    curatorNoteId:
      'Karya puncak terakhir Alfred Hitchcock di Inggris sebelum hijrah ke Hollywood, memadukan paranoia ruang sempit dengan humor cerdas.',
  },
  {
    slug: 'his-girl-friday-1940',
    tmdbId: 3085,
    title: 'His Girl Friday',
    year: 1940,
    runtimeMinutes: 92,
    director: 'Howard Hawks',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'classics',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Cinema Archive',
    directMp4Url:
      'https://archive.org/download/his_girl_friday/his_girl_friday_512kb.mp4',
    youtubeId: 'kmYcT5gT6a4',
    archiveUrl: 'https://archive.org/details/his_girl_friday',
    moodTags: ['warm'],
    companionSlug: 'tilik-2018',
    companionNoteEn: 'Fast-talking ensembles where overlapping dialogue turns everyday chaos into comedy gold.',
    companionNoteId: 'Komedi ansambel serba cepat di mana dialog saling bersahutan mengubah kekacauan menjadi hiburan tajam.',
    posterPath: '/lu86Y9zTPH3neCiUzLzHCEFHf7f.jpg',
    backdropPath: '/ybbLMVLp4hFzPpZIPtKp15pkTsB.jpg',
    rating: 7.4,
    genresEn: ['Comedy', 'Drama', 'Romance'],
    genresId: ['Komedi', 'Drama', 'Romantis'],
    synopsisEn:
      'A cunning newspaper editor uses every scheme imaginable to stop his ex-wife and star reporter from remarrying and quitting journalism on the eve of a major breaking story.',
    synopsisId:
      'Seorang pemimpin redaksi surat kabar yang licik menggunakan segala tipu daya agar mantan istri sekaligus reporter terbaiknya batal menikah lagi dan tetap meliput berita besar malam itu.',
    curatorNoteEn:
      'Legendary for its overlapping rapid-fire dialogue, setting the gold standard for screwball comedy and newsroom drama.',
    curatorNoteId:
      'Legendaris berkat ritme dialog cepat saling bersahutan yang menjadi standar emas komedi klasik dan drama ruang redaksi.',
  },
  {
    slug: 'detour-1945',
    tmdbId: 20367,
    title: 'Detour',
    year: 1945,
    runtimeMinutes: 68,
    director: 'Edgar G. Ulmer',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'classics',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Cinema Archive',
    directMp4Url: 'https://archive.org/download/Detour/Detour.mp4',
    archiveUrl: 'https://archive.org/details/Detour',
    moodTags: ['suspense', 'midnight'],
    companionSlug: 'doa-1950',
    companionNoteEn: 'Two lean, relentless noir thrillers where one wrong turn seals an inescapable fate.',
    companionNoteId: 'Dua thriller noir padat tanpa kompromi ketika satu keputusan salah mengunci nasib sang tokoh.',
    posterPath: '/gJb9HRAs1V4bA0VKsWpT6mhv2RT.jpg',
    backdropPath: '/uGOKN4VeCsf249zypWfaAzfTxAB.jpg',
    rating: 7.2,
    genresEn: ['Crime', 'Drama', 'Thriller'],
    genresId: ['Kriminal', 'Drama', 'Thriller'],
    synopsisEn:
      'Hitchhiking across America to reunite with his sweetheart in Hollywood, nightclub pianist Al Roberts accepts a ride that spirals into mistaken identity and blackmail.',
    synopsisId:
      'Menumpang perjalanan lintas Amerika menuju Hollywood, pianis kelab malam Al Roberts mengalami kecelakaan ganjil yang menyeretnya ke pusaran identitas palsu dan pemerasan.',
    curatorNoteEn:
      'Shot in six days on a shoestring budget, Detour remains the purest distillation of existential Poverty Row noir.',
    curatorNoteId:
      'Direkam hanya dalam enam hari dengan anggaran minim, Detour menjadi contoh paling murni dari film noir eksistensial.',
  },
  {
    slug: 'doa-1950',
    tmdbId: 18995,
    title: 'D.O.A.',
    year: 1950,
    runtimeMinutes: 83,
    director: 'Rudolph Maté',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'classics',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Cinema Archive',
    directMp4Url: 'https://archive.org/download/doa_ipod/doa.mp4',
    archiveUrl: 'https://archive.org/details/doa_ipod',
    moodTags: ['suspense', 'midnight'],
    companionSlug: 'suddenly-1954',
    companionNoteEn: 'Two ticking-clock 1950s suspense classics that never release the tension.',
    companionNoteId: 'Dua thriller klasik era 1950-an berpacu dengan waktu yang menjaga ketegangan hingga akhir.',
    posterPath: '/m7wZXWOt9XQKJT8r9pbAFo7jB46.jpg',
    backdropPath: '/rsl2YCe2bSeni2qGdaMoDBS7sLo.jpg',
    rating: 6.9,
    genresEn: ['Crime', 'Mystery', 'Thriller'],
    genresId: ['Kriminal', 'Misteri', 'Thriller'],
    synopsisEn:
      'Slipping into a police station to report his own murder, small-town accountant Frank Bigelow recounts his frantic 48-hour race across San Francisco and Los Angeles to find who slipped him a lethal toxin.',
    synopsisId:
      'Datang ke kantor polisi untuk melaporkan pembunuhannya sendiri, akuntan Frank Bigelow menuturkan perburuan panik 48 jam melintasi San Francisco dan Los Angeles demi menemukan peracunnya.',
    curatorNoteEn:
      'One of cinema\'s boldest ticking-clock premises, shot with gritty on-location realism across postwar California.',
    curatorNoteId:
      'Salah satu premis berpacu dengan waktu paling berani dalam sinema, direkam langsung di lokasi nyata California pascaperang.',
  },
  {
    slug: 'suddenly-1954',
    tmdbId: 18398,
    title: 'Suddenly',
    year: 1954,
    runtimeMinutes: 77,
    director: 'Lewis Allen',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'classics',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Cinema Archive',
    directMp4Url: 'https://archive.org/download/suddenly/suddenly.mp4',
    archiveUrl: 'https://archive.org/details/suddenly',
    moodTags: ['suspense'],
    companionSlug: 'doa-1950',
    companionNoteEn: 'Frank Sinatra\'s chilling assassin turn paired with Edmond O\'Brien\'s frantic noir odyssey.',
    companionNoteId: 'Peran dingin Frank Sinatra sebagai pembunuh bayaran dipadukan dengan thriller noir Edmond O\'Brien.',
    posterPath: '/v0eQfRMVJtvEkaJjBsSrd6ri1UI.jpg',
    backdropPath: '/mxW3h5E71IOnctX65wRWBTqwm5i.jpg',
    rating: 6.4,
    genresEn: ['Crime', 'Drama', 'Thriller'],
    genresId: ['Kriminal', 'Drama', 'Thriller'],
    synopsisEn:
      'A quiet California town turns into a pressure cooker when a cold-blooded sniper (Frank Sinatra) and his crew commandeer a hilltop family home overlooking the presidential train station.',
    synopsisId:
      'Sebuah kota tenang di California berubah mencekam saat penembak jitu berdarah dingin (Frank Sinatra) menyandera rumah keluarga di puncak bukit yang menghadap stasiun kereta kepresidenan.',
    curatorNoteEn:
      'A taut single-location hostage thriller anchored by Frank Sinatra\'s unnervingly charming turn against type.',
    curatorNoteId:
      'Thriller penyanderaan satu lokasi yang tegang berkat akting tak terduga Frank Sinatra yang tenang namun mengerikan.',
  },
  {
    slug: 'nosferatu-1922',
    tmdbId: 653,
    title: 'Nosferatu',
    year: 1922,
    runtimeMinutes: 94,
    director: 'F.W. Murnau',
    countryEn: 'Germany',
    countryId: 'Jerman',
    category: 'classics',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain Classic',
    licenseLabelId: 'Klasik Domain Publik',
    rightsHolder: 'Public Domain Cinema Archive',
    youtubeId: 'FC6jFoYm3xs',
    moodTags: ['midnight', 'heritage'],
    companionSlug: 'the-cabinet-of-dr-caligari-1920',
    companionNoteEn: 'Pair Murnau\'s haunting vampire silhouette with Robert Wiene\'s expressionist nightmare.',
    companionNoteId: 'Sandingkan siluet vampir ikonik Murnau dengan mimpi buruk ekspresionis karya Robert Wiene.',
    posterPath: '/zv7J85D8CC9qYagAEhPM63CIG6j.jpg',
    backdropPath: '/cA9iGtvjRGJHzDBfrq48l0eyCvA.jpg',
    rating: 7.6,
    genresEn: ['Horror', 'Fantasy'],
    genresId: ['Horor', 'Fantasi'],
    synopsisEn:
      'Real estate agent Thomas Hutter journeys to the Carpathian Mountains to finalize a property deal with the reclusive Count Orlok, unwittingly unleashing a nocturnal plague upon his city.',
    synopsisId:
      'Agen properti Thomas Hutter melakukan perjalanan ke Pegunungan Karpatia untuk menemui bangsawan misterius Count Orlok, tanpa menyadari ia membawa wabah kegelapan pulang ke kotanya.',
    curatorNoteEn:
      'The foundational masterpiece of German Expressionist horror whose chiaroscuro shadows still influence filmmakers a century later.',
    curatorNoteId:
      'Mahakarya horor Ekspresionisme Jerman yang permainan cahaya dan bayangannya terus menginspirasi sineas hingga satu abad kemudian.',
  },
  {
    slug: 'carnival-of-souls-1962',
    tmdbId: 16093,
    title: 'Carnival of Souls',
    year: 1962,
    runtimeMinutes: 78,
    director: 'Herk Harvey',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'classics',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Archive / Shout! Studios',
    directMp4Url: 'https://archive.org/download/CarnivalofSouls/CarnivalOfSouls.mp4',
    youtubeId: '8A0KVxr6XrE',
    archiveUrl: 'https://archive.org/details/CarnivalofSouls',
    moodTags: ['midnight', 'suspense'],
    companionSlug: 'house-on-haunted-hill-1959',
    companionNoteEn: 'Uncanny indie dread meets William Castle\'s theatrical haunted-mansion spectacle.',
    companionNoteId: 'Horor psikologis sunyi berpadu dengan ketegangan rumah berhantu teatrikal William Castle.',
    posterPath: '/9ddPGH7kMe81xznwIKCt17VFUPi.jpg',
    backdropPath: '/esIoQw7VaykfHsw6fx2VltZ1R7U.jpg',
    rating: 7.0,
    genresEn: ['Horror', 'Mystery'],
    genresId: ['Horor', 'Misteri'],
    synopsisEn:
      'After surviving a surreal car crash into a river, church organist Mary Henry relocates to Utah only to be haunted by ghostly apparitions and an eerie abandoned lakeside pavilion.',
    synopsisId:
      'Setelah selamat secara ganjil dari kecelakaan mobil di sungai, organis gereja Mary Henry pindah ke Utah namun terus dihantui penampakan sunyi dan paviliun terbengkalai di tepi danau.',
    curatorNoteEn:
      'A hypnotic, dreamlike psychological horror classic that directly inspired David Lynch and modern indie dread.',
    curatorNoteId:
      'Klasik horor psikologis bernuansa mimpi yang memengaruhi gaya David Lynch dan horor atmosferik modern.',
  },
  {
    slug: 'house-on-haunted-hill-1959',
    tmdbId: 15856,
    title: 'House on Haunted Hill',
    year: 1959,
    runtimeMinutes: 75,
    director: 'William Castle',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'classics',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Cinema Archive',
    directMp4Url:
      'https://archive.org/download/The_House_On_Haunted_Hill/The_House_On_Haunted_Hill_512kb.mp4',
    youtubeId: '-Hfup-CL9ic',
    archiveUrl: 'https://archive.org/details/The_House_On_Haunted_Hill',
    moodTags: ['midnight'],
    companionSlug: 'the-last-man-on-earth-1964',
    companionNoteEn: 'A double bill celebrating horror legend Vincent Price across Gothic mystery and sci-fi dread.',
    companionNoteId: 'Double feature merayakan legenda horor Vincent Price dari misteri Gotik hingga fiksi ilmiah mencekam.',
    posterPath: '/g5kdFt3piV3w1pG65W9sSToJ7HB.jpg',
    backdropPath: '/nxE4O2EFIOfanWkdaCWiBRfwjrn.jpg',
    rating: 6.7,
    genresEn: ['Horror', 'Mystery'],
    genresId: ['Horor', 'Misteri'],
    synopsisEn:
      'Eccentric millionaire Frederick Loren (Vincent Price) offers five strangers $10,000 each if they survive one locked night inside a notoriously haunted mansion.',
    synopsisId:
      'Jutawan eksentrik Frederick Loren (Vincent Price) menawarkan $10.000 kepada lima orang asing bila mereka sanggup bertahan satu malam terkunci di dalam rumah besar berhantu.',
    curatorNoteEn:
      'Vincent Price at his theatrical peak in the quintessential locked-room haunted house thriller.',
    curatorNoteId:
      'Penampilan teatrikal puncak Vincent Price dalam thriller rumah berhantu klasik ruang terkunci.',
  },
  {
    slug: 'the-little-shop-of-horrors-1960',
    tmdbId: 24452,
    title: 'The Little Shop of Horrors',
    year: 1960,
    runtimeMinutes: 72,
    director: 'Roger Corman',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'classics',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Cinema Archive',
    directMp4Url:
      'https://archive.org/download/Little_ShopOf_Horrors.avi/The_Little_Shop_of_Horrors.mp4',
    archiveUrl: 'https://archive.org/details/Little_ShopOf_Horrors.avi',
    moodTags: ['midnight', 'warm'],
    companionSlug: 'plan-9-from-outer-space-1957',
    companionNoteEn: 'Late-night cult double feature: Roger Corman\'s wicked dark comedy and Ed Wood\'s sci-fi folklore.',
    companionNoteId: 'Sesi tengah malam penuh kultus: komedi gelap Roger Corman dan fiksi ilmiah klasik Ed Wood.',
    posterPath: '/s9MrumN9oCfv1rFoEvMLwucWD7V.jpg',
    backdropPath: '/bx0f67nb4VFXAZuIRlz5bG9DTT4.jpg',
    rating: 6.2,
    genresEn: ['Comedy', 'Horror'],
    genresId: ['Komedi', 'Horor'],
    synopsisEn:
      'Clumsy skid-row florist assistant Seymour Krelboyne crossbreeds a strange talking plant that brings fame to the shop while developing an insatiable appetite for human blood.',
    synopsisId:
      'Asisten toko bunga yang kikuk, Seymour Krelboyne, menumbuhkan tanaman ajaib yang bisa berbicara dan membawa ketenaran namun memiliki selera mengerikan terhadap darah manusia.',
    curatorNoteEn:
      'Famously filmed in two days and featuring a young Jack Nicholson in a scene-stealing cameo.',
    curatorNoteId:
      'Terkenal direkam hanya dalam dua hari dan menampilkan cameo awal Jack Nicholson yang mencuri perhatian.',
  },
  {
    slug: 'the-last-man-on-earth-1964',
    tmdbId: 21159,
    title: 'The Last Man on Earth',
    year: 1964,
    runtimeMinutes: 86,
    director: 'Ubaldo Ragona & Sidney Salkow',
    countryEn: 'Italy / United States',
    countryId: 'Italia / Amerika Serikat',
    category: 'scifi',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Cinema Archive',
    directMp4Url:
      'https://archive.org/download/the-last-man-on-earth-1964_20251031/The%20Last%20Man%20on%20Earth%20-%201964/The%20Last%20Man%20on%20Earth%20-%201964.mp4',
    archiveUrl: 'https://archive.org/details/the-last-man-on-earth-1964_20251031',
    moodTags: ['scifi', 'midnight'],
    companionSlug: 'night-of-the-living-dead-1968',
    companionNoteEn: 'Richard Matheson\'s I Am Legend adaptation paired with Romero\'s 1968 genre revolution.',
    companionNoteId: 'Adaptasi pertama novel I Am Legend dipasangkan dengan revolusi horor zombi Romero 1968.',
    posterPath: '/tnBdjQsYS0bvfrrL6PdexThqtUE.jpg',
    backdropPath: '/qkfmLksQuZmuiMpgUlz1IvjTuMy.jpg',
    rating: 6.6,
    genresEn: ['Sci-Fi', 'Horror', 'Drama'],
    genresId: ['Fiksi Ilmiah', 'Horor', 'Drama'],
    synopsisEn:
      'Dr. Robert Morgan (Vincent Price) believes himself the sole immune survivor of a global plague that transformed humanity into nocturnal vampiric creatures besieging his fortified home.',
    synopsisId:
      'Dr. Robert Morgan (Vincent Price) meyakini dirinya satu-satunya penyintas kebal dari wabah global yang mengubah umat manusia menjadi makhluk nokturnal yang mengepung rumahnya setiap malam.',
    curatorNoteEn:
      'The first and most faithful screen adaptation of Richard Matheson\'s landmark novel I Am Legend, shot in stark black-and-white Rome.',
    curatorNoteId:
      'Adaptasi layar lebar pertama sekaligus paling setia terhadap novel legendaris I Am Legend karya Richard Matheson.',
  },
  {
    slug: 'rakka-2017',
    tmdbId: 461955,
    title: 'Rakka',
    year: 2017,
    runtimeMinutes: 22,
    director: 'Neill Blomkamp',
    countryEn: 'Canada / South Africa',
    countryId: 'Kanada / Afrika Selatan',
    category: 'scifi',
    licenseType: 'studio_free',
    licenseLabelEn: 'Official Free Studio Release',
    licenseLabelId: 'Rilis Resmi Gratis Studio',
    rightsHolder: 'Oats Studios',
    youtubeId: 'VjQ2t_yNHQs',
    moodTags: ['scifi', 'suspense'],
    companionSlug: 'zygote-2017',
    companionNoteEn: 'Continue Neill Blomkamp\'s Oats Studios sci-fi anthology with Arctic creature horror.',
    companionNoteId: 'Lanjutkan antologi fiksi ilmiah Oats Studios karya Neill Blomkamp menuju horor Arktik.',
    posterPath: '/4wVeP9BHsQul7CRgdrfiUt1Rds1.jpg',
    backdropPath: '/fGQr2maSQIjLw4RET6XzOKKO9bo.jpg',
    rating: 7.0,
    genresEn: ['Sci-Fi', 'Action', 'Thriller'],
    genresId: ['Fiksi Ilmiah', 'Aksi', 'Thriller'],
    synopsisEn:
      'In a devastated near future where reptilian aliens terraform Earth and enslave humanity, fractured resistance fighters led by Jasper (Sigourney Weaver) mount a desperate counterattack.',
    synopsisId:
      'Di masa depan yang hancur akibat penjajahan alien reptilian yang mengubah atmosfer Bumi, sisa pejuang perlawanan yang dipimpin Jasper (Sigourney Weaver) melancarkan serangan balik terakhir.',
    curatorNoteEn:
      'Feature-grade visual effects and relentless world-building from District 9 director Neill Blomkamp, released free to the public by Oats Studios.',
    curatorNoteId:
      'Efek visual sekelas layar lebar dan pembangunan dunia gelap karya sutradara District 9, Neill Blomkamp, dirilis gratis resmi oleh Oats Studios.',
  },
  {
    slug: 'zygote-2017',
    tmdbId: 464111,
    title: 'Zygote',
    year: 2017,
    runtimeMinutes: 23,
    director: 'Neill Blomkamp',
    countryEn: 'Canada',
    countryId: 'Kanada',
    category: 'scifi',
    licenseType: 'studio_free',
    licenseLabelEn: 'Official Free Studio Release',
    licenseLabelId: 'Rilis Resmi Gratis Studio',
    rightsHolder: 'Oats Studios',
    youtubeId: 'pKWB-MVJ4sQ',
    moodTags: ['scifi', 'midnight'],
    companionSlug: 'firebase-2017',
    companionNoteEn: 'Pair Arctic corridor survival with alternate-history supernatural warfare.',
    companionNoteId: 'Padukan horor bertahan hidup di Arktik dengan fiksi ilmiah perang sejarah alternatif.',
    posterPath: '/lowSe0hdmFdtEuIA6aOVfkPjk1c.jpg',
    backdropPath: '/4umJhUsj8ppev0TA0J0CVJaXeO1.jpg',
    rating: 7.0,
    genresEn: ['Sci-Fi', 'Horror'],
    genresId: ['Fiksi Ilmiah', 'Horor'],
    synopsisEn:
      'Stranded in an isolated Arctic mining facility, two lone survivors (Dakota Fanning and Jose Pablo Cantillo) must evade a terrifying biomechanical creature stalking the corridors.',
    synopsisId:
      'Terjebak di fasilitas tambang Arktik terpencil, dua penyintas terakhir (Dakota Fanning dan Jose Pablo Cantillo) berjuang lolos dari makhluk biomekanis mengerikan yang mengintai lorong gelap.',
    curatorNoteEn:
      'Claustrophobic creature-feature craft echoing The Thing and Alien, officially streamed free by Oats Studios.',
    curatorNoteId:
      'Horor fiksi ilmiah klaustrofobik yang mengingatkan pada The Thing dan Alien, dirilis resmi secara gratis oleh Oats Studios.',
  },
  {
    slug: 'firebase-2017',
    tmdbId: 463800,
    title: 'Firebase',
    year: 2017,
    runtimeMinutes: 27,
    director: 'Neill Blomkamp',
    countryEn: 'Canada',
    countryId: 'Kanada',
    category: 'scifi',
    licenseType: 'studio_free',
    licenseLabelEn: 'Official Free Studio Release',
    licenseLabelId: 'Rilis Resmi Gratis Studio',
    rightsHolder: 'Oats Studios',
    youtubeId: 'Tm0V24IEHao',
    moodTags: ['scifi', 'suspense'],
    companionSlug: 'rakka-2017',
    companionNoteEn: 'Complete the Oats Studios sci-fi trilogy with Sigourney Weaver\'s alien resistance epic.',
    companionNoteId: 'Lengkapi trilogi fiksi ilmiah Oats Studios dengan epik perlawanan alien bersama Sigourney Weaver.',
    posterPath: '/e6qVOjp3QKHrA7k2sAbJSlDXkRM.jpg',
    backdropPath: '/pF8WdJq2lzaYpcEgrjNwR9mp0l6.jpg',
    rating: 6.8,
    genresEn: ['Sci-Fi', 'War', 'Horror'],
    genresId: ['Fiksi Ilmiah', 'Perang', 'Horor'],
    synopsisEn:
      'During the Vietnam War, an American soldier and a covert CIA operative confront the River God, an impossible supernatural entity warping time, matter, and battlefield reality.',
    synopsisId:
      'Di tengah Perang Vietnam, seorang prajurit dan agen rahasia menghadapi entitas supranatural bernama River God yang mampu memutarbalikkan waktu, materi, dan realitas medan tempur.',
    curatorNoteEn:
      'Audacious alternate-history war sci-fi showcasing bold creature design and relentless tension.',
    curatorNoteId:
      'Fiksi ilmiah perang sejarah alternatif penuh ketegangan dengan desain visual yang berani dan intens.',
  },
  {
    slug: 'plan-9-from-outer-space-1957',
    tmdbId: 10513,
    title: 'Plan 9 from Outer Space',
    year: 1957,
    runtimeMinutes: 79,
    director: 'Ed Wood',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'scifi',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Master',
    licenseLabelId: 'Domain Publik · Stream Native 0% Iklan',
    rightsHolder: 'Public Domain Cinema Archive',
    directMp4Url:
      'https://archive.org/download/774-plan-9-from-outer-space/774-Plan9FromOuterSpace.mp4',
    archiveUrl: 'https://archive.org/details/774-plan-9-from-outer-space',
    moodTags: ['midnight', 'scifi'],
    companionSlug: 'the-little-shop-of-horrors-1960',
    companionNoteEn: 'Midnight cult cinema night: pie-tin flying saucers followed by a bloodthirsty houseplant.',
    companionNoteId: 'Malam film kultus: piring terbang klasik dilanjutkan tanaman pemakan daging yang kocak.',
    posterPath: '/bmicZi7PvlnZ9rZqp6QXN2Db0pT.jpg',
    backdropPath: '/9pHCAT1ScILdkhY8ErfOma8W4kB.jpg',
    rating: 4.2,
    genresEn: ['Sci-Fi', 'Horror'],
    genresId: ['Fiksi Ilmiah', 'Horor'],
    synopsisEn:
      'Extraterrestrial visitors unleash "Plan 9", resurrecting Earth\'s dead to prevent humanity from constructing a doomsday weapon capable of destroying the universe.',
    synopsisId:
      'Makhluk luar angkasa menjalankan "Plan 9" dengan membangkitkan arwah di Bumi guna mencegah manusia menciptakan senjata pemusnah semesta.',
    curatorNoteEn:
      'Ed Wood\'s delightfully earnest B-movie legend, celebrated worldwide as the quintessential midnight cult curiosity.',
    curatorNoteId:
      'Legenda film B penuh totalitas karya Ed Wood yang dirayakan dunia sebagai tontonan kultus tengah malam paling ikonik.',
  },
  {
    slug: 'sita-sings-the-blues-2008',
    tmdbId: 20529,
    title: 'Sita Sings the Blues',
    year: 2008,
    runtimeMinutes: 82,
    director: 'Nina Paley',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'animation',
    licenseType: 'cc_zero',
    licenseLabelEn: 'CC0 Public Domain · Native Zero-Ad Feature',
    licenseLabelId: 'CC0 Domain Publik · Animasi Panjang 0% Iklan',
    rightsHolder: 'Nina Paley (CC0 1.0 Dedication)',
    directMp4Url:
      'https://archive.org/download/Sita_Sings_the_Blues/Sita_Sings_the_Blues_DVD_NTSC1.mp4',
    archiveUrl: 'https://archive.org/details/Sita_Sings_the_Blues',
    moodTags: ['warm', 'heritage'],
    companionSlug: 'sintel-2010',
    companionNoteEn: 'Celebrate fearless independent animation, from musical mythology to 3D fantasy craft.',
    companionNoteId: 'Rayakan animasi independen berani, dari mitologi musikal penuh warna hingga fantasi 3D.',
    posterPath: '/hrtW78FNfwFSiIetgey0cR8AT0g.jpg',
    backdropPath: '/u1zRxIN8FLmdXTcGkl2Gt64tREA.jpg',
    rating: 7.0,
    genresEn: ['Animation', 'Musical', 'Comedy'],
    genresId: ['Animasi', 'Musikal', 'Komedi'],
    synopsisEn:
      'A dazzling animated musical weaving the ancient Indian epic Ramayana together with 1920s jazz vocals by Annette Hanshaw and a modern San Francisco breakup.',
    synopsisId:
      'Animasi musikal memukau yang menjalin epos klasik Ramayana bersama lantunan jazz era 1920-an Annette Hanshaw dan kisah patah hati modern di San Francisco.',
    curatorNoteEn:
      'Winner of Berlinale Crystal Bear Special Mention and released freely into the Public Domain (CC0) by creator Nina Paley.',
    curatorNoteId:
      'Peraih penghargaan di Berlinale dan dibebaskan penuh ke Domain Publik (CC0) oleh kreatornya, Nina Paley.',
  },
  {
    slug: 'sprite-fright-2021',
    tmdbId: 891761,
    title: 'Sprite Fright',
    year: 2021,
    runtimeMinutes: 10,
    director: 'Matthew Luhn',
    countryEn: 'Netherlands',
    countryId: 'Belanda',
    category: 'animation',
    licenseType: 'cc_by',
    licenseLabelEn: 'Creative Commons CC BY 4.0',
    licenseLabelId: 'Creative Commons CC BY 4.0',
    rightsHolder: 'Blender Studio',
    youtubeId: '_cMxraX_5RE',
    moodTags: ['short', 'midnight'],
    companionSlug: 'wing-it-2023',
    companionNoteEn: 'Two fast, expressive Blender Studio comedy shorts packed with kinetic cartoon timing.',
    companionNoteId: 'Dua film pendek komedi ekspresif Blender Studio dengan ritme kartun yang segar.',
    posterPath: '/AjWJQOogG4Irpff6K49tzrUTb1s.jpg',
    backdropPath: '/aCMT1okuiKFnyKHdCOez66rJKyT.jpg',
    rating: 7.7,
    genresEn: ['Animation', 'Comedy', 'Horror'],
    genresId: ['Animasi', 'Komedi', 'Horor'],
    synopsisEn:
      'When a rowdy band of 1980s teenagers tramples through a pristine British forest, cute mushroom sprites reveal their hilariously ferocious side.',
    synopsisId:
      'Ketika sekelompok remaja era 1980-an yang ceroboh merusak hutan tenang di Inggris, makhluk jamur mungil yang tampak lucu menunjukkan sisi buas mereka yang kocak.',
    curatorNoteEn:
      'Directed by former Pixar story artist Matthew Luhn, blending razor-sharp comedic timing with tactile stop-motion style.',
    curatorNoteId:
      'Disutradarai mantan story artist Pixar Matthew Luhn, memadukan komedi horor segar dengan gaya animasi taktil yang hidup.',
  },
  {
    slug: 'spring-2019',
    tmdbId: 593048,
    title: 'Spring',
    year: 2019,
    runtimeMinutes: 8,
    director: 'Andy Goralczyk',
    countryEn: 'Netherlands',
    countryId: 'Belanda',
    category: 'animation',
    licenseType: 'cc_by',
    licenseLabelEn: 'Creative Commons CC BY 4.0',
    licenseLabelId: 'Creative Commons CC BY 4.0',
    rightsHolder: 'Blender Studio',
    youtubeId: 'WhWc3b3KhnY',
    moodTags: ['short', 'warm'],
    companionSlug: 'sintel-2010',
    companionNoteEn: 'Pure visual storytelling followed by Blender\'s beloved dragon fantasy quest.',
    companionNoteId: 'Penceritaan visual murni dilanjutkan petualangan fantasi naga ikonik dari Blender.',
    posterPath: '/g5dSJtpoXYCSVx70srSAc3wqNFc.jpg',
    backdropPath: '/lL04DVOu1b64Xoj1EuWHZdtcfaZ.jpg',
    rating: 7.6,
    genresEn: ['Animation', 'Fantasy'],
    genresId: ['Animasi', 'Fantasi'],
    synopsisEn:
      'Above a misty valley locked in endless winter, a fearless young shepherd girl and her loyal dog descend into ancient clouds to awaken the spirits of spring.',
    synopsisId:
      'Di atas lembah berkabut yang membeku oleh musim dingin abadi, seorang gadis penggembala pemberani bersama anjing setianya turun menembus awan purba untuk membangkitkan roh musim semi.',
    curatorNoteEn:
      'Pure visual poetry without a single word of dialogue, celebrating atmospheric lighting and orchestral scoring.',
    curatorNoteId:
      'Puisi visual murni tanpa dialog, menonjolkan tata cahaya atmosferik dan komposisi orkestra yang memukau.',
  },
  {
    slug: 'charge-2022',
    tmdbId: 1062079,
    title: 'Charge',
    year: 2022,
    runtimeMinutes: 4,
    director: 'Hjalti Hjálmarsson',
    countryEn: 'Netherlands',
    countryId: 'Belanda',
    category: 'animation',
    licenseType: 'cc_by',
    licenseLabelEn: 'Creative Commons CC BY 4.0',
    licenseLabelId: 'Creative Commons CC BY 4.0',
    rightsHolder: 'Blender Studio',
    youtubeId: 'UXqq0ZvbOnk',
    moodTags: ['short', 'scifi'],
    companionSlug: 'tears-of-steel-2012',
    companionNoteEn: 'Pair four minutes of cyberpunk precision with Blender\'s live-action VFX sci-fi showcase.',
    companionNoteId: 'Padukan empat menit aksi cyberpunk presisi dengan eksperimen VFX fiksi ilmiah di Amsterdam.',
    posterPath: '/nei66j5yYOsXzX71BUSnzv9kFlZ.jpg',
    backdropPath: '/6ffNzFFj63zrxFUBM9rvvfJ4Qoz.jpg',
    rating: 7.1,
    genresEn: ['Animation', 'Action', 'Sci-Fi'],
    genresId: ['Animasi', 'Aksi', 'Fiksi Ilmiah'],
    synopsisEn:
      'An impoverished scavenger breaks into an automated industrial power station to steal a battery cell, triggering a high-voltage showdown with a relentless security droid.',
    synopsisId:
      'Seorang penyintas menyusup ke pembangkit energi otomatis demi mencuri sel baterai, memicu pertarungan bertegangan tinggi melawan robot penjaga tanpa ampun.',
    curatorNoteEn:
      'Photorealistic cyberpunk lighting and razor-tight kinetic choreography packed into four adrenaline-charged minutes.',
    curatorNoteId:
      'Pencahayaan cyberpunk fotorealistis dan koreografi aksi padat dalam empat menit penuh adrenalin.',
  },
  {
    slug: 'wing-it-2023',
    tmdbId: 1177628,
    title: 'Wing It!',
    year: 2023,
    runtimeMinutes: 4,
    director: 'Rik Schutte',
    countryEn: 'Netherlands',
    countryId: 'Belanda',
    category: 'animation',
    licenseType: 'cc_by',
    licenseLabelEn: 'Creative Commons CC BY 4.0',
    licenseLabelId: 'Creative Commons CC BY 4.0',
    rightsHolder: 'Blender Studio',
    youtubeId: 'u9lj-c29dxI',
    moodTags: ['short', 'warm'],
    companionSlug: 'big-buck-bunny-2008',
    companionNoteEn: 'Pair modern stylized slapstick with Blender\'s timeless forest comedy classic.',
    companionNoteId: 'Sandingkan slapstick penuh gaya modern dengan komedi hutan legendaris Big Buck Bunny.',
    posterPath: '/kVRGAgqUC2u75pLsXgDj14tOsRJ.jpg',
    backdropPath: '/o2G1kW9pCcRo7NmiZhJBm5LcVpH.jpg',
    rating: 7.0,
    genresEn: ['Animation', 'Comedy', 'Family'],
    genresId: ['Animasi', 'Komedi', 'Keluarga'],
    synopsisEn:
      'A determined dog inventor tries to build a working rocket with help from a wonderfully chaotic cat companion, turning their backyard workshop into airborne mayhem.',
    synopsisId:
      'Seekor anjing penemu bertekad membangun roket sungguhan dibantu sahabat kucing yang serba ceroboh, mengubah bengkel halaman belakang mereka menjadi kekacauan penuh tawa.',
    curatorNoteEn:
      'Showcases Blender Studio\'s vibrant 2D-meets-3D painterly shading and razor-sharp comic animation beats.',
    curatorNoteId:
      'Menampilkan teknik shading bergaya lukisan 2D-3D mutakhir Blender Studio dengan ketepatan ritme komedi yang memikat.',
  },
  {
    slug: 'agent-327-2017',
    tmdbId: 457784,
    title: 'Agent 327: Operation Barbershop',
    year: 2017,
    runtimeMinutes: 4,
    director: 'Hjalti Hjálmarsson & Colin Levy',
    countryEn: 'Netherlands',
    countryId: 'Belanda',
    category: 'animation',
    licenseType: 'cc_by',
    licenseLabelEn: 'Creative Commons CC BY 4.0',
    licenseLabelId: 'Creative Commons CC BY 4.0',
    rightsHolder: 'Blender Animation Studio',
    youtubeId: 'mN0zPOpADL4',
    moodTags: ['short', 'suspense'],
    companionSlug: 'charge-2022',
    companionNoteEn: 'Back-to-back micro-action spectacles directed by Blender\'s top animation leads.',
    companionNoteId: 'Tontonan aksi mikro berturut-turut garapan sutradara animasi terbaik Blender.',
    posterPath: '/tSIMZK9XZSIb1dL3iQeTESEZvHw.jpg',
    backdropPath: '/aupI9kV5CawUp02XWnI2l7Ym9SH.jpg',
    rating: 6.9,
    genresEn: ['Animation', 'Action', 'Comedy'],
    genresId: ['Animasi', 'Aksi', 'Komedi'],
    synopsisEn:
      'Dutch secret agent Hendrik IJzerbroot steps into an ordinary Amsterdam barbershop only to face a ruthless undercover assassin armed with razor-sharp surprises.',
    synopsisId:
      'Agen rahasia Belanda Hendrik IJzerbroot memasuki tempat pangkas rambut biasa di Amsterdam yang ternyata jebakan pembunuh bayaran bersenjata tajam.',
    curatorNoteEn:
      'Adapted from Martin Lodewijk\'s beloved Dutch comic strip with sleek European espionage flair.',
    curatorNoteId:
      'Diadaptasi dari komik spionase legendaris Belanda karya Martin Lodewijk dengan koreografi aksi bergaya Eropa.',
  },
  {
    slug: 'big-buck-bunny-2008',
    tmdbId: 10378,
    title: 'Big Buck Bunny',
    year: 2008,
    runtimeMinutes: 10,
    director: 'Sacha Goedegebure',
    countryEn: 'Netherlands',
    countryId: 'Belanda',
    category: 'animation',
    licenseType: 'cc_by',
    licenseLabelEn: 'CC BY 3.0 · Native Zero-Ad Master',
    licenseLabelId: 'CC BY 3.0 · Stream Native 0% Iklan',
    rightsHolder: 'Blender Foundation',
    directMp4Url:
      'https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4',
    youtubeId: 'aqz-KE-bpKQ',
    archiveUrl: 'https://archive.org/details/BigBuckBunny_124',
    moodTags: ['short', 'warm'],
    companionSlug: 'wing-it-2023',
    companionNoteEn: 'See 15 years of open-source animation evolution side-by-side in under 15 minutes.',
    companionNoteId: 'Saksikan evolusi 15 tahun animasi sumber terbuka berdampingan dalam waktu kurang dari 15 menit.',
    posterPath: '/i9jJzvoXET4D9pOkoEwncSdNNER.jpg',
    backdropPath: '/xtdybjRRZ15mCrPOvEld305myys.jpg',
    rating: 6.5,
    genresEn: ['Animation', 'Comedy', 'Family'],
    genresId: ['Animasi', 'Komedi', 'Keluarga'],
    synopsisEn:
      'A gentle giant rabbit enjoys a peaceful morning in the forest until three mischievous rodents push his patience too far, sparking an inventive slapstick comeback.',
    synopsisId:
      'Seekor kelinci raksasa berhati lembut menikmati pagi damai di hutan hingga tiga hewan pengerat jahil menguji kesabarannya, memicu balasan jenaka yang cerdik.',
    curatorNoteEn:
      'The world-famous open cinema classic, streamed directly with zero ads and loved by audiences of all ages.',
    curatorNoteId:
      'Animasi terbuka legendaris dunia yang diputar langsung tanpa iklan sedikit pun dan menghibur segala usia.',
  },
  {
    slug: 'cosmos-laundromat-2015',
    tmdbId: 358332,
    title: 'Cosmos Laundromat',
    year: 2015,
    runtimeMinutes: 12,
    director: 'Mathieu Auvray',
    countryEn: 'Netherlands',
    countryId: 'Belanda',
    category: 'animation',
    licenseType: 'cc_by',
    licenseLabelEn: 'Creative Commons CC BY 4.0',
    licenseLabelId: 'Creative Commons CC BY 4.0',
    rightsHolder: 'Blender Foundation',
    youtubeId: 'Y-rmzh0PI3c',
    moodTags: ['short', 'scifi'],
    companionSlug: 'elephants-dream-2006',
    companionNoteEn: 'Journey through Blender\'s most surreal, philosophical open-animation worlds.',
    companionNoteId: 'Jelajahi dunia animasi terbuka Blender yang paling surealis dan filosofis.',
    posterPath: '/5ZXi0oitpEgAdoJglFTc5SZF9nt.jpg',
    backdropPath: '/f2wABsgj2lIR2dkDEfBZX8p4Iyk.jpg',
    rating: 6.4,
    genresEn: ['Animation', 'Comedy', 'Sci-Fi'],
    genresId: ['Animasi', 'Komedi', 'Fiksi Ilmiah'],
    synopsisEn:
      'On a desolate island, a gloomy sheep named Franck meets a mysterious salesman offering him the gift of a lifetime: endless new lives inside a surreal washing-machine portal.',
    synopsisId:
      'Di sebuah pulau sunyi, seekor domba murung bernama Franck bertemu sales misterius yang menawarkan kesempatan luar biasa: menjalani kehidupan baru melalui portal mesin cuci surealis.',
    curatorNoteEn:
      'Surreal European dark comedy with remarkable character animation and existential charm.',
    curatorNoteId:
      'Komedi gelap surealis bergaya Eropa dengan animasi karakter ekspresif dan sentuhan eksistensial.',
  },
  {
    slug: 'elephants-dream-2006',
    tmdbId: 9761,
    title: 'Elephants Dream',
    year: 2006,
    runtimeMinutes: 11,
    director: 'Bassam Kurdali',
    countryEn: 'Netherlands',
    countryId: 'Belanda',
    category: 'animation',
    licenseType: 'cc_by',
    licenseLabelEn: 'CC BY 2.5 · Native Zero-Ad Master',
    licenseLabelId: 'CC BY 2.5 · Stream Native 0% Iklan',
    rightsHolder: 'Blender Foundation / Orange Open Movie Project',
    directMp4Url: 'https://archive.org/download/ElephantsDream/ed_1024_512kb.mp4',
    archiveUrl: 'https://archive.org/details/ElephantsDream',
    moodTags: ['short', 'scifi'],
    companionSlug: 'cosmos-laundromat-2015',
    companionNoteEn: 'The world\'s very first open movie paired with its philosophical spiritual successor.',
    companionNoteId: 'Film animasi sumber terbuka pertama di dunia dipadukan dengan penerus surealisnya.',
    posterPath: '/9zROtU9TkpZQrOuEaMAp68FOWLK.jpg',
    backdropPath: '/9bJDwuhza19HQcYA99FeslLYmUm.jpg',
    rating: 5.8,
    genresEn: ['Animation', 'Sci-Fi', 'Fantasy'],
    genresId: ['Animasi', 'Fiksi Ilmiah', 'Fantasi'],
    synopsisEn:
      'Two travelers, older guide Proog and skeptical youth Emo, wander deeper into a surreal, impossibly vast biomechanical machine whose shifting corridors reflect their own minds.',
    synopsisId:
      'Dua pengembara, pemandu tua Proog dan pemuda skeptis Emo, menelusuri mesin biomekanis raksasa yang lorong-lorong surealisnya mencerminkan isi pikiran mereka.',
    curatorNoteEn:
      'History\'s first open-source 3D animated film, proving collaborative open cinema could endure.',
    curatorNoteId:
      'Film animasi 3D sumber terbuka pertama dalam sejarah yang membuktikan daya tahan kolaborasi sinema terbuka.',
  },
  {
    slug: 'tears-of-steel-2012',
    tmdbId: 133701,
    title: 'Tears of Steel',
    year: 2012,
    runtimeMinutes: 12,
    director: 'Ian Hubert',
    countryEn: 'Netherlands',
    countryId: 'Belanda',
    category: 'animation',
    licenseType: 'cc_by',
    licenseLabelEn: 'CC BY 3.0 · Native Zero-Ad Master',
    licenseLabelId: 'CC BY 3.0 · Stream Native 0% Iklan',
    rightsHolder: 'Blender Foundation',
    directMp4Url: 'https://archive.org/download/Tears-of-Steel/tears_of_steel_720p.mp4',
    youtubeId: '41hv2tW5Lc4',
    archiveUrl: 'https://archive.org/details/Tears-of-Steel',
    moodTags: ['short', 'scifi'],
    companionSlug: 'charge-2022',
    companionNoteEn: 'Live-action open VFX in futuristic Amsterdam paired with sleek cyberpunk action.',
    companionNoteId: 'Eksperimen VFX terbuka di Amsterdam futuristis dipasangkan dengan aksi cyberpunk padat.',
    posterPath: '/8qy3jRmaHR7f8VZh3iXCqCWfFsH.jpg',
    backdropPath: '/fOy6SL5Zs2PFcNXwqEPIDPrLB1q.jpg',
    rating: 5.7,
    genresEn: ['Sci-Fi', 'Action'],
    genresId: ['Fiksi Ilmiah', 'Aksi'],
    synopsisEn:
      'In a futuristic Amsterdam besieged by destructive robots, a band of warriors and scientists attempt to recreate a pivotal emotional moment from the past to save the world.',
    synopsisId:
      'Di Amsterdam masa depan yang dikepung robot penghancur, sekelompok ilmuwan dan pejuang berupaya mengulang satu momen emosional dari masa lalu demi menyelamatkan dunia.',
    curatorNoteEn:
      'An ambitious live-action and open-VFX sci-fi experiment shot on location in Amsterdam.',
    curatorNoteId:
      'Eksperimen fiksi ilmiah live-action dan VFX terbuka yang direkam langsung di Amsterdam.',
  },
  {
    slug: 'superman-the-mad-scientist-1941',
    tmdbId: 95414,
    title: 'Superman: The Mad Scientist',
    year: 1941,
    runtimeMinutes: 10,
    director: 'Dave Fleischer',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'vintage_animation',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Technicolor',
    licenseLabelId: 'Domain Publik · Technicolor Native 0% Iklan',
    rightsHolder: 'Fleischer Studios (Public Domain)',
    directMp4Url:
      'https://archive.org/download/superman_the_mad_scientist/Superman-01-The_Mad_Scientist.mp4',
    archiveUrl: 'https://archive.org/details/superman_the_mad_scientist',
    moodTags: ['short', 'heritage', 'scifi'],
    companionSlug: 'popeye-meets-sindbad-1936',
    companionNoteEn: 'Double-feature Fleischer Studios\' hand-painted Art Deco animation milestones.',
    companionNoteId: 'Saksikan dua tonggak animasi lukis tangan Art Deco terbaik dari Fleischer Studios.',
    posterPath: '/4DK6wWZTp6v32NUXszkHOPGxm16.jpg',
    backdropPath: '/2XoKGbgecCzEhrjTegjeZGqtCbJ.jpg',
    rating: 6.9,
    genresEn: ['Animation', 'Action', 'Sci-Fi'],
    genresId: ['Animasi', 'Aksi', 'Fiksi Ilmiah'],
    synopsisEn:
      'When a brilliant rogue scientist threatens Metropolis with an electrothanasia ray and abducts Lois Lane, the Man of Steel takes flight in his Academy Award-nominated animated debut.',
    synopsisId:
      'Ketika ilmuwan gila mengancam Metropolis dengan senjata sinar raksasa dan menculik Lois Lane, Superman terbang menyelamatkan kota dalam debut animasi peraih nominasi Oscar.',
    curatorNoteEn:
      'A crowning jewel of 1940s Art Deco rotoscope animation whose visual language directly shaped Batman: The Animated Series and Studio Ghibli.',
    curatorNoteId:
      'Permata animasi Art Deco era 1940-an yang bahasa visualnya secara langsung memengaruhi Batman: The Animated Series hingga Studio Ghibli.',
  },
  {
    slug: 'popeye-meets-sindbad-1936',
    tmdbId: 67713,
    title: 'Popeye the Sailor Meets Sindbad the Sailor',
    year: 1936,
    runtimeMinutes: 17,
    director: 'Dave Fleischer',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'vintage_animation',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Native Zero-Ad Technicolor',
    licenseLabelId: 'Domain Publik · Technicolor Native 0% Iklan',
    rightsHolder: 'Fleischer Studios (Public Domain)',
    directMp4Url:
      'https://archive.org/download/Popeye_meetsSinbadtheSailor/Popeye_meetsSinbadtheSailor_512kb.mp4',
    archiveUrl: 'https://archive.org/details/Popeye_meetsSinbadtheSailor',
    moodTags: ['short', 'warm', 'heritage'],
    companionSlug: 'superman-the-mad-scientist-1941',
    companionNoteEn: 'From Fleischer\'s multiplane Technicolor adventure to Metropolis\'s Art Deco superhero.',
    companionNoteId: 'Dari petualangan Technicolor kamera multiplane Fleischer menuju pahlawan Art Deco Metropolis.',
    posterPath: '/Ae4r3014zCLSbaL9PiiFm9QGWXS.jpg',
    backdropPath: '/v72aGYqPcX5kLD1AVzsTXoxfS4d.jpg',
    rating: 6.7,
    genresEn: ['Animation', 'Adventure', 'Comedy'],
    genresId: ['Animasi', 'Petualangan', 'Komedi'],
    synopsisEn:
      'Boastful island king Sindbad sends a giant roc bird to kidnap Olive Oyl, drawing Popeye into a vibrant Technicolor showdown with monsters and giants.',
    synopsisId:
      'Raja pulau yang angkuh, Sindbad, mengutus burung raksasa untuk menculik Olive Oyl sehingga memicu pertarungan penuh warna Technicolor antara Popeye melawan raksasa dan monster.',
    curatorNoteEn:
      'Selected for the U.S. National Film Registry for its pioneering 3D tabletop stereoptical camera backgrounds.',
    curatorNoteId:
      'Terpilih dalam National Film Registry berkat inovasi latar belakang 3D kamera stereoptikal yang mendahului zamannya.',
  },
  {
    slug: 'apollo-11-16mm-1969',
    tmdbId: 549559,
    isDirectTmdbMatch: false,
    title: 'Apollo 11: NASA 16mm Onboard Archive',
    year: 1969,
    runtimeMinutes: 28,
    director: 'NASA Manned Spacecraft Center',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'documentary',
    licenseType: 'public_domain',
    licenseLabelEn: 'NASA Public Domain · Native Zero-Ad Archive',
    licenseLabelId: 'Domain Publik NASA · Arsip Native 0% Iklan',
    rightsHolder: 'NASA / U.S. Government Public Domain',
    directMp4Url:
      'https://archive.org/download/Apollo1116mmOnboardFilm/apollo11_6_1.mp4',
    archiveUrl: 'https://archive.org/details/Apollo1116mmOnboardFilm',
    moodTags: ['heritage', 'scifi'],
    companionSlug: 'the-battle-of-midway-1942',
    companionNoteEn: 'Two historic 16mm archival reels capturing humanity\'s turning points on film.',
    companionNoteId: 'Dua rekaman arsip 16mm bersejarah yang mengabadikan titik balik penting peradaban manusia.',
    posterPath: '/woLMRroHyoTGoXyxdEeBJEYBFtu.jpg',
    backdropPath: '/el4j0LHk56uH6ErE5FZu2x5UJx8.jpg',
    rating: 7.9,
    genresEn: ['Documentary', 'History', 'Science'],
    genresId: ['Dokumenter', 'Sejarah', 'Sains'],
    synopsisEn:
      'Authentic 16mm NASA Data Acquisition Camera film shot directly aboard Apollo 11 during humanity\'s historic July 1969 voyage to the Moon and back.',
    synopsisId:
      'Rekaman asli kamera 16mm NASA yang diambil langsung dari dalam wahana Apollo 11 selama misi bersejarah pendaratan manusia di Bulan pada Juli 1969.',
    curatorNoteEn:
      'Unadulterated Public Domain NASA spaceflight cinematography preserving the awe and quiet tension of lunar orbit.',
    curatorNoteId:
      'Sinematografi antariksa asli Domain Publik NASA yang merekam ketakjuban dan keheningan orbit Bulan secara autentik.',
  },
  {
    slug: 'the-battle-of-midway-1942',
    tmdbId: 56143,
    title: 'The Battle of Midway',
    year: 1942,
    runtimeMinutes: 18,
    director: 'John Ford',
    countryEn: 'United States',
    countryId: 'Amerika Serikat',
    category: 'documentary',
    licenseType: 'public_domain',
    licenseLabelEn: 'Public Domain · Oscar Winner · Zero-Ad Native',
    licenseLabelId: 'Domain Publik · Peraih Oscar · Native 0% Iklan',
    rightsHolder: 'U.S. Navy / Public Domain Archive',
    directMp4Url:
      'https://archive.org/download/BattleOfMidway/BattleOfMidway_512kb.mp4',
    archiveUrl: 'https://archive.org/details/BattleOfMidway',
    moodTags: ['short', 'heritage'],
    companionSlug: 'apollo-11-16mm-1969',
    companionNoteEn: 'John Ford\'s Oscar-winning Kodachrome field documentary paired with NASA\'s 16mm lunar archive.',
    companionNoteId: 'Dokumenter Kodachrome peraih Oscar karya John Ford dipasangkan dengan arsip Bulan 16mm NASA.',
    posterPath: '/5Hisq6sR3sOveUPeBqidzF7JsQ6.jpg',
    backdropPath: '/k2dlZPa0YbAWUdpAkphVV73iAOL.jpg',
    rating: 6.0,
    genresEn: ['Documentary', 'War', 'History'],
    genresId: ['Dokumenter', 'Perang', 'Sejarah'],
    synopsisEn:
      'Filmed live under enemy bombardment in 16mm Kodachrome by master director John Ford, capturing the pivotal June 1942 Pacific naval engagement at Midway Atoll.',
    synopsisId:
      'Direkam langsung di bawah serangan udara menggunakan film Kodachrome 16mm oleh sutradara legendaris John Ford, mengabadikan pertempuran laut penentu di Atol Midway tahun 1942.',
    curatorNoteEn:
      'Winner of the Academy Award for Best Documentary Feature, shot firsthand by John Ford who was wounded while filming.',
    curatorNoteId:
      'Pemenang Piala Oscar untuk Dokumenter Terbaik, direkam langsung oleh John Ford yang bahkan terluka saat mengambil gambar.',
  },
];

export function isNativeZeroAdFilm(film: ScreeningFilm): boolean {
  return Boolean(film.hlsPath || film.cloudflareUid || film.directMp4Url);
}

export function getScreeningFilmBySlug(slug: string): ScreeningFilm | undefined {
  return SCREENING_CATALOG.find((film) => film.slug === slug);
}

export function getScreeningFilmByTmdbId(tmdbId: number): ScreeningFilm | undefined {
  return SCREENING_CATALOG.find(
    (film) => film.tmdbId === tmdbId && film.isDirectTmdbMatch !== false
  );
}

export function localizeScreeningFilm(film: ScreeningFilm, locale: Locale) {
  return {
    ...film,
    country: locale === 'id' ? film.countryId : film.countryEn,
    licenseLabel: locale === 'id' ? film.licenseLabelId : film.licenseLabelEn,
    genres: locale === 'id' ? film.genresId : film.genresEn,
    synopsis: locale === 'id' ? film.synopsisId : film.synopsisEn,
    curatorNote: locale === 'id' ? film.curatorNoteId : film.curatorNoteEn,
    companionNote: locale === 'id' ? film.companionNoteId : film.companionNoteEn,
    zeroAdNative: isNativeZeroAdFilm(film),
  };
}
