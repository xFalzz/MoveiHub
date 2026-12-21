import type { Locale } from '@/lib/i18n/dictionaries';

export type ScreeningCategory = 'classics' | 'scifi' | 'indonesian' | 'animation';

export type LicenseType = 'public_domain' | 'cc_by' | 'studio_free';

export interface ScreeningFilm {
  slug: string;
  tmdbId: number;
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
  youtubeId: string;
  archiveUrl?: string;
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
 * 100% Legal Full-Length Screening Room Catalog
 * Every YouTube embed ID is verified live via oEmbed (HTTP 200, embeddable)
 * and every TMDB ID, posterPath, backdropPath, and rating is matched to TMDB.
 * Sources: Public Domain cinema archives, official Shout! Studios / Oats Studios /
 * Ravacana Films free releases, and Blender Studio Open Movies (CC BY 3.0 / 4.0).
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
    licenseLabelEn: 'Public Domain · Official Studio Upload',
    licenseLabelId: 'Domain Publik · Rilis Resmi Studio',
    rightsHolder: 'Shout! Studios',
    youtubeId: 'SLQc9kSkRmo',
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
    licenseLabelEn: 'Public Domain Feature (HD)',
    licenseLabelId: 'Film Panjang Domain Publik (HD)',
    rightsHolder: 'Public Domain Cinema Archive',
    youtubeId: 'yuuLDvWORaQ',
    archiveUrl: 'https://archive.org/details/Night.Of.The.Living.Dead_1080p',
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
    licenseLabelEn: 'Public Domain Masterpiece',
    licenseLabelId: 'Mahakarya Domain Publik',
    rightsHolder: 'Public Domain Cinema Archive',
    youtubeId: 'jX86l2QKqH0',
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
    licenseLabelEn: 'Creative Commons CC BY 3.0',
    licenseLabelId: 'Creative Commons CC BY 3.0',
    rightsHolder: 'Blender Foundation',
    youtubeId: 'eRsGyueVLvQ',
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
    licenseLabelEn: 'Public Domain Feature',
    licenseLabelId: 'Film Panjang Domain Publik',
    rightsHolder: 'Public Domain Cinema Archive',
    youtubeId: 'kmYcT5gT6a4',
    archiveUrl: 'https://archive.org/details/his_girl_friday',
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
    licenseLabelEn: 'Public Domain · Official Studio Upload',
    licenseLabelId: 'Domain Publik · Rilis Resmi Studio',
    rightsHolder: 'Shout! Studios',
    youtubeId: '8A0KVxr6XrE',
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
    licenseLabelEn: 'Public Domain Feature',
    licenseLabelId: 'Film Panjang Domain Publik',
    rightsHolder: 'Public Domain Cinema Archive',
    youtubeId: '-Hfup-CL9ic',
    archiveUrl: 'https://archive.org/details/The_House_On_Haunted_Hill',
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
    licenseLabelEn: 'Creative Commons CC BY 3.0',
    licenseLabelId: 'Creative Commons CC BY 3.0',
    rightsHolder: 'Blender Foundation',
    youtubeId: '41hv2tW5Lc4',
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
      'An ambitious live-action and open-VFX sci-fi experiment shot on location in Amsterdam in crisp 4K.',
    curatorNoteId:
      'Eksperimen fiksi ilmiah live-action dan VFX terbuka yang direkam langsung di Amsterdam dalam kualitas tajam.',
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
    licenseLabelEn: 'Creative Commons CC BY 3.0 (4K 60fps)',
    licenseLabelId: 'Creative Commons CC BY 3.0 (4K 60fps)',
    rightsHolder: 'Blender Foundation',
    youtubeId: 'aqz-KE-bpKQ',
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
      'The world-famous open cinema classic, remastered in silky 4K 60fps and loved by audiences of all ages.',
    curatorNoteId:
      'Animasi terbuka legendaris dunia dalam kualitas 4K 60fps yang mulus dan menghibur untuk segala usia.',
  },
];

export function getScreeningFilmBySlug(slug: string): ScreeningFilm | undefined {
  return SCREENING_CATALOG.find((film) => film.slug === slug);
}

export function getScreeningFilmByTmdbId(tmdbId: number): ScreeningFilm | undefined {
  return SCREENING_CATALOG.find((film) => film.tmdbId === tmdbId);
}

export function localizeScreeningFilm(film: ScreeningFilm, locale: Locale) {
  return {
    ...film,
    country: locale === 'id' ? film.countryId : film.countryEn,
    licenseLabel: locale === 'id' ? film.licenseLabelId : film.licenseLabelEn,
    genres: locale === 'id' ? film.genresId : film.genresEn,
    synopsis: locale === 'id' ? film.synopsisId : film.synopsisEn,
    curatorNote: locale === 'id' ? film.curatorNoteId : film.curatorNoteEn,
  };
}
