export type NavSectionId = 'profil' | 'keahlian' | 'pengalaman' | 'karya' | 'kontak';

export interface NavItem {
  id: NavSectionId;
  label: string;
  href: string;
}

export interface ProfileData {
  name: string;
  fullTitle: string;
  role: string;
  school: string;
  location: string;
  email: string;
  officeHours: string;
  portrait: string;
  portraitAlt: string;
  introVideoUrl?: string;
  kicker: string;
  headline: string;
  bio: string;
  philosophy: string;
  education: string[];
}

export interface ProfileMetric {
  value: string;
  label: string;
  detail: string;
}

export type SkillCategory = 'semua' | 'informatika' | 'kka' | 'pedagogi';

export interface SkillItem {
  id: string;
  name: string;
  category: Exclude<SkillCategory, 'semua'>;
  categoryLabel: string;
  level: number;
  levelText: string;
  note: string;
  sortOrder?: number;
  published?: boolean;
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  institution: string;
  location: string;
  summary: string;
  highlights: string[];
  sortOrder?: number;
  published?: boolean;
}

export type WorkCategory = 'semua' | 'pembelajaran' | 'proyek' | 'video' | 'sertifikat';

export interface WorkItem {
  id: string;
  title: string;
  category: Exclude<WorkCategory, 'semua'>;
  categoryLabel: string;
  year: string;
  issuerOrContext: string;
  summary: string;
  description: string;
  image?: string;
  imageAlt?: string;
  videoUrl?: string;
  credentialCode?: string;
  highlights: string[];
  sortOrder?: number;
  published?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'profil', label: 'Profil Guru', href: '#profil' },
  { id: 'keahlian', label: 'Keahlian', href: '#keahlian' },
  { id: 'pengalaman', label: 'Pengalaman', href: '#pengalaman' },
  { id: 'karya', label: 'Karya', href: '#karya' },
  { id: 'kontak', label: 'Kontak', href: '#kontak' },
];

export const SKILL_CATEGORY_LABELS: Record<Exclude<SkillCategory, 'semua'>, string> = {
  informatika: 'Informatika',
  kka: 'KKA & AI',
  pedagogi: 'Pedagogi',
};

export const WORK_CATEGORY_LABELS: Record<Exclude<WorkCategory, 'semua'>, string> = {
  pembelajaran: 'Karya Pembelajaran',
  proyek: 'Proyek Siswa',
  video: 'Video',
  sertifikat: 'Sertifikat',
};

export const PROFILE_DATA: ProfileData = {
  name: 'Budi Santosa, ST',
  fullTitle: 'Budi Santosa, ST',
  role: 'Guru Informatika & KKA (Koding dan Kecerdasan Artifisial)',
  school: 'SMK Negeri 12 Surabaya',
  location: 'Surabaya, Jawa Timur',
  email: 'budisantosa80@guru.smk.belajar.id',
  officeHours: 'Senin – Jumat, 08.00 – 15.30 WIB',
  portrait: '/assets/aistudio/photo_2024-02-09_22-43-00_efd689ff.jpg',
  portraitAlt: 'Potret resmi Budi Santosa, ST, Guru Informatika dan KKA',
  introVideoUrl: '',
  kicker: 'Pendidik Vokasi · Informatika & KKA',
  headline: 'Membimbing siswa merancang teknologi yang jernih dan bermakna.',
  bio: 'Pendidik Informatika serta Koding dan Kecerdasan Artifisial (KKA) di SMK dengan pengalaman lebih dari dua belas tahun. Berfokus pada pembelajaran berbasis proyek, penguasaan algoritma terapan, serta literasi etika kecerdasan artifisial yang siap diterapkan di dunia kerja.',
  philosophy:
    'Setiap konsep pemrograman dan AI sebaiknya dipahami lewat masalah nyata, sehingga siswa lulus tidak hanya mahir menggunakan alat, tetapi juga mampu berpikir sistematis dan bertanggung jawab.',
  education: ['S1 Teknik (ST) — Teknik Informatika'],
};

export const PROFILE_METRICS: ProfileMetric[] = [
  {
    value: '12+',
    label: 'Tahun Mengajar',
    detail: 'Pendidikan kejuruan informatika sejak 2014',
  },
  {
    value: '850+',
    label: 'Siswa Dibimbing',
    detail: 'Lulusan siap kerja & kompeten bidang TIK',
  },
  {
    value: '24',
    label: 'Modul & Karya Ajar',
    detail: 'Perangkat ajar Informatika & KKA terstruktur',
  },
  {
    value: '9',
    label: 'Sertifikasi Profesi',
    detail: 'Kompetensi nasional & industri teknologi',
  },
];

