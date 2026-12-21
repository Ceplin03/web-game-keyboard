export interface LevelConfig {
  id: number;
  code: string;
  name: string;
  description: string;
  gravityBars: number; // 1..5 visual intensity indicator
  wordsCount: number;
  targetWpm: [number, number, number]; // 1, 2, 3 star thresholds
  words: string[];
}

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    code: '01',
    name: 'GRAVITASI',
    description: 'Kata pendek 3–4 huruf untuk pemanasan jari.',
    gravityBars: 1,
    wordsCount: 15,
    targetWpm: [20, 38, 56],
    words: [
      'API', 'AIR', 'BATU', 'KAKI', 'KOPI', 'BOLA', 'AWAN', 'BUMI',
      'KAYU', 'MATA', 'ROTI', 'SUSU', 'GULA', 'LAUT', 'KOTA', 'JARI',
      'DAUN', 'MEJA', 'BUKU', 'KACA', 'EMAS', 'NAGA', 'PAKU', 'SAPI',
    ],
  },
  {
    id: 2,
    code: '02',
    name: 'KILAT',
    description: 'Kata 4–5 huruf sehari-hari dengan ritme cepat.',
    gravityBars: 1,
    wordsCount: 16,
    targetWpm: [24, 42, 60],
    words: [
      'PETIR', 'HUJAN', 'BADAI', 'ANGIN', 'OMBAK', 'SINAR', 'BULAN', 'PAGAR',
      'KURSI', 'LAMPU', 'KUNCI', 'RUMAH', 'TAMAN', 'PASAR', 'KAPAL', 'SUARA',
      'WARNA', 'KABUT', 'SENJA', 'PINTU', 'JAMUR', 'BUNGA', 'KERTAS', 'GELAS',
    ],
  },
  {
    id: 3,
    code: '03',
    name: 'GEMA',
    description: 'Kata 5–7 huruf bertema alam dan gerak.',
    gravityBars: 2,
    wordsCount: 16,
    targetWpm: [28, 46, 65],
    words: [
      'CAHAYA', 'BINTANG', 'LANGIT', 'PELANGI', 'GERHANA', 'KILAUAN', 'MENTARI',
      'SEJUK', 'BERANI', 'TENANG', 'TANGGUH', 'LENTUR', 'CEPAT', 'LOMPAT',
      'TERBANG', 'GEMURUH', 'LENTERA', 'PERMATA', 'SAMUDRA', 'GUNUNG', 'SUNGAI',
    ],
  },
  {
    id: 4,
    code: '04',
    name: 'MEMBARA',
    description: 'Kombinasi konsonan tajam untuk kombo tinggi.',
    gravityBars: 2,
    wordsCount: 17,
    targetWpm: [30, 50, 68],
    words: [
      'GALAKSI', 'SEMESTA', 'KOMET', 'METEOR', 'ORBIT', 'ENERGI', 'VOLTASE',
      'IMPULS', 'ROKET', 'KAPSUL', 'STASIUN', 'RADAR', 'SINYAL', 'KOMPAS',
      'PERISAI', 'PEDANG', 'PANAH', 'BENTENG', 'KESATRIA', 'LAHAR', 'BARAT',
    ],
  },
  {
    id: 5,
    code: '05',
    name: 'NUSANTARA',
    description: 'Kota, pulau, dan kekayaan budaya Indonesia.',
    gravityBars: 2,
    wordsCount: 17,
    targetWpm: [32, 52, 70],
    words: [
      'JAKARTA', 'BANDUNG', 'BALI', 'LOMBOK', 'WAYANG', 'BATIK', 'ANGKLUNG',
      'GAMELAN', 'KOMODO', 'SUMATRA', 'SULAWESI', 'PAPUA', 'MALANG', 'MEDAN',
      'MAKASSAR', 'SEMARANG', 'SURABAYA', 'BOROBUDUR', 'GARUDA', 'MERDEKA',
    ],
  },
  {
    id: 6,
    code: '06',
    name: 'KULINER',
    description: 'Hidangan lezat khas Nusantara yang seru diketik.',
    gravityBars: 3,
    wordsCount: 18,
    targetWpm: [34, 54, 72],
    words: [
      'SATE', 'BAKSO', 'SOTO', 'GUDEG', 'PEMPEK', 'RAWON', 'RENDANG',
      'MARTABAK', 'SAMBAL', 'TEMPE', 'SERABI', 'KLEPON', 'KOLAK', 'CENDOL',
      'KETUPAT', 'PERKEDEL', 'SIOMAY', 'OPOR', 'PECEL', 'KERUPUK', 'BUBUR',
    ],
  },
  {
    id: 7,
    code: '07',
    name: 'TEKNOLOGI',
    description: 'Istilah dunia digital, kode, dan perangkat keras.',
    gravityBars: 3,
    wordsCount: 18,
    targetWpm: [36, 56, 74],
    words: [
      'KODE', 'SERVER', 'JARINGAN', 'LAYAR', 'SISTEM', 'DATA', 'APLIKASI',
      'ROBOT', 'SENSOR', 'MEMORI', 'PROSESOR', 'PIKSEL', 'VEKTOR', 'GRAFIK',
      'MODUL', 'FUNGSI', 'VARIABEL', 'DIGITAL', 'PERANGKAT', 'KANVAS', 'TOMBOL',
    ],
  },
  {
    id: 8,
    code: '08',
    name: 'SAMUDRA',
    description: 'Penjelajahan lautan dalam dan pesisir.',
    gravityBars: 3,
    wordsCount: 18,
    targetWpm: [38, 58, 76],
    words: [
      'PAUS', 'KARANG', 'TERUMBU', 'PENYU', 'GURITA', 'PASANG', 'SURUT',
      'PELABUHAN', 'MERCUSUAR', 'NAHKODA', 'JANGKAR', 'PERAHU', 'PALUNG',
      'PESISIR', 'DERMAGA', 'SELAM', 'NELAYAN', 'BADAI', 'ARUS', 'PANTAI',
    ],
  },
  {
    id: 9,
    code: '09',
    name: 'RIMBA',
    description: 'Hutan tropis, satwa liar, dan pepohonan raksasa.',
    gravityBars: 3,
    wordsCount: 18,
    targetWpm: [40, 60, 78],
    words: [
      'HARIMAU', 'ELANG', 'GAJAH', 'BADAK', 'RUSA', 'KANCIL', 'ORANGUTAN',
      'ANGGREK', 'BAMBU', 'ROTAN', 'BERINGIN', 'LUMUT', 'LEMBAH', 'CURUG',
      'TEBING', 'JEJAK', 'RIMBUN', 'BELANTARA', 'RANTING', 'AKAR', 'SUNGAI',
    ],
  },
  {
    id: 10,
    code: '10',
    name: 'MUSIK',
    description: 'Irama, instrumen, dan harmoni nada.',
    gravityBars: 4,
    wordsCount: 18,
    targetWpm: [42, 62, 80],
    words: [
      'NADA', 'IRAMA', 'MELODI', 'HARMONI', 'AKOR', 'TEMPO', 'GITAR',
      'PIANO', 'BIOLA', 'SERULING', 'GENDANG', 'KENDANG', 'KONSER', 'PANGGUNG',
      'VOKAL', 'SIMFONI', 'SONATA', 'OKTAF', 'RESONANSI', 'DENTING', 'REBAB',
    ],
  },
  {
    id: 11,
    code: '11',
    name: 'ARENA',
    description: 'Kecepatan, strategi, dan semangat olahraga.',
    gravityBars: 4,
    wordsCount: 19,
    targetWpm: [44, 64, 82],
    words: [
      'MARATON', 'RENANG', 'BASKET', 'TENIS', 'PANAHAN', 'ANGGAR', 'TINJU',
      'SEPEDA', 'JUARA', 'MEDALI', 'STADION', 'WASIT', 'STRATEGI', 'STAMINA',
      'TANDING', 'LINTASAN', 'REKOR', 'LATIHAN', 'TANGKAS', 'SPRINT', 'TURNAMEN',
    ],
  },
  {
    id: 12,
    code: '12',
    name: 'SASTRA',
    description: 'Kosakata puitis dan ekspresif Bahasa Indonesia.',
    gravityBars: 4,
    wordsCount: 19,
    targetWpm: [45, 66, 84],
    words: [
      'PUISI', 'SAJAK', 'PROSA', 'NOVEL', 'KISAH', 'HIKAYAT', 'METAFORA',
      'AKSARA', 'TINTA', 'NASKAH', 'PUSTAKA', 'CERITA', 'MAKNA', 'NURANI',
      'SENANDUNG', 'SYAIR', 'EPILOG', 'PROLOG', 'DIKSI', 'KARYA', 'KALIMAT',
    ],
  },
  {
    id: 13,
    code: '13',
    name: 'KOSMOS',
    description: 'Astronomi, fisika modern, dan luar angkasa.',
    gravityBars: 5,
    wordsCount: 20,
    targetWpm: [46, 68, 86],
    words: [
      'NEBULA', 'PULSAR', 'KUASAR', 'GRAVITASI', 'FOTON', 'KUANTUM', 'ATOM',
      'ELEKTRON', 'MAGNET', 'PLASMA', 'SPEKTRUM', 'ASTEROID', 'SATELIT',
      'TELESKOP', 'ATMOSFER', 'CAKRAWALA', 'ANTARIKSA', 'EKSPLANET', 'GERAK', 'MASSA',
    ],
  },
  {
    id: 14,
    code: '14',
    name: 'SUPERNOBA',
    description: 'Kata panjang penuh dinamika untuk melatih daya tahan.',
    gravityBars: 5,
    wordsCount: 20,
    targetWpm: [48, 70, 88],
    words: [
      'GELOMBANG', 'PETUALANG', 'CENDRAWASIH', 'KEDAMAIAN', 'KECEPATAN',
      'KETEPATAN', 'HARMONIS', 'DINAMIS', 'MOMENTUM', 'EKSPLORASI', 'INSPIRASI',
      'KREATIVITAS', 'KOLABORASI', 'ALGORITMA', 'SIMULASI', 'INTERAKTIF',
      'AKSELERASI', 'FREKUENSI', 'NAVIGASI', 'PERJALANAN',
    ],
  },
  {
    id: 15,
    code: '15',
    name: 'MAHAKARYA',
    description: 'Ujian pamungkas 15 level untuk master kecepatan jari.',
    gravityBars: 5,
    wordsCount: 22,
    targetWpm: [52, 74, 92],
    words: [
      'TRANSFORMASI', 'KONSENTRASI', 'KEMERDEKAAN', 'PERADABAN', 'KEBIJAKSANAAN',
      'BERKESINAMBUNGAN', 'PERKEMBANGAN', 'KEBERANIAN', 'PENGALAMAN', 'KESEMPURNAAN',
      'PERJUANGAN', 'KETERAMPILAN', 'KEMENANGAN', 'PERSAHABATAN', 'PENGETAHUAN',
      'KEHARMONISAN', 'BERKOLABORASI', 'MEMPERCEPAT', 'MENYELESAIKAN', 'KEISTIMEWAAN',
      'PERTUALANGAN', 'KEBERHASILAN',
    ],
  },
];

