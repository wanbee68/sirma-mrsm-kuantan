/**
 * Kandungan Rasmi:
 * BAHAGIAN PENDIDIKAN MENENGAH — MAJLIS AMANAH RAKYAT
 * BUKU PANDUAN PENGURUSAN DAN PENTADBIRAN PENERBITAN MAJALAH SEKOLAH (SIRMA)
 */

export interface HandbookScopeItem {
  number: number;
  roleTitle: string;
  duties: string[];
}

export const SIRMA_HANDBOOK = {
  header: {
    agency: 'BAHAGIAN PENDIDIKAN MENENGAH — MAJLIS AMANAH RAKYAT',
    documentTitle:
      'BUKU PANDUAN PENGURUSAN DAN PENTADBIRAN PENERBITAN MAJALAH SEKOLAH (SIRMA)',
  },
  pengenalan: {
    heading: 'PENGENALAN — BADAN WAKIL PELAJAR (BWP) / SIRMA',
    body: 'Jawatankuasa Penerbitan Majalah Sekolah atau singkatannya SIRMA ditubuhkan sebagai sebuah badan penerbitan bahan bercetak, elektronik dan video untuk kegunaan dalam maktab dan kepentingan pelajar-pelajar dan Maktab Rendah Sains MARA ke arah mencapai matlamat dan wawasan pembangunan bangsa dan negara, di samping menjadi landasan atau platform kepada pelajar untuk menonjolkan bakat dan menyubur daya kreativiti dan mengetengahkan bakat kepimpinan serta nilai-nilai kesungguhan dan kerjasama dalam kalangan pelajar.',
  },
  misiIntro:
    'Misi utama SIRMA ialah membantu maktab mencapai matlamat maktab melalui usaha-usaha dan kerjasama yang padu bagi memastikan:',
  misiList: [
    'Moto MRSM "Berdisiplin, Berilmu dan Beramal" adalah dijunjung dan diamalkan oleh setiap pelajar.',
    'Prinsip-prinsip dan etika hidup pelajar MRSM adalah sentiasa dihormati dan diamalkan oleh setiap pelajar.',
    'Setiap pelajar mendapat pimpinan, bimbingan, kemudahan dan perkhidmatan yang sewajarnya mengikut peraturan-peraturan yang ditetapkan.',
  ],
  objektifIntro: 'Dalam misi di atas terkandunglah objektif-objektif SIRMA iaitu:',
  objektifList: [
    'Memupuk dan membina sebuah masyarakat pelajar yang bersatu, berdisiplin, berilmu dan beramal.',
    "Memupuk dan menyuburkan 'budaya ilmu' dan budaya cemerlang di kalangan pelajar-pelajar.",
    'Memupuk dan menyuburkan bakat kepimpinan, kreativiti dan potensi pelajar-pelajar di dalam bidang akademik dan ko-kurikulum.',
    'Memelihara dan mengukuhkan persefahaman, perpaduan dan hubungan kerjasama di antara pelajar dengan guru, kakitangan dan pentadbiran Maktab serta MARA amnya.',
    'Memelihara kepentingan dan kebajikan pelajar mengikut peruntukan-peruntukan yang telah ditetapkan.',
  ],
  perananIntro:
    'Peranan atau tanggungjawab SIRMA ialah menonjolkan bakat dan menyubur daya kreativiti dan mengetengahkan bakat kepimpinan serta nilai-nilai kesungguhan dan kerjasama dalam kalangan pelajar. Antara peranan mutlak SIRMA ialah:',
  perananList: [
    {
      title:
        'Menentukan bahawa semua pelajar mendapat bahan dalam bentuk bercetak, elektronik dan videografi serta menyediakan perkhidmatan yang sewajarnya daripada pihak-pihak yang berkenaan seperti:',
      items: [
        'Kemudahan menerbitkan bahan bercetak',
        'Kemudahan menyebarluas bahan bentuk elektronik',
        'Kemudahan menyediakan bahan bentuk videografi',
        'Kemudahan perkhidmatan merakam gambar',
        'Kemudahan mereka bentuk bahan',
      ],
    },
    {
      title: 'Membantu pihak maktab menjayakan aktiviti atau urusan-urusan berikut:',
      items: [
        'Merakam gambar/video semua aktiviti yang dijalankan dalam dan luar maktab.',
        'Menguruskan penerbitan majalah sekolah tahunan.',
        'Mereka bentuk pelbagai bahan untuk kegunaan dalam maktab.',
        'Menerbitkan bahan siaran berkala untuk disebarkan secara digital dalam media sosial.',
      ],
    },
    {
      title:
        'Terlibat sebagai Ahli Jawatankuasa Siaraya dalam semua aktiviti atau program yang sesuai dan selaras dengan objektif atau tujuan-tujuan yang telah ditetapkan seperti:',
      items: [
        'Majlis ilmu, dialog, ceramah, seminar atau bengkel akademik dan pengetahuan am.',
        'Majlis penerangan kepada pelajar berkaitan dengan urusan pentadbiran dan hal ehwal kebajikan pelajar.',
        'Pertandingan mencungkil bakat dan potensi pelajar di bidang akademik, ko-kurikulum dan daya cipta.',
        'Gerak kerja khidmat masyarakat atau gotong-royong di luar dalam maktab.',
        'Lawatan sambil belajar atau lawatan muhibbah dan program pembangunan sahsiah pelajar.',
      ],
    },
    {
      title: 'Membantu guru-guru dan pihak pentadbiran maktab dalam urusan-urusan seperti:',
      items: [
        'Melaksanakan program atau aktiviti yang sesuai.',
        'Menyediakan bahan penerbitan yang sesuai sama ada secara bercetak atau digital.',
        'Memupuk dan mengembangkan nilai-nilai murni bekerjasama dalam kalangan pelajar-pelajar.',
      ],
    },
  ],
  skopTugas: [
    {
      number: 1,
      roleTitle: 'Presiden',
      duties: [
        'Mempengerusikan Mesyuarat Jawatankuasa Kerja SIRMA.',
        'Memimpin dan mengawasi pergerakan dan pentadbiran am SIRMA.',
        'Mengawasi tingkah laku dan disiplin exco SIRMA.',
        'Bertanggungjawab ke atas setiap aktiviti penerbitan bahan bercetak dan digital yang dilaksanakan atau dihasilkan oleh SIRMA.',
        'Mengesahkan segala perbelanjaan yang dibuat oleh SIRMA bersama dengan Bendahari SIRMA.',
        'Mendapatkan nasihat dan pandangan serta maklumat kepada guru penasihat tentang pentadbiran dan aktiviti SIRMA.',
        'Menjalankan tugas sebagai Penyunting Utama seperti yang diarahkan oleh guru penasihat dari semasa ke semasa.',
      ],
    },
    {
      number: 2,
      roleTitle: 'Timbalan Presiden',
      duties: [
        'Menjalankan tugas yang diarahkan oleh guru penasihat dari semasa ke semasa.',
        'Menggantikan atau menjalankan tugas-tugas Presiden ketika Presiden tidak dapat menjalankan tugasnya atau kekosongan jawatan presiden.',
        'Mempengerusikan perjumpaan berkala atau mana-mana perjumpaan sekiranya diarahkan.',
        'Bertanggungjawab mengurus kerja-kerja penyuntingan bahan yang dihantar oleh pelajar.',
      ],
    },
    {
      number: 3,
      roleTitle: 'Editor 1 (Bahasa Melayu)',
      duties: [
        'Menjadi Editor (Penyunting) kepada bahan berbahasa Melayu dan bertanggungjawab dalam setiap urusan dan pentadbiran penyuntingan bahan yang dihantar pelajar maktab dari semasa ke semasa.',
        'Bertindak sebagai penasihat kepada Presiden dalam hal ehwal kerja menyunting hasil kerja yang dihantar oleh pelajar.',
        'Membantu Presiden dalam menjalankan tugas-tugasnya dari semasa ke semasa mengikut arahan Presiden.',
      ],
    },
    {
      number: 4,
      roleTitle: 'Editor 2 (Bahasa Inggeris)',
      duties: [
        'Menjadi Editor (Penyunting) kepada bahan berbahasa Inggeris dan bertanggungjawab dalam setiap urusan dan pentadbiran penyuntingan bahan yang dihantar pelajar maktab dari semasa ke semasa.',
        'Bertindak sebagai penasihat kepada Presiden dalam hal ehwal kerja menyunting hasil kerja yang dihantar oleh pelajar.',
        'Membantu Presiden dalam menjalankan tugas-tugasnya dari semasa ke semasa mengikut arahan Presiden.',
      ],
    },
    {
      number: 5,
      roleTitle: 'Setiausaha & Penolong Setiausaha',
      duties: [
        'Memanggil dan menentukan tempat dan masa Mesyuarat Bulanan SIRMA bersama Presiden atau Guru Penasihat.',
        'Mencatat, mengedar dan menyimpan rekod/minit-minit mesyuarat SIRMA.',
        'Menyediakan carta organisasi SIRMA.',
        'Membuat susulan/peringatan tentang tindakan yang perlu diambil oleh Presiden/Timbalan Presiden/Naib Presiden/exco berdasarkan keputusan mesyuarat berkenaan.',
        'Bertanggungjawab kepada Presiden atas urusan surat-menyurat dan pentadbiran pejabat SIRMA.',
        'Menjalankan tugas-tugas yang diarahkan oleh Presiden/Guru Penasihat dari semasa ke semasa.',
        'Bertanggungjawab terhadap urusan dan pentadbiran bilik SIRMA.',
      ],
    },
    {
      number: 6,
      roleTitle: 'Bendahari',
      duties: [
        'Mengurus dan menjaga akaun dan pentadbiran kewangan SIRMA.',
        'Menyimpan kira-kira dan menyediakan penyata kewangan SIRMA.',
        'Menyediakan laporan/penyata kewangan SIRMA untuk dibentangkan dalam mesyuarat SKP dan BKP bersama-sama guru Pengetua, Timbalan Pengetua Pembangunan Bakat, penasihat-penasihat SKP dan penasihat-penasihat SIRMA.',
        'Mengesahkan perbelanjaan yang dibuat daripada akaun/tabung SIRMA bersama Presiden.',
        'Bertanggungjawab terhadap urusan dan pentadbiran bilik SIRMA.',
        'Menjalankan tugas-tugas yang diarahkan oleh Presiden/Guru Penasihat dari semasa ke semasa.',
      ],
    },
    {
      number: 7,
      roleTitle: 'Jurugambar',
      duties: [
        'Terlibat secara berkala dalam urusan merakam gambar dalam pelbagai aktiviti dalam dan luar maktab.',
        'Merancang dan melaksanakan aktiviti-aktiviti merakam gambar untuk kegunaan penerbitan bahan berkala.',
        'Merancang dan melaksanakan merakam gambar untuk kegunaan penerbitan majalah sekolah.',
        'Bertanggungjawab ke atas gambar yang dirakam sesuai untuk kegunaan tertentu.',
        'Menyediakan laporan aktiviti merakan gambar setiap bulan dan diserahkan kepada Presiden/Guru Penasihat.',
        'Menjalankan tugas-tugas yang diarahkan Presiden/Guru Penasihat.',
      ],
    },
    {
      number: 8,
      roleTitle: 'Juruvideografi',
      duties: [
        'Terlibat secara berkala dalam urusan merakam video dalam pelbagai aktiviti dalam dan luar maktab.',
        'Merancang dan melaksanakan aktiviti-aktiviti merakam video untuk kegunaan penerbitan bahan berkala.',
        'Merancang dan melaksanakan merakam video untuk kegunaan penerbitan majalah sekolah.',
        'Bertanggungjawab ke atas video yang dirakam sesuai untuk kegunaan tertentu.',
        'Menyediakan laporan aktiviti merakam video setiap bulan dan diserahkan kepada Presiden/Guru Penasihat.',
        'Menjalankan tugas-tugas yang diarahkan Presiden/Guru Penasihat.',
      ],
    },
    {
      number: 9,
      roleTitle: 'Pereka Grafik / Pereka Bentuk',
      duties: [
        'Merancang dan melaksanakan aktiviti-aktiviti mereka bentuk grafik untuk pelbagai kegunaan penerbitan bahan berkala.',
        'Bekerjasama dengan unit lain untuk mengumpul bahan atau gambar dalam bentuk bercetak atau digital untuk kegunaan mereka bentuk bahan.',
        'Bertanggungjawab mereka bentuk bahan bercetak dan digital yang sesuai dan tidak melanggar prinsip-prinsip percetakan.',
        'Menyediakan laporan aktiviti mereka bentuk bahan setiap bulan dan diserahkan kepada Presiden/Guru Penasihat.',
        'Menjalankan tugas-tugas yang diarahkan Presiden/Guru Penasihat.',
      ],
    },
    {
      number: 10,
      roleTitle: 'Penerbitan dan Penyiaran',
      duties: [
        'Bertanggungjawab membantu maktab dalam menerbitkan dan menyiarkan bahan bercetak atau digital untuk disebarkan atau disiarkan demi kepentingan dan kebaikan pelajar-pelajar keseluruhannya.',
        'Bertanggungjawab menerbitkan/membantu kerja-kerja penerbitan atau pencetakan risalah-risalah/berita/majalah tahunan dan sebagainya.',
        'Menjalinkan hubungan silaturahim dengan Exco Maklumat dan Sebaran Am BWP untuk bertukar-tukar maklumat dan tugasan dari masa ke masa.',
        'Menerbitkan Buletin BWP untuk informasi pelajar.',
        'Bertanggungjawab menyebarkan, mengedarkan dan menyiarkan majalah sekolah.',
        'Menyediakan laporan aktiviti-aktiviti biro setiap bulan dan diserahkan kepada Presiden/Guru Penasihat.',
        'Menjalankan tugas-tugas mengikut arahan Presiden/Guru Penasihat.',
      ],
    },
    {
      number: 11,
      roleTitle: 'Unit Jualan & Pengedaran',
      duties: [
        'Bertanggungjawab mengedarkan bahan bercetak dan digital pelajar-pelajar.',
        'Menguruskan kerja-kerja menyimpan dan menyebarkan bahan penerbitan secara berkala.',
        'Memastikan kuantiti bahan yang diterbitkan diterima dan dapat diedarkan mengikut kuantiti yang betul.',
        'Menjalankan tugas-tugas mengikut arahan Presiden/Guru Penasihat.',
      ],
    },
    {
      number: 12,
      roleTitle: 'Tugas-tugas Khas',
      duties: [
        'Bertanggungjawab membantu semua tugasan yang diarahkan oleh Presiden serta guru penasihat.',
        'Menguruskan pelbagai kerja yang diarahkan mengikut kesesuaian keadaan dan keperluan.',
        'Menjalankan tugas-tugas mengikut arahan Presiden/Guru Penasihat.',
      ],
    },
  ] as HandbookScopeItem[],
  jkKecilBiro: {
    intro:
      'Setiap biro hendaklah menubuhkan satu Jawatankuasa Kecil Biro yang terdiri daripada:',
    items: [
      'Pembantu Editor I (Bahasa Melayu)',
      'Pembantu Editor II (Bahasa Inggeris)',
      'Penolong Setiausaha',
      'Tiga Pembantu Jurugambar',
      'Empat orang Ahli Jawatankuasa Tugas-tugas Am',
    ],
    note: 'Semua jawatankuasa dilantik mestilah mendapat persetujuan Presiden SIRMA dan Guru Penasihat.',
  },
  pemilihanAjk: {
    intro:
      'Satu sesi pemilihan AJK SIRMA hendaklah diadakan pada awal sesi persekolahan. Pemilihan tersebut hendaklah dijalankan di bawah kelolaan guru penasihat mengikut garis panduan yang telah ditetapkan.',
    garisPanduan: [
      'Sebanyak 12 orang anggota Jawatankuasa Kerja (EXCO) SIRMA akan dipilih.',
      'Hanya calon-calon yang memenuhi syarat-syarat yang telah ditetapkan oleh Pengetua dan guru penasihat sahaja yang layak dipilih.',
      '12 calon yang dipilih akan dilantik oleh Pengetua melalui guru penasihat memegang jawatan yang difikirkan sesuai dalam Jawatankuasa SIRMA untuk menjalankan tugas dalam tempoh 12 bulan selepas tarikh pemilihan diadakan.',
      'Memilih 10 orang ahli jawatankuasa kecil sebagai pembantu.',
    ],
    kriteria: [
      'Prestasi akademik yang cemerlang dengan PNG 3.00 (Walau bagaimanapun calon mendapat PNG 2.70–2.99 akan dipertimbangkan sekiranya kriteria lain mencukupi dan layak).',
      'Terdiri daripada pelajar Tingkatan 5 dan Tingkatan 4 (exco) dan pelajar Tingkatan 3 (pembantu) yang aktif dan sedia bertugas dalam beban kerja yang banyak.',
      'Penampilan diri dan kebolehan berkomunikasi dengan berkesan.',
      'Mempunyai pengalaman memimpin.',
      'Budi pekerti dan sahsiah yang baik dan mulia.',
      'Berketrampilan serta cemerlang dalam ko-kurikulum.',
      'Mampu menunjukkan mutu disiplin diri.',
      'Faham dengan prinsip-prinsip dan etika peraturan-peraturan disiplin maktab.',
      'Mengawasi dan tidak terjebak dalam kegiatan yang bertentangan dengan peraturan-peraturan maktab, agama dan Negara.',
      'Mengawasi keselamatan dan ketenteraman awam dalam kawasan maktab.',
      'Membantu mana-mana pihak dalam maktab menguruskan rakaman gambar dan video aktiviti.',
      'Mampu menyunting kerja-kerja menyunting dan mereka bentuk bahan dengan kemas, cantik dan memenuhi keperluan pelbagai pihak.',
      'Mampu menguruskan kerja-kerja penerbitan mengikut ketetapan masa dan keperluan dari masa ke masa.',
      'Mampu bekerjasama mengedar dan menyiarkan bahan bercetak dan digital tepat pada masanya.',
    ],
  },
  sumberKewangan: [
    'Gerak kerja SIRMA memerlukan sumber kewangan untuk membolehkan semua proses kerja seperti menyediakan peralatan sesuai (kamera, mesin pencetak, tripod, lampu limpah dan alatan penjagaan peralatan), kertas simili saiz A4 (atau mana-mana saiz sesuai) dan kos percetakan bahan dan majalah sekolah.',
    'Sumber kewangan berasaskan bayaran Yuran Majalah yang dibuat oleh setiap pelajar pada setiap tahun. Sumber kewangan mungkin boleh ditambah menerusi penjualan gambar aktiviti dalam dan luar melibatkan pelajar, guru dan kakitangan maktab serta menghasilkan produk hiliran berasaskan gambar atau produk digital.',
  ],
  perancanganAktiviti: {
    intro:
      'Aktiviti-aktiviti yang dilakukan oleh SIRMA tertakluk kepada keperluan penerbitan bahan bercetak atau digital serta memberikan perkhidmatan merakam gambar dan video untuk pelbagai aktiviti dalam dan luar maktab melibatkan semua pelajar serta guru dan kakitangan. Berikut antara aktiviti yang dilakukan oleh SIRMA:',
    items: [
      'Merakam gambar dan video',
      'Mencetak gambar',
      'Menyiarkan bahan digital dalam bentuk poster, banner atau video',
      'Menerbitkan bahan Buletin BWP',
      'Menerbitkan majalah sekolah',
    ],
  },
};