export const SKILL_CATEGORIES: { id: SkillCategory; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'informatika', label: 'Informatika' },
  { id: 'kka', label: 'KKA & AI' },
  { id: 'pedagogi', label: 'Pedagogi' },
];

export const SKILLS_DATA: SkillItem[] = [
  {
    id: 'python-algoritma',
    name: 'Algoritma & Pemrograman Python',
    category: 'informatika',
    categoryLabel: 'Informatika',
    level: 95,
    levelText: 'Mahir',
    note: 'Struktur data, logika pemecahan masalah, dan otomasi skrip',
    sortOrder: 1,
    published: true,
  },
  {
    id: 'ml-ai-dasar',
    name: 'Kecerdasan Artifisial & Machine Learning Dasar',
    category: 'kka',
    categoryLabel: 'KKA & AI',
    level: 90,
    levelText: 'Mahir',
    note: 'Klasifikasi data, evaluasi model, dan pengenalan visi komputer sederhana',
    sortOrder: 2,
    published: true,
  },
  {
    id: 'web-dev',
    name: 'Pengembangan Web Modern (HTML, CSS, JS, React)',
    category: 'informatika',
    categoryLabel: 'Informatika',
    level: 88,
    levelText: 'Mahir',
    note: 'Antarmuka responsif dan integrasi API untuk proyek kejuruan',
    sortOrder: 3,
    published: true,
  },
  {
    id: 'etika-literasi-ai',
    name: 'Literasi Digital, Prompting & Etika AI',
    category: 'kka',
    categoryLabel: 'KKA & AI',
    level: 94,
    levelText: 'Mahir',
    note: 'Pemanfaatan AI generatif secara kritis, aman, dan berintegritas',
    sortOrder: 4,
    published: true,
  },
  {
    id: 'basis-data',
    name: 'Perancangan Basis Data & SQL',
    category: 'informatika',
    categoryLabel: 'Informatika',
    level: 86,
    levelText: 'Terampil',
    note: 'Pemodelan relasional, normalisasi, dan kueri analitis',
    sortOrder: 5,
    published: true,
  },
  {
    id: 'data-kka',
    name: 'Pengolahan & Visualisasi Data Pendidikan',
    category: 'kka',
    categoryLabel: 'KKA & AI',
    level: 85,
    levelText: 'Terampil',
    note: 'Analisis dataset publik dan pembuatan grafik interpretatif',
    sortOrder: 6,
    published: true,
  },
  {
    id: 'kurikulum-merdeka',
    name: 'Perancangan Modul Ajar & Kurikulum Merdeka',
    category: 'pedagogi',
    categoryLabel: 'Pedagogi',
    level: 96,
    levelText: 'Ahli',
    note: 'Alur tujuan pembelajaran, asesmen autentik, dan diferensiasi kelas',
    sortOrder: 7,
    published: true,
  },
  {
    id: 'pjbl-pembimbingan',
    name: 'Pembelajaran Berbasis Proyek (PjBL) & Coaching',
    category: 'pedagogi',
    categoryLabel: 'Pedagogi',
    level: 92,
    levelText: 'Ahli',
    note: 'Pendampingan produk siswa, LKS SMK, dan kolaborasi industri',
    sortOrder: 8,
    published: true,
  },
];

