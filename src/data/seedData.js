// Data awal (seed) untuk Mode Lokal agar PintarSD langsung bisa dipakai & diuji tanpa setup DB.

export const INITIAL_CLASSES = [
  { id: 'cls-1', name: 'Kelas 1 SD', order: 1 },
  { id: 'cls-2', name: 'Kelas 2 SD', order: 2 },
  { id: 'cls-3', name: 'Kelas 3 SD', order: 3 },
  { id: 'cls-4', name: 'Kelas 4 SD', order: 4 },
  { id: 'cls-5', name: 'Kelas 5 SD', order: 5 },
  { id: 'cls-6', name: 'Kelas 6 SD', order: 6 }
]

export const INITIAL_SUBJECTS = [
  { id: 'sub-mtk', name: 'Matematika', icon: 'Calculator', color: 'indigo' },
  { id: 'sub-bind', name: 'Bahasa Indonesia', icon: 'BookOpen', color: 'rose' },
  { id: 'sub-ipas', name: 'IPAS', icon: 'FlaskConical', color: 'emerald' },
  { id: 'sub-ppkn', name: 'PPKn', icon: 'ShieldCheck', color: 'amber' },
  { id: 'sub-bing', name: 'Bahasa Inggris', icon: 'Languages', color: 'sky' }
]

export const INITIAL_EXAMS = [
  {
    id: 'exam-4-mtk-1',
    class_id: 'cls-4',
    subject_id: 'sub-mtk',
    title: 'UH 1: Pecahan & Operasi Hitung',
    description: 'Latihan ulangan harian pecahan senilai, penjumlahan, dan soal cerita AKM untuk Kelas 4.',
    duration_minutes: 15,
    is_published: true,
    created_at: '2026-12-01T08:00:00.000Z'
  },
  {
    id: 'exam-4-ipas-1',
    class_id: 'cls-4',
    subject_id: 'sub-ipas',
    title: 'PTS Semester 1: Tumbuhan & Energi',
    description: 'Mengenal bagian tumbuhan, fotosintesis, serta perubahan bentuk energi di sekitar kita.',
    duration_minutes: 0,
    is_published: true,
    created_at: '2026-12-03T09:30:00.000Z'
  },
  {
    id: 'exam-1-mtk-1',
    class_id: 'cls-1',
    subject_id: 'sub-mtk',
    title: 'Latihan Santai: Penjumlahan & Pengurangan 1-20',
    description: 'Soal seru tanpa batas waktu untuk melatih berhitung cepat siswa Kelas 1 SD.',
    duration_minutes: 0,
    is_published: true,
    created_at: '2026-12-05T10:00:00.000Z'
  },
  {
    id: 'exam-5-bind-1',
    class_id: 'cls-5',
    subject_id: 'sub-bind',
    title: 'Latihan AKM: Ide Pokok & Kalimat Efektif',
    description: 'Melatih pemahaman bacaan, sinonim, kalimat utama, dan pernyataan benar/salah.',
    duration_minutes: 20,
    is_published: true,
    created_at: '2026-12-08T07:15:00.000Z'
  },
  {
    id: 'exam-6-ppkn-1',
    class_id: 'cls-6',
    subject_id: 'sub-ppkn',
    title: 'Simulasi PAS: Nilai-Nilai Pancasila',
    description: 'Penerapan sila-sila Pancasila dalam kehidupan sehari-hari di sekolah dan masyarakat.',
    duration_minutes: 15,
    is_published: true,
    created_at: '2026-12-10T11:00:00.000Z'
  },
  {
    id: 'exam-3-bing-1',
    class_id: 'cls-3',
    subject_id: 'sub-bing',
    title: 'Daily Practice: Colors, Animals & Numbers',
    description: 'Kosakata dasar bahasa Inggris tentang warna, nama hewan, dan angka.',
    duration_minutes: 10,
    is_published: false,
    created_at: '2026-12-12T14:00:00.000Z'
  }
]