export const SENTENCES_ID: string[] = [
  'LANGIT PAGI INI TERLIHAT SANGAT CERAH DAN TENANG',
  'JARI YANG TERLATIH BISA MENGETIK SECEPAT KILAT',
  'KOPI HANGAT MENEMANI SEMANGAT BERKARYA HARI INI',
  'OMBAK TENANG MENYAPA PANTAI DI WAKTU SENJA',
  'SETIAP KETUKAN TOMBOL MEMBAWA IRAMA DAN ENERGI BARU',
  'BELAJAR HAL BARU MEMBUAT PIKIRAN TETAP TAJAM',
  'BINTANG DI LANGIT MALAM BERSINAR TERANG PENUH HARAPAN',
  'KECEPATAN DAN KETEPATAN ADALAH KUNCI UTAMA MENGETIK',
  'ANGIN SEJUK BERHEMBUS PELAN DI ANTARA PEPOHONAN RINDANG',
  'KREATIVITAS TUMBUH SAAT KITA BERANI MENCOBA IDE BARU',
  'HUJAN RINTIK TURUN MEMBASAHI JALANAN KOTA YANG RAMAI',
  'KOMBO TINGGI TERCAPAI KETIKA FOKUS TETAP TERJAGA',
  'NUSANTARA KAYA AKAN BUDAYA BAHASA DAN KEINDAHAN ALAM',
  'LANGKAH KECIL YANG KONSISTEN MENGHASILKAN KARYA BESAR',
  'CAHAYA MENTARI PAGI MEMBANGUNKAN SEMANGAT UNTUK MAJU',
];

export function pickLevelWords(level: LevelConfig): string[] {
  return shuffle(level.words).slice(0, Math.min(level.wordsCount, level.words.length));
}

export function pickSentences(count = 5): string[] {
  return shuffle(SENTENCES_ID).slice(0, Math.min(count, SENTENCES_ID.length));
}

/** Mixed word stream for Speed Test (Rush) mode */
export function buildSpeedWordPool(): string[] {
  const all = new Set<string>();
  for (const lvl of LEVELS) {
    for (const w of lvl.words) {
      if (w.length <= 10) all.add(w);
    }
  }
  return shuffle(Array.from(all));
}

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