export const EXPERIENCE_DATA: ExperienceItem[] = [
  {
    id: 'exp-1',
    period: '2025 – Sekarang',
    role: 'Guru Pengampu Informatika & KKA',
    institution: 'SMK Negeri 12 Surabaya',
    location: 'Surabaya',
    summary:
      'Merintis dan mengampu mata pelajaran pilihan Koding dan Kecerdasan Artifisial (KKA) serta Informatika terapan bagi kelas X dan XI.',
    highlights: [
      'Menyusun modul praktik pemrograman Python dan etika AI yang diadopsi lintas program keahlian.',
      'Membina kelompok riset siswa untuk proyek klasifikasi citra dan otomasi lingkungan sekolah.',
      'Memfasilitasi lokakarya pemanfaatan AI yang bertanggung jawab bagi rekan guru sejawat.',
    ],
    sortOrder: 1,
    published: true,
  },
  {
    id: 'exp-2',
    period: '2021 – 2025',
    role: 'Koordinator Laboratorium Komputer & Guru Informatika',
    institution: 'SMK Negeri 12 Surabaya',
    location: 'Surabaya',
    summary:
      'Mengelola infrastruktur dua laboratorium komputer sekaligus mengajar dasar pemrograman, jaringan komputer, dan basis data.',
    highlights: [
      'Memodernisasi tata kelola praktikum dan sistem repositori tugas siswa berbasis web internal.',
      'Meningkatkan kesiapan uji kompetensi keahlian dengan skenario studi kasus industri.',
      'Mendampingi tim siswa meraih penghargaan lomba keterampilan pemrograman tingkat provinsi.',
    ],
    sortOrder: 2,
    published: true,
  },
  {
    id: 'exp-3',
    period: '2018 – 2021',
    role: 'Guru Rekayasa Perangkat Lunak & Pembina Ekskul Coding',
    institution: 'SMK Karya Mandiri',
    location: 'Surabaya',
    summary:
      'Mengampu pemrograman web dan basis data relasional serta membimbing komunitas belajar pemrograman di luar jam pelajaran.',
    highlights: [
      'Mengembangkan silabus pembelajaran berbasis proyek aplikasi kasir dan inventaris sekolah.',
      'Membina lebih dari 120 anggota ekstrakurikuler pemrograman hingga portofolio web pertama.',
      'Menjalin komunikasi magang kerja sama dengan mitra studio perangkat lunak lokal.',
    ],
    sortOrder: 3,
    published: true,
  },
  {
    id: 'exp-4',
    period: '2014 – 2018',
    role: 'Instruktur Teknologi Informasi & Pengembang Media Belajar',
    institution: 'Lembaga Pelatihan Teknologi Nusantara',
    location: 'Yogyakarta',
    summary:
      'Menyelenggarakan pelatihan pemrograman dasar dan perkantoran cerdas sekaligus memproduksi bahan ajar digital interaktif.',
    highlights: [
      'Merancang lembar kerja praktikum algoritma dan HTML/CSS untuk pelajar serta tenaga pengajar.',
      'Melatih lebih dari 300 peserta dari beragam latar belakang pendidikan non-teknis.',
    ],
    sortOrder: 4,
    published: true,
  },
];

export const WORK_CATEGORIES: { id: WorkCategory; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'pembelajaran', label: 'Karya Pembelajaran' },
  { id: 'proyek', label: 'Proyek Siswa' },
  { id: 'video', label: 'Video' },
  { id: 'sertifikat', label: 'Sertifikat' },
];