export const INITIAL_QUESTIONS = [
  // === Exam 1: Kelas 4 Matematika (mencakup semua 4 tipe soal!) ===
  {
    id: 'q-4-mtk-1',
    exam_id: 'exam-4-mtk-1',
    type: 'mcq',
    question_text: 'Pecahan yang senilai dengan 1/2 adalah...',
    options_json: [
      { key: 'A', text: '2/3' },
      { key: 'B', text: '2/4' },
      { key: 'C', text: '3/5' },
      { key: 'D', text: '1/4' }
    ],
    correct_answer: 'B',
    explanation: 'Jika pembilang dan penyebut pada 1/2 sama-sama dikalikan 2, hasilnya adalah 2/4. Jadi 1/2 senilai dengan 2/4.',
    is_essay: false,
    order_index: 1
  },
  {
    id: 'q-4-mtk-2',
    exam_id: 'exam-4-mtk-1',
    type: 'mcq',
    question_text: 'Ibu memotong sebuah semangka menjadi 8 bagian sama besar. Rani memakan 3 bagian. Bagian semangka yang dimakan Rani adalah...',
    options_json: [
      { key: 'A', text: '3/5' },
      { key: 'B', text: '5/8' },
      { key: 'C', text: '3/8' },
      { key: 'D', text: '8/3' }
    ],
    correct_answer: 'C',
    explanation: 'Total potongan ada 8 bagian (penyebut) dan yang dimakan Rani ada 3 bagian (pembilang), sehingga pecahannya adalah 3/8.',
    is_essay: false,
    order_index: 2
  },
  {
    id: 'q-4-mtk-3',
    exam_id: 'exam-4-mtk-1',
    type: 'tf',
    question_text: 'Pecahan 3/4 nilainya lebih besar daripada 1/2.',
    options_json: [
      { key: 'Benar', text: 'Benar' },
      { key: 'Salah', text: 'Salah' }
    ],
    correct_answer: 'Benar',
    explanation: '1/2 senilai dengan 2/4. Karena 3/4 lebih besar dari 2/4, maka pernyataan tersebut Benar!',
    is_essay: false,
    order_index: 3
  },
  {
    id: 'q-4-mtk-4',
    exam_id: 'exam-4-mtk-1',
    type: 'short_answer',
    question_text: 'Hasil dari 24 + 18 adalah ... (tulis angkanya saja)',
    options_json: [],
    correct_answer: '42',
    explanation: '24 + 18 = (20 + 10) + (4 + 8) = 30 + 12 = 42.',
    is_essay: false,
    order_index: 4
  },
  {
    id: 'q-4-mtk-5',
    exam_id: 'exam-4-mtk-1',
    type: 'multi_mcq',
    question_text: 'Pilih SEMUA pecahan di bawah ini yang senilai dengan 2/3! (Jawaban lebih dari satu)',
    options_json: [
      { key: 'A', text: '4/6' },
      { key: 'B', text: '3/4' },
      { key: 'C', text: '6/9' },
      { key: 'D', text: '8/12' }
    ],
    correct_answer: JSON.stringify(['A', 'C', 'D']),
    explanation: '2/3 × 2/2 = 4/6, 2/3 × 3/3 = 6/9, dan 2/3 × 4/4 = 8/12. Sedangkan 3/4 tidak senilai dengan 2/3.',
    is_essay: false,
    order_index: 5
  },
  {
    id: 'q-4-mtk-6',
    exam_id: 'exam-4-mtk-1',
    type: 'short_answer',
    question_text: 'Jelaskan dengan bahasamu sendiri bagaimana cara mengetahui apakah dua pecahan itu senilai!',
    options_json: [],
    correct_answer: 'Dengan mengalikan atau membagi pembilang dan penyebut dengan bilangan yang sama (bukan nol).',
    explanation: 'Dua pecahan disebut senilai jika keduanya memiliki nilai yang sama walaupun angkanya berbeda, bisa dicek dengan mengalikan/membagi pembilang dan penyebut dengan angka sama.',
    is_essay: true,
    order_index: 6
  },

  // === Exam 2: Kelas 4 IPAS ===
  {
    id: 'q-4-ipas-1',
    exam_id: 'exam-4-ipas-1',
    type: 'mcq',
    question_text: 'Bagian tumbuhan yang berfungsi menyerap air dan zat hara dari dalam tanah adalah...',
    options_json: [
      { key: 'A', text: 'Daun' },
      { key: 'B', text: 'Akar' },
      { key: 'C', text: 'Bunga' },
      { key: 'D', text: 'Buah' }
    ],
    correct_answer: 'B',
    explanation: 'Akar berada di dalam tanah dan bertugas menyerap air, mineral, serta mengokohkan berdirinya tumbuhan.',
    is_essay: false,
    order_index: 1
  },
  {
    id: 'q-4-ipas-2',
    exam_id: 'exam-4-ipas-1',
    type: 'tf',
    question_text: 'Proses tumbuhan memasak makanannya sendiri dengan bantuan cahaya matahari disebut fotosintesis.',
    options_json: [
      { key: 'Benar', text: 'Benar' },
      { key: 'Salah', text: 'Salah' }
    ],
    correct_answer: 'Benar',
    explanation: 'Fotosintesis terjadi terutama di daun yang memiliki klorofil (zat hijau daun) dengan bantuan cahaya matahari, air, dan karbon dioksida.',
    is_essay: false,
    order_index: 2
  },
  {
    id: 'q-4-ipas-3',
    exam_id: 'exam-4-ipas-1',
    type: 'multi_mcq',
    question_text: 'Pilih dua benda di rumah yang mengubah energi listrik menjadi energi panas!',
    options_json: [
      { key: 'A', text: 'Setrika listrik' },
      { key: 'B', text: 'Kipas angin' },
      { key: 'C', text: 'Penanak nasi (rice cooker)' },
      { key: 'D', text: 'Lampu senter baterai' }
    ],
    correct_answer: JSON.stringify(['A', 'C']),
    explanation: 'Setrika listrik dan penanak nasi mengubah energi listrik menjadi panas. Kipas angin mengubah listrik menjadi gerak.',
    is_essay: false,
    order_index: 3
  },
  {
    id: 'q-4-ipas-4',
    exam_id: 'exam-4-ipas-1',
    type: 'short_answer',
    question_text: 'Gas yang dihasilkan tumbuhan saat fotosintesis dan sangat dibutuhkan manusia untuk bernapas adalah...',
    options_json: [],
    correct_answer: 'oksigen|o2',
    explanation: 'Fotosintesis menghasilkan glukosa (makanan tumbuhan) dan oksigen (O2) yang kita hirup setiap hari.',
    is_essay: false,
    order_index: 4
  },

  // === Exam 3: Kelas 1 Matematika ===
  {
    id: 'q-1-mtk-1',
    exam_id: 'exam-1-mtk-1',
    type: 'mcq',
    question_text: 'Dina punya 6 permen. Kakak memberi Dina 5 permen lagi. Berapa jumlah permen Dina sekarang?',
    options_json: [
      { key: 'A', text: '9' },
      { key: 'B', text: '10' },
      { key: 'C', text: '11' },
      { key: 'D', text: '12' }
    ],
    correct_answer: 'C',
    explanation: '6 + 5 = 11. Hebat! Sekarang permen Dina ada 11 buah.',
    is_essay: false,
    order_index: 1
  },
  {
    id: 'q-1-mtk-2',
    exam_id: 'exam-1-mtk-1',
    type: 'tf',
    question_text: 'Hasil dari 15 dikurangi 5 adalah 10.',
    options_json: [
      { key: 'Benar', text: 'Benar' },
      { key: 'Salah', text: 'Salah' }
    ],
    correct_answer: 'Benar',
    explanation: '15 - 5 = 10, jadi pernyataan ini Benar!',
    is_essay: false,
    order_index: 2
  },
  {
    id: 'q-1-mtk-3',
    exam_id: 'exam-1-mtk-1',
    type: 'short_answer',
    question_text: '8 + 7 = ...',
    options_json: [],
    correct_answer: '15',
    explanation: '8 ditambah 2 jadi 10, lalu ditambah sisa 5 menjadi 15.',
    is_essay: false,
    order_index: 3
  },

  // === Exam 4: Kelas 5 Bahasa Indonesia ===
  {
    id: 'q-5-bind-1',
    exam_id: 'exam-5-bind-1',
    type: 'mcq',
    question_text: 'Sinonim (persamaan kata) dari kata "rajin" adalah...',
    options_json: [
      { key: 'A', text: 'Malas' },
      { key: 'B', text: 'Giat' },
      { key: 'C', text: 'Cepat' },
      { key: 'D', text: 'Pelan' }
    ],
    correct_answer: 'B',
    explanation: 'Sinonim kata "rajin" adalah "giat" atau "tekun". Sedangkan "malas" adalah antonim (lawan kata) dari rajin.',
    is_essay: false,
    order_index: 1
  },
  {
    id: 'q-5-bind-2',
    exam_id: 'exam-5-bind-1',
    type: 'multi_mcq',
    question_text: 'Manakah yang termasuk contoh kata baku dalam Bahasa Indonesia? (Pilih semua yang benar)',
    options_json: [
      { key: 'A', text: 'Apotek' },
      { key: 'B', text: 'Apotik' },
      { key: 'C', text: 'Aktivitas' },
      { key: 'D', text: 'Aktifitas' }
    ],
    correct_answer: JSON.stringify(['A', 'C']),
    explanation: 'Menurut KBBI, penulisan baku yang benar adalah "Apotek" dan "Aktivitas".',
    is_essay: false,
    order_index: 2
  },
  {
    id: 'q-5-bind-3',
    exam_id: 'exam-5-bind-1',
    type: 'tf',
    question_text: 'Huruf kapital selalu digunakan di awal kalimat dan pada huruf pertama nama orang.',
    options_json: [
      { key: 'Benar', text: 'Benar' },
      { key: 'Salah', text: 'Salah' }
    ],
    correct_answer: 'Benar',
    explanation: 'Sesuai EYD, huruf kapital wajib dipakai pada awal kalimat serta huruf pertama nama orang, kota, dan hari.',
    is_essay: false,
    order_index: 3
  },

  // === Exam 5: Kelas 6 PPKn ===
  {
    id: 'q-6-ppkn-1',
    exam_id: 'exam-6-ppkn-1',
    type: 'mcq',
    question_text: 'Bermusyawarah untuk memilih ketua kelas merupakan pengamalan Pancasila sila ke...',
    options_json: [
      { key: 'A', text: 'Sila ke-2' },
      { key: 'B', text: 'Sila ke-3' },
      { key: 'C', text: 'Sila ke-4' },
      { key: 'D', text: 'Sila ke-5' }
    ],
    correct_answer: 'C',
    explanation: 'Musyawarah untuk mufakat mencerminkan Sila ke-4: Kerakyatan yang dipimpin oleh hikmat kebijaksanaan dalam permusyawaratan/perwakilan.',
    is_essay: false,
    order_index: 1
  },
  {
    id: 'q-6-ppkn-2',
    exam_id: 'exam-6-ppkn-1',
    type: 'mcq',
    question_text: 'Lambang sila ketiga Pancasila "Persatuan Indonesia" adalah...',
    options_json: [
      { key: 'A', text: 'Bintang' },
      { key: 'B', text: 'Rantai' },
      { key: 'C', text: 'Pohon Beringin' },
      { key: 'D', text: 'Padi dan Kapas' }
    ],
    correct_answer: 'C',
    explanation: 'Pohon Beringin melambangkan persatuan dan tempat berteduh seluruh rakyat Indonesia.',
    is_essay: false,
    order_index: 2
  },
  {
    id: 'q-6-ppkn-3',
    exam_id: 'exam-6-ppkn-1',
    type: 'multi_mcq',
    question_text: 'Pilih contoh sikap yang mencerminkan persatuan di sekolah!',
    options_json: [
      { key: 'A', text: 'Bekerja sama saat piket kelas' },
      { key: 'B', text: 'Berteman tanpa membeda-bedakan suku' },
      { key: 'C', text: 'Mengejek teman yang berbeda pendapat' },
      { key: 'D', text: 'Menghormati budaya daerah lain' }
    ],
    correct_answer: JSON.stringify(['A', 'B', 'D']),
    explanation: 'Kerja sama, berteman dengan siapa saja, dan menghormati budaya lain memperkuat persatuan di sekolah.',
    is_essay: false,
    order_index: 3
  },

  // === Exam 6: Kelas 3 Bahasa Inggris (Draft) ===
  {
    id: 'q-3-bing-1',
    exam_id: 'exam-3-bing-1',
    type: 'mcq',
    question_text: 'What color is the sky on a sunny day?',
    options_json: [
      { key: 'A', text: 'Blue' },
      { key: 'B', text: 'Green' },
      { key: 'C', text: 'Red' },
      { key: 'D', text: 'Black' }
    ],
    correct_answer: 'A',
    explanation: 'Langit di hari cerah berwarna biru, dalam bahasa Inggris disebut "Blue".',
    is_essay: false,
    order_index: 1
  }
]

export const INITIAL_ATTEMPTS = [
  {
    id: 'att-demo-1',
    exam_id: 'exam-4-mtk-1',
    student_name: 'Nadia Putri',
    student_class: 'Kelas 4 SD',
    score: 80,
    correct_count: 4,
    wrong_count: 1,
    unanswered_count: 0,
    duration_seconds: 245,
    answers_json: {
      'q-4-mtk-1': 'B',
      'q-4-mtk-2': 'C',
      'q-4-mtk-3': 'Benar',
      'q-4-mtk-4': '42',
      'q-4-mtk-5': ['A', 'C'],
      'q-4-mtk-6': 'Mengalikan pembilang dan penyebut dengan angka yang sama.'
    },
    created_at: '2026-12-19T14:20:00.000Z'
  }
]