export const WORKS_DATA: WorkItem[] = [
  {
    id: 'karya-1',
    title: 'Modul Ajar Koding & Kecerdasan Artifisial Kelas X',
    category: 'pembelajaran',
    categoryLabel: 'Karya Pembelajaran',
    year: '2026',
    issuerOrContext: 'Kurikulum Merdeka SMK',
    summary:
      'Buku kerja terstruktur yang membahas berpikir komputasional, Python dasar, pengenalan data, hingga etika kecerdasan artifisial.',
    description:
      'Disusun selama satu semester bersama tim MGMPS Informatika untuk menjembatani teori algoritma dengan latihan praktis yang relevan bagi siswa SMK. Setiap bab dilengkapi studi kasus, lembar observasi proses, dan rubrik asesmen autentik.',
    image: '/src/assets/images/karya_modul_kka_1797998868555.jpg',
    imageAlt: 'Laptop menampilkan kode Python di samping buku modul ajar Informatika dan KKA',
    videoUrl: '',
    credentialCode: '',
    highlights: [
      '8 bab terintegrasi dengan proyek mini akhir semester',
      'Dilengkapi panduan guru dan bank soal berbasis konteks nyata',
      'Format terbuka untuk adaptasi lintas kompetensi keahlian',
    ],
    sortOrder: 1,
    published: true,
  },
  {
    id: 'karya-2',
    title: 'Prototipe Robotik & Klasifikasi Objek di Lab KKA',
    category: 'proyek',
    categoryLabel: 'Proyek Siswa',
    year: '2025',
    issuerOrContext: 'Pembelajaran Berbasis Proyek (PjBL)',
    summary:
      'Pendampingan tim siswa merakit mikrokontroler edukasi yang dipadukan dengan model deteksi sederhana untuk pemilahan benda.',
    description:
      'Melalui skema kerja kelompok lintas peran, siswa mempelajari pengumpulan dataset kecil, pengujian akurasi di lapangan, serta integrasi sensor dan aktuator. Fokus utama kegiatan ini adalah melatih ketelitian pengujian dan dokumentasi rekayasa.',
    image: '/src/assets/images/karya_lab_ai_1797998871385.jpg',
    imageAlt: 'Suasana laboratorium komputer SMK saat siswa mengerjakan proyek robotik dan pemrograman',
    videoUrl: '',
    credentialCode: '',
    highlights: [
      '12 tim siswa menyelesaikan prototipe fungsional dalam 6 minggu',
      'Mengintegrasikan Python, sensor jarak, dan antarmuka pemantauan',
      'Dipresentasikan pada pameran karya vokasi tingkat sekolah',
    ],
    sortOrder: 2,
    published: true,
  },
  {
    id: 'karya-3',
    title: 'Portal Belajar & Bank Latihan Informatika',
    category: 'pembelajaran',
    categoryLabel: 'Karya Pembelajaran',
    year: '2025',
    issuerOrContext: 'Media Digital Internal Sekolah',
    summary:
      'Antarmuka web minimalis untuk mengakses materi ajar, jadwal praktikum laboratorium, serta umpan balik tugas terpusat.',
    description:
      'Dikembangkan sebagai ruang belajar pendukung kelas tatap muka sehingga siswa dapat mengulang materi algoritma, mengunduh dataset latihan, dan memantau progres proyek mingguan dari komputer lab maupun gawai pribadi.',
    image: '/src/assets/images/karya_web_portal_1797998871621.jpg',
    imageAlt: 'Tablet menampilkan antarmuka portal belajar digital di atas meja kerja minimalis',
    videoUrl: '',
    credentialCode: '',
    highlights: [
      'Struktur navigasi ringan dan ramah perangkat layar kecil',
      'Tersedia arsip lembar kerja, kode contoh, dan rubrik penilaian',
      'Memangkas waktu distribusi materi praktik mingguan',
    ],
    sortOrder: 3,
    published: true,
  },
  {
    id: 'karya-4',
    title: 'Lokakarya Literasi AI & Jaringan Saraf Tiruan untuk Guru',
    category: 'pembelajaran',
    categoryLabel: 'Karya Pembelajaran',
    year: '2026',
    issuerOrContext: 'Komunitas Belajar Pendidik',
    summary:
      'Materi paparan dan sesi praktik mengenai cara kerja dasar jaringan saraf tiruan serta integrasi AI etis di ruang kelas.',
    description:
      'Dirancang untuk membantu rekan pendidik lintas mata pelajaran memahami konsep dasar di balik kecerdasan artifisial tanpa istilah teknis yang rumit, lalu merancang skenario asesmen yang tetap mengutamakan nalar orisinal siswa.',
    image: '/src/assets/images/karya_workshop_guru_1797998870659.jpg',
    imageAlt: 'Ruang lokakarya pendidik dengan layar menampilkan diagram jaringan saraf tiruan sederhana',
    videoUrl: '',
    credentialCode: '',
    highlights: [
      'Diikuti oleh 60+ guru dari berbagai mata pelajaran produktif dan umum',
      'Menyertakan contoh panduan penggunaan AI yang transparan bagi siswa',
      'Tindak lanjut pendampingan penyusunan rubrik proyek',
    ],
    sortOrder: 4,
    published: true,
  },
  {
    id: 'cert-1',
    title: 'Sertifikasi Pendidik Profesional Bidang Informatika',
    category: 'sertifikat',
    categoryLabel: 'Sertifikat',
    year: '2024',
    issuerOrContext: 'Kemendikbudristek · PPG Daljab',
    credentialCode: 'SERDIK / INF-2024-0842',
    summary:
      'Pengakuan kompetensi pedagogik, profesional, sosial, dan kepribadian dalam pengajaran Informatika jenjang SMK.',
    description:
      'Diperoleh setelah menyelesaikan rangkaian pendalaman materi keilmuan informatika, pengembangan perangkat pembelajaran inovatif, praktik pengalaman lapangan terbimbing, dan uji kompetensi nasional.',
    image: '',
    imageAlt: '',
    videoUrl: '',
    highlights: [
      'Bidang studi tersertifikasi: Teknik Komputer & Informatika',
      'Fokus pengembangan: model Problem & Project Based Learning',
      'Status aktif dalam registrasi pendidik nasional',
    ],
    sortOrder: 5,
    published: true,
  },
  {
    id: 'cert-2',
    title: 'Sertifikat Kompetensi Fasilitator KKA & Kecerdasan Artifisial',
    category: 'sertifikat',
    categoryLabel: 'Sertifikat',
    year: '2025',
    issuerOrContext: 'Program Penguatan Guru Vokasi',
    credentialCode: 'KKA / FAC-2025-1190',
    summary:
      'Pelatihan intensif kurikulum Koding dan Kecerdasan Artifisial mencakup Python terapan, literasi data, dan etika teknologi.',
    description:
      'Program peningkatan kompetensi khusus guru pengampu KKA guna mengakselerasi pengajaran pemrograman berorientasi masa depan dan prinsip keamanan digital di satuan pendidikan menengah kejuruan.',
    image: '',
    imageAlt: '',
    videoUrl: '',
    highlights: [
      '120 jam pelajaran teori, praktik lab, dan peer-teaching',
      'Menghasilkan satu paket modul ajar siap implementasi',
      'Mandat pengimbasan kepada komunitas belajar guru daerah',
    ],
    sortOrder: 6,
    published: true,
  },
];
