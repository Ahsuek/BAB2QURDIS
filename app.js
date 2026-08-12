/* =========================================================
   UJIAN YANG TIDAK KAMU PILIH
   Simulasi refleksi diri — sabar, husnuzan, integritas,
   ketahanan mental, kedewasaan emosi.
   Semua skor bersifat tersembunyi dari siswa.
   ========================================================= */

(function () {
  "use strict";

  // ---------------------------------------------------------
  // STATE
  // ---------------------------------------------------------
  const state = {
    nama: "",
    kelas: "",
    absen: "",
    currentIndex: 0,
    jawabanSoal: [], // { situasi, pilihan, teks }
    scores: {
      sabar: 0,
      husnuzan: 0,
      integritas: 0,
      ketahananMental: 0,
      kedewasaanEmosi: 0,
    },
    pendingInterludeAfter: null,
  };

  const TRAITS = ["sabar", "husnuzan", "integritas", "ketahananMental", "kedewasaanEmosi"];
  const MAX_PER_CHOICE = 3;

  // ---------------------------------------------------------
  // 20 SITUASI
  // Setiap opsi memiliki trade-off: kelebihan di sebagian trait,
  // kekurangan di trait lain. Tidak ada huruf yang selalu benar.
  // Profil dirotasi antar huruf agar tidak ada pola jawaban tunggal.
  //
  // Profil:
  //   P1 (Empatik/Sabar)   : sabar 3, husnuzan 3, integritas 2, ketahananMental 1, kedewasaanEmosi 2
  //   P2 (Prinsip/Tangguh) : sabar 2, husnuzan 1, integritas 3, ketahananMental 3, kedewasaanEmosi 2
  //   P3 (Reflektif/Tangguh): sabar 1, husnuzan 2, integritas 2, ketahananMental 3, kedewasaanEmosi 3
  //   P4 (Seimbang)        : sabar 2, husnuzan 2, integritas 2, ketahananMental 2, kedewasaanEmosi 2
  // ---------------------------------------------------------
  const situations = [
    // Q1: A=P1, B=P2, C=P3, D=P4
    {
      title: "Situasi 1",
      narrative: [
        "Temanmu diterima di kampus impiannya.",
        "Kampus yang diam-diam juga kamu impikan.",
        "Ia mengirim pesan: \u201cAlhamdulillah aku lolos.\u201d",
      ],
      choices: [
        { text: "Mengucapkan selamat dengan tulus dan ikut merayakan kebahagiaannya", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
        { text: "Mengucapkan selamat, lalu segera fokus kembali pada persiapanmu sendiri", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
        { text: "Merasa sedih sebentar, tapi tetap mengapresiasi pencapaiannya", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
        { text: "Mengucapkan selamat dan bertanya tentang pengalamannya", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
      ],
    },
    // Q2: A=P2, B=P3, C=P4, D=P1
    {
      title: "Situasi 2",
      narrative: [
        "Kamu diterima di kampus pilihan pertama.",
        "Tapi biaya kuliahnya jauh di luar kemampuan orang tuamu.",
        "Sementara itu, ada kampus lain yang lebih terjangkau namun bukan pilihan hatimu.",
      ],
      choices: [
        { text: "Mencari beasiswa atau kerja paruh waktu sambil tetap mengejar kampus impian", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
        { text: "Mendiskusikan perasaanmu tentang kampus impian dengan orang tua secara jujur", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
        { text: "Mendiskusikan kondisi keuangan bersama orang tua dan mencari jalan keluar bersama", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
        { text: "Menerima dengan lapang dada dan memilih kampus yang terjangkau tanpa mengeluh", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
      ],
    },
    // Q3: A=P3, B=P4, C=P1, D=P2
    {
      title: "Situasi 3",
      narrative: [
        "Malam sebelum ujian, seorang teman mengirimkan bocoran soal yang ia dapat entah dari mana.",
        "\u201cPakai aja, semua orang juga pakai kok,\u201d katanya.",
      ],
      choices: [
        { text: "Merasa tergoda sebentar, tapi akhirnya menolak karena tidak ingin melanggar aturan", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
        { text: "Menolak dengan sopan dan menyarankan temanmu untuk tidak menyebarkan bocoran", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
        { text: "Menolak dengan tenang tanpa menghakimi temanmu", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
        { text: "Menolak tegas dan melaporkan kejadian ini kepada guru", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
      ],
    },
    // Q4: A=P4, B=P1, C=P2, D=P3
    {
      title: "Situasi 4",
      narrative: [
        "Nilai ulanganmu turun drastis dibanding biasanya.",
        "Kamu sudah merasa belajar cukup keras.",
      ],
      choices: [
        { text: "Mengevaluasi cara belajarmu dan bertanya pada guru bagian mana yang perlu diperbaiki", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
        { text: "Menerima hasil ini dengan tenang dan mencoba lagi di kesempatan berikutnya", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
        { text: "Menganalisis kesalahanmu secara detail dan membuat rencana belajar baru", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
        { text: "Merasa kecewa sebentar, lalu mencari dukungan dari teman atau guru", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
      ],
    },
    // Q5: A=P1, B=P2, C=P3, D=P4
    {
      title: "Situasi 5",
      narrative: [
        "Sahabat dekatmu belakangan ini terasa berubah.",
        "Ia lebih sering menyendiri, jarang membalas chat, dan seperti menjauh tanpa alasan jelas.",
      ],
      choices: [
        { text: "Menanyakan kabarnya secara personal tanpa menuduh atau berasumsi buruk", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
        { text: "Memberi ruang dulu, tapi tetap siap membantu jika ia butuh", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
        { text: "Mengamati perubahannya dan mencoba memahami apa yang mungkin ia alami", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
        { text: "Menghubunginya dan menawarkan diri untuk sekadar mendengarkan", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
      ],
    },
    // Q6: A=P2, B=P3, C=P4, D=P1
    {
      title: "Situasi 6",
      narrative: [
        "Kamu gagal dalam seleksi organisasi atau lomba yang sudah kamu persiapkan cukup lama.",
        "Ada rasa malu karena sudah bercerita ke banyak orang sebelumnya.",
      ],
      choices: [
        { text: "Meminta masukan dari panitia untuk perbaikan ke depan", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
        { text: "Menerima kegagalan dan memberi waktu untuk memproses perasaanmu", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
        { text: "Menerima hasilnya dan bercerita apa adanya pada orang terdekat", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
        { text: "Menerima dengan lapang dada dan tidak menyalahkan siapa pun", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
      ],
    },
    // Q7: A=P3, B=P4, C=P1, D=P2
    {
      title: "Situasi 7",
      narrative: [
        "Orang tuamu memintamu membantu urusan keluarga di tengah minggu ujian sekolah yang padat.",
        "Kamu merasa waktu belajarmu jadi terganggu.",
      ],
      choices: [
        { text: "Membantu sambil jujur menyampaikan bahwa kamu sedang banyak ujian", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
        { text: "Membantu dengan ikhlas sambil mengatur ulang waktu belajarmu", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
        { text: "Membantu dengan sabar tanpa mengeluh", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
        { text: "Membantu, tapi juga menegaskan batasan waktu belajarmu", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
      ],
    },
    // Q8: A=P4, B=P1, C=P2, D=P3
    {
      title: "Situasi 8",
      narrative: [
        "Kamu melihat unggahan teman-teman seangkatan yang terlihat sangat bahagia dan berprestasi di media sosial.",
        "Hidupmu sendiri terasa biasa saja belakangan ini.",
      ],
      choices: [
        { text: "Menyadari bahwa media sosial hanya menampilkan sebagian kecil kehidupan orang", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
        { text: "Menerima bahwa setiap orang punya jalannya masing-masing", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
        { text: "Fokus pada progresmu sendiri dan tidak membandingkan diri dengan orang lain", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
        { text: "Merasa minder sesaat, tapi tetap melanjutkan aktivitasmu", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
      ],
    },
    // Q9: A=P1, B=P2, C=P3, D=P4
    {
      title: "Situasi 9",
      narrative: [
        "Gurumu mengkritik hasil tugasmu di depan kelas dengan cukup blak-blakan.",
        "Kamu merasa malu, meski sebagian kritik itu ada benarnya.",
      ],
      choices: [
        { text: "Mendengarkan dengan tenang dan menerima kritik tanpa membela diri", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
        { text: "Mendengarkan, mengakui bagian yang benar, lalu memperbaikinya", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
        { text: "Merasa malu sebentar, tapi tetap mengambil pelajaran dari kritik itu", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
        { text: "Mendengarkan dengan terbuka dan bertanya jika ada yang kurang jelas", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
      ],
    },
    // Q10: A=P2, B=P3, C=P4, D=P1
    {
      title: "Situasi 10",
      narrative: [
        "Kamu sudah berdoa dan berusaha untuk sesuatu yang sangat kamu inginkan.",
        "Namun sampai sekarang, hal itu belum juga terkabul.",
      ],
      choices: [
        { text: "Tetap berusaha dan berdoa, percaya bahwa waktu terbaik bukan selalu yang kamu tentukan", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
        { text: "Merasa sedih tapi tetap menjalani hari-hari seperti biasa", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
        { text: "Menerima bahwa ada hal di luar kendalimu dan terus berikhtiar", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
        { text: "Tetap bersabar dan yakin ada hikmah di balik setiap penantian", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
      ],
    },
    // Q11: A=P3, B=P4, C=P1, D=P2
    {
      title: "Situasi 11",
      narrative: [
        "Pengumuman beasiswa yang kamu tunggu-tunggu keluar.",
        "Namanya tidak ada di daftar penerima, sementara beberapa temanmu lolos.",
      ],
      choices: [
        { text: "Merasa kecewa, tapi tetap turut senang untuk teman yang lolos", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
        { text: "Mengevaluasi berkas dan persiapanmu, lalu mencari peluang lain", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
        { text: "Menerima hasilnya dengan tenang dan tidak berprasangka buruk", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
        { text: "Menganalisis kekuranganmu dan membuat strategi baru untuk beasiswa berikutnya", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
      ],
    },
    // Q12: A=P4, B=P1, C=P2, D=P3
    {
      title: "Situasi 12",
      narrative: [
        "Kamu baru tahu bahwa rahasia yang kamu percayakan pada seorang teman ternyata dibocorkan olehnya ke orang lain.",
      ],
      choices: [
        { text: "Membicarakannya langsung dengan tenang untuk mengetahui alasannya", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
        { text: "Memaafkan dan memberi kesempatan kedua tanpa memperpanjang masalah", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
        { text: "Menegaskan bahwa tindakannya melanggar kepercayaanmu", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
        { text: "Merasa sakit hati, tapi mencoba memahami sudut pandangnya", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
      ],
    },
    // Q13: A=P1, B=P2, C=P3, D=P4
    {
      title: "Situasi 13",
      narrative: [
        "Kamu punya rencana hidup yang kamu yakini benar untuk masa depanmu.",
        "Tapi orang tuamu tidak setuju dan menginginkan arah yang berbeda.",
      ],
      choices: [
        { text: "Mendengarkan alasan orang tua dengan tenang dan menerima keputusan mereka", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
        { text: "Menjelaskan sudut pandangmu dengan tegas tanpa memaksakan kehendak", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
        { text: "Mengikuti keinginan orang tua dulu sambil perlahan mencari titik temu", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
        { text: "Mendiskusikan kedua pilihan secara terbuka dan mencari solusi bersama", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
      ],
    },
    // Q14: A=P2, B=P3, C=P4, D=P1
    {
      title: "Situasi 14",
      narrative: [
        "Ada kesempatan untuk mendapatkan keuntungan besar, tapi caranya sedikit melanggar aturan dan kemungkinan besar tidak akan ketahuan.",
      ],
      choices: [
        { text: "Menolak tegas karena nilai yang kamu pegang lebih penting", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
        { text: "Merasa ragu-ragu cukup lama, tapi akhirnya memilih menolak", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
        { text: "Menolak dengan sopan dan menjelaskan alasannya", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
        { text: "Menolak dengan tenang tanpa menghakimi orang yang menawarkan", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
      ],
    },
    // Q15: A=P3, B=P4, C=P1, D=P2
    {
      title: "Situasi 15",
      narrative: [
        "Kamu melakukan kesalahan besar yang berdampak pada orang lain, bukan hanya pada dirimu sendiri.",
      ],
      choices: [
        { text: "Mengakui kesalahan dan meminta maaf, meski merasa sangat malu", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
        { text: "Mengakui kesalahan secara terbuka dan berusaha memperbaiki dampaknya", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
        { text: "Mengakui kesalahan dengan rendah hati tanpa mencari alasan", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
        { text: "Mengakui kesalahan, meminta maaf, dan membuat rencana perbaikan yang jelas", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
      ],
    },
    // Q16: A=P4, B=P1, C=P2, D=P3
    {
      title: "Situasi 16",
      narrative: [
        "Seorang teman yang dulu selevel denganmu kini jauh lebih unggul, baik prestasi maupun pengakuan dari orang-orang sekitar.",
      ],
      choices: [
        { text: "Menjadikannya motivasi tanpa kehilangan rasa syukur atas pencapaianmu sendiri", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
        { text: "Menerima bahwa setiap orang punya kelebihan masing-masing", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
        { text: "Fokus pada pengembangan dirimu sendiri tanpa membandingkan", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
        { text: "Merasa tertinggal sesaat, lalu kembali fokus pada progresmu sendiri", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
      ],
    },
    // Q17: A=P1, B=P2, C=P3, D=P4
    {
      title: "Situasi 17",
      narrative: [
        "Rencana besar yang sudah kamu susun matang-matang gagal total karena hal yang di luar kendalimu.",
      ],
      choices: [
        { text: "Menerima kenyataan dengan tenang dan tidak menyalahkan siapa pun", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
        { text: "Menerima kenyataan, mengambil pelajaran, lalu menyusun rencana baru", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
        { text: "Butuh waktu untuk kecewa dulu sebelum bisa bangkit", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
        { text: "Mengevaluasi apa yang bisa diperbaiki dan mencoba pendekatan baru", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
      ],
    },
    // Q18: A=P2, B=P3, C=P4, D=P1
    {
      title: "Situasi 18",
      narrative: [
        "Kamu dihadapkan pada dua pilihan: jalur yang aman dan pasti, atau jalur yang penuh risiko tapi sesuai dengan impianmu.",
      ],
      choices: [
        { text: "Memilih impianmu setelah mempertimbangkan risikonya dengan matang", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
        { text: "Memilih jalur aman dulu sambil tetap merawat impianmu", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
        { text: "Mempertimbangkan kedua pilihan secara matang sebelum memutuskan", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
        { text: "Menerima jalur yang aman dengan tenang dan bersyukur", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
      ],
    },
    // Q19: A=P3, B=P4, C=P1, D=P2
    {
      title: "Situasi 19",
      narrative: [
        "Ini bukan kegagalan pertamamu di bidang yang sama. Sudah beberapa kali kamu mencoba dan hasilnya tetap sama.",
      ],
      choices: [
        { text: "Merasa lelah, tapi tetap mencoba dengan cara yang berbeda", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
        { text: "Mengevaluasi ulang pendekatanmu dan mencoba dengan cara yang berbeda", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
        { text: "Tetap bersabar dan yakin bahwa usaha tidak akan mengkhianati hasil", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
        { text: "Menganalisis kegagalanmu secara mendalam dan membuat strategi baru", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
      ],
    },
    // Q20: A=P4, B=P1, C=P2, D=P3
    {
      title: "Situasi 20",
      narrative: [
        "Kamu sudah membayangkan masa depanmu akan seperti apa.",
        "Namun kenyataan yang kamu hadapi sekarang jauh berbeda dari bayangan itu.",
      ],
      choices: [
        { text: "Menerima bahwa hidup tidak selalu sesuai rencana, lalu menyusun ulang harapan", scores: { sabar: 2, husnuzan: 2, integritas: 2, ketahananMental: 2, kedewasaanEmosi: 2 } },
        { text: "Menerima kenyataan dengan lapang dada dan tetap bersyukur", scores: { sabar: 3, husnuzan: 3, integritas: 2, ketahananMental: 1, kedewasaanEmosi: 2 } },
        { text: "Mengevaluasi kembali tujuanmu dan membuat rencana baru yang realistis", scores: { sabar: 2, husnuzan: 1, integritas: 3, ketahananMental: 3, kedewasaanEmosi: 2 } },
        { text: "Merasa kehilangan arah sesaat, tapi tetap berusaha mencari makna", scores: { sabar: 1, husnuzan: 2, integritas: 2, ketahananMental: 3, kedewasaanEmosi: 3 } },
      ],
    },
  ];

  // ---------------------------------------------------------
  // REFLEKSI ANTARA (muncul setiap 5 soal)
  // Dipilih berdasarkan trait dengan rata-rata terendah sejauh ini.
  // ---------------------------------------------------------
  const interludeBank = {
    sabar: [
      "Kamu mulai sering memilih jalan cepat dibanding menunggu dengan tenang.",
      "Ada kegelisahan yang muncul setiap kali sesuatu tidak berjalan sesuai waktumu.",
    ],
    husnuzan: [
      "Kamu mulai lebih mudah berprasangka terhadap keadaan atau orang lain.",
      "Beberapa kali kamu menyimpulkan sesuatu sebelum benar-benar mengetahui ceritanya.",
    ],
    integritas: [
      "Kamu mulai sering memilih kenyamanan dibanding prinsip.",
      "Beberapa keputusanmu lebih dipengaruhi rasa aman daripada apa yang kamu yakini benar.",
    ],
    ketahananMental: [
      "Kegagalan tampak lebih berat bagimu belakangan ini dibanding biasanya.",
      "Kamu cenderung menyerah lebih cepat ketika hasil tidak sesuai harapan.",
    ],
    kedewasaanEmosi: [
      "Kamu cenderung menghindari konflik yang tidak nyaman.",
      "Beberapa emosi tampak kamu simpan sendiri daripada kamu hadapi secara langsung.",
    ],
  };

  function pickInterlude() {
    let lowestTrait = TRAITS[0];
    let lowestVal = Infinity;
    TRAITS.forEach((t) => {
      if (state.scores[t] < lowestVal) {
        lowestVal = state.scores[t];
        lowestTrait = t;
      }
    });
    const options = interludeBank[lowestTrait];
    return options[Math.floor(Math.random() * options.length)];
  }

  // ---------------------------------------------------------
  // ENDINGS
  // ---------------------------------------------------------
  const endings = {
    overthinker: {
      title: "The Overthinker",
      description:
        "Kamu adalah pribadi yang memikirkan segala sesuatu secara mendalam. Setiap keputusan kamu timbang berulang-ulang, kadang sampai lupa bahwa hidup tetap berjalan sementara kamu masih berpikir. Kecenderungan ini lahir dari niat baik: kamu tidak ingin salah langkah, tidak ingin mengecewakan siapa pun, dan tidak ingin menyesal di kemudian hari. Namun terlalu lama berputar dalam pikiran membuatmu kadang kehilangan momentum untuk benar-benar bertindak. Ketenangan yang kamu cari sering kali datang lebih lambat dari yang kamu butuhkan, karena kamu masih sibuk menimbang kemungkinan-kemungkinan yang belum tentu terjadi. Kabar baiknya, kedalaman berpikir ini adalah kekuatan besar jika kamu belajar memberi batas waktu pada dirimu sendiri untuk memutuskan dan bergerak. Belajar memercayai proses, dan menerima bahwa tidak semua hal bisa dipastikan sebelum dijalani, akan membawamu pada ketenangan yang selama ini kamu cari.",
    },
    peoplePleaser: {
      title: "The People Pleaser",
      description:
        "Kamu memiliki kepedulian yang besar terhadap perasaan orang lain. Kamu sering mendahulukan kenyamanan orang di sekitarmu, bahkan ketika hal itu membuatmu harus menahan pendapat atau kebutuhanmu sendiri. Ini menunjukkan hati yang lembut dan empati yang tulus, sesuatu yang tidak semua orang miliki. Namun di beberapa titik, kamu perlu berlatih menyampaikan kebenaran meski itu berisiko membuat orang lain kecewa. Menjaga hubungan baik dengan orang lain penting, tapi bukan berarti kamu harus mengorbankan kejujuran dan prinsipmu sendiri untuk itu. Belajar berkata jujur dengan cara yang baik, dan menerima bahwa tidak semua orang akan selalu senang dengan pilihanmu, adalah langkah penting menuju kedewasaan yang lebih utuh. Kepedulianmu adalah kekuatan, selama kamu juga belajar menghargai dirimu sendiri di dalamnya.",
    },
    survivor: {
      title: "The Survivor",
      description:
        "Kamu adalah pribadi yang tangguh. Ketika keadaan sulit datang, kamu tidak mudah runtuh. Kamu terbiasa bangkit, mencari jalan keluar, dan terus melangkah meski hasilnya belum tentu sesuai harapan. Ketahanan ini terbentuk dari pengalaman menghadapi berbagai ujian yang tidak selalu kamu pilih, namun tetap kamu jalani sebaik mungkin. Kekuatanmu terletak pada kemampuan untuk terus berjalan bahkan ketika situasi tidak ideal. Namun perlu diingat, menjadi tangguh bukan berarti kamu harus selalu kuat sendirian. Sesekali berhenti sejenak untuk merasakan, memproses, dan meminta bantuan dari orang lain bukanlah tanda kelemahan. Justru itu bagian dari ketahanan yang sesungguhnya. Teruslah melangkah, tapi jangan lupa memberi ruang bagi dirimu untuk beristirahat dan disembuhkan.",
    },
    pragmatist: {
      title: "The Pragmatist",
      description:
        "Kamu adalah pribadi yang berpegang teguh pada prinsip dan berpikir secara realistis dalam mengambil keputusan. Kamu tidak mudah tergoda jalan pintas, dan lebih memilih cara yang benar meski mungkin lebih panjang atau lebih sulit. Kejujuran dan konsistensi menjadi fondasi dari caramu menjalani hidup. Kamu percaya bahwa hasil yang baik harus lahir dari proses yang baik pula. Sikap ini membuatmu menjadi pribadi yang dapat dipercaya oleh orang-orang di sekitarmu. Namun perlu diingat, dunia tidak selalu hitam putih, dan terkadang ketegasan prinsip perlu diimbangi dengan kelembutan dalam memahami situasi orang lain. Teruslah berpegang pada nilai-nilaimu, sambil tetap membuka ruang untuk empati dan fleksibilitas ketika keadaan membutuhkannya.",
    },
    seeker: {
      title: "The Seeker",
      description:
        "Kamu sedang dalam proses mencari dan menemukan dirimu sendiri. Tidak semua keputusanmu konsisten, tidak semua responsmu sempurna, dan itu adalah hal yang wajar. Kamu masih belajar memahami mana yang benar-benar prinsip, mana yang sekadar kebiasaan, dan mana yang perlu diperbaiki. Keterbukaanmu untuk terus belajar dan bertumbuh adalah kekuatan besar yang tidak semua orang miliki. Kamu tidak takut mengakui bahwa kamu belum punya semua jawaban, dan itu menunjukkan kejujuran pada diri sendiri. Perjalanan mencari jati diri memang tidak instan, dan tidak apa-apa jika prosesmu terlihat berantakan dari luar. Yang penting, kamu terus bergerak maju, mengevaluasi diri, dan tidak berhenti bertanya siapa dirimu yang sesungguhnya ingin kamu jadi.",
    },
    resilientBeliever: {
      title: "The Resilient Believer",
      description:
        "Kamu menghadapi ujian hidup dengan kesabaran dan prasangka baik yang kuat, baik pada Tuhan maupun pada sesama. Ketika sesuatu tidak berjalan sesuai harapan, kamu tidak mudah putus asa atau berburuk sangka. Kamu percaya bahwa di balik setiap kesulitan ada hikmah yang belum tentu kamu pahami sekarang. Kepercayaan ini menjadi sumber kekuatan yang membuatmu mampu bertahan dalam situasi yang berat sekalipun. Sikap tenang dan penuh harapmu juga memengaruhi orang-orang di sekitarmu untuk tidak mudah menyerah. Namun kesabaran yang sesungguhnya juga perlu diiringi dengan usaha nyata, bukan sekadar menunggu. Teruslah menjaga keseimbangan antara berserah dan berikhtiar, karena keduanya adalah dua sisi dari satu keyakinan yang utuh.",
    },
    matureBeliever: {
      title: "The Mature Believer",
      description:
        "Kamu menunjukkan kematangan yang jarang dimiliki banyak orang di usiamu. Kesabaran, prasangka baik, integritas, ketahanan mental, dan kedewasaan emosi tampak seimbang dalam caramu merespons berbagai ujian hidup. Kamu tidak hanya bertahan menghadapi kesulitan, tapi juga tetap menjaga kejujuran dan empati di tengah tekanan. Kamu mampu menerima kenyataan yang tidak sesuai harapan tanpa kehilangan arah, dan tetap berpegang pada nilai-nilai yang kamu yakini benar. Kematangan ini bukan berarti kamu tidak pernah goyah, tapi kamu punya fondasi yang cukup kuat untuk kembali menemukan keseimbangan setelah goyah. Teruslah rawat kualitas ini, karena dunia membutuhkan lebih banyak orang yang mampu menghadapi ujian yang tidak mereka pilih dengan kepala dan hati yang tenang.",
    },
  };

  // ---------------------------------------------------------
  // CALCULATE BALANCE
  // Mengukur keseimbangan profil berdasarkan:
  // - selisih trait tertinggi dan terendah (spread)
  // - standar deviasi (semakin kecil semakin seimbang)
  // - skor keseimbangan 0-100
  // ---------------------------------------------------------
  function calculateBalance(pct) {
    const values = TRAITS.map((t) => pct[t]);
    const max = Math.max.apply(null, values);
    const min = Math.min.apply(null, values);
    const avg = values.reduce(function (a, b) { return a + b; }, 0) / values.length;
    const spread = max - min;

    // Standar deviasi
    const variance = values.reduce(function (sum, v) {
      return sum + Math.pow(v - avg, 2);
    }, 0) / values.length;
    const stdDev = Math.sqrt(variance);

    // Skor keseimbangan: 100 - (stdDev * 2), dibatasi 0-100
    // Semakin kecil stdDev, semakin tinggi skor keseimbangan
    const balanceScore = Math.max(0, Math.min(100, 100 - (stdDev * 2)));

    return {
      score: balanceScore,
      spread: spread,
      max: max,
      min: min,
      avg: avg,
      stdDev: stdDev,
    };
  }

  // ---------------------------------------------------------
  // PATTERN ANALYSIS
  // Menganalisis pola jawaban pemain untuk memberikan
  // umpan balik yang lebih personal dan kredibel.
  // ---------------------------------------------------------
  function analyzePatterns() {
    const patterns = [];

    // 1. Analisis huruf dominan
    const letterCount = { A: 0, B: 0, C: 0, D: 0 };
    state.jawabanSoal.forEach(function (j) {
      letterCount[j.pilihan]++;
    });
    const total = state.jawabanSoal.length;
    const entries = Object.keys(letterCount).map(function (k) {
      return { letter: k, count: letterCount[k] };
    }).sort(function (a, b) { return b.count - a.count; });
    const dominant = entries[0];
    const dominantPct = (dominant.count / total) * 100;

    if (dominantPct > 50) {
      patterns.push(
        "Kamu cenderung memilih satu pola jawaban secara konsisten (opsi " +
        dominant.letter + " sebanyak " + Math.round(dominantPct) + "%)."
      );
    }

    // 2. Analisis trait tendencies
    const maxPossible = situations.length * MAX_PER_CHOICE;
    const pct = {};
    TRAITS.forEach(function (t) {
      pct[t] = (state.scores[t] / maxPossible) * 100;
    });

    // Pola: sabar tinggi, ketahananMental rendah
    if (pct.sabar >= 60 && pct.ketahananMental <= 40) {
      patterns.push("Kamu sering memilih kesabaran dan menunggu, tapi kadang kurang berani mengambil risiko.");
    }

    // Pola: husnuzan tinggi, integritas rendah
    if (pct.husnuzan >= 60 && pct.integritas <= 40) {
      patterns.push("Kamu lebih sering mendahulukan hubungan dibanding prinsip.");
    }

    // Pola: integritas tinggi, kedewasaanEmosi rendah
    if (pct.integritas >= 60 && pct.kedewasaanEmosi <= 40) {
      patterns.push("Kamu cenderung memegang prinsip dengan teguh, tapi kadang kurang fleksibel secara emosional.");
    }

    // Pola: ketahananMental tinggi, husnuzan rendah
    if (pct.ketahananMental >= 60 && pct.husnuzan <= 40) {
      patterns.push("Kamu cenderung bertahan dan berjuang, tapi kadang kurang percaya pada orang lain.");
    }

    // Pola: kedewasaanEmosi tinggi, sabar rendah
    if (pct.kedewasaanEmosi >= 60 && pct.sabar <= 40) {
      patterns.push("Kamu cenderung reflektif dan emosional, tapi kadang kurang sabar dalam proses.");
    }

    // Pola: sabar tinggi, kedewasaanEmosi rendah
    if (pct.sabar >= 60 && pct.kedewasaanEmosi <= 40) {
      patterns.push("Kamu cenderung menahan diri, tapi kadang kurang mengekspresikan perasaanmu.");
    }

    // Pola: husnuzan tinggi, ketahananMental rendah
    if (pct.husnuzan >= 60 && pct.ketahananMental <= 40) {
      patterns.push("Kamu cenderung percaya pada orang lain, tapi kadang kurang tahan terhadap tekanan.");
    }

    // Pola: integritas tinggi, husnuzan rendah
    if (pct.integritas >= 60 && pct.husnuzan <= 40) {
      patterns.push("Kamu cenderung memilih kebenaran meski berisiko membuat orang lain tidak nyaman.");
    }

    // Pola: seimbang
    const spread = Math.max.apply(null, TRAITS.map(function (t) { return pct[t]; })) -
      Math.min.apply(null, TRAITS.map(function (t) { return pct[t]; }));
    if (spread <= 20 && TRAITS.every(function (t) { return pct[t] >= 60; })) {
      patterns.push("Profilmu cukup seimbang di semua aspek.");
    }

    // Pola: rata-rata rendah (menghindari keterlibatan)
    const avg = TRAITS.reduce(function (sum, t) { return sum + pct[t]; }, 0) / TRAITS.length;
    if (avg < 50) {
      patterns.push("Kamu cenderung memilih respons yang menghindari keterlibatan dalam banyak situasi.");
    }

    // Pola: rata-rata sangat tinggi
    if (avg >= 75) {
      patterns.push("Kamu cenderung memilih respons yang matang dan terukur dalam hampir semua situasi.");
    }

    return patterns;
  }

  // ---------------------------------------------------------
  // DETERMINE ENDING
  // Ending ditentukan oleh:
  // - keseimbangan trait
  // - konsistensi keputusan
  // - kedewasaan pengambilan keputusan
  // ---------------------------------------------------------
  function determineEnding() {
    const pct = {};
    const maxPossible = situations.length * MAX_PER_CHOICE;
    TRAITS.forEach(function (t) {
      pct[t] = (state.scores[t] / maxPossible) * 100;
    });

    const average = TRAITS.reduce(function (sum, t) { return sum + pct[t]; }, 0) / TRAITS.length;
    const sorted = TRAITS.slice().sort(function (a, b) { return pct[b] - pct[a]; });
    const highest = sorted[0];
    const lowest = sorted[sorted.length - 1];
    const balance = calculateBalance(pct);

    // Cek pola huruf dominan
    const letterCount = { A: 0, B: 0, C: 0, D: 0 };
    state.jawabanSoal.forEach(function (j) {
      letterCount[j.pilihan]++;
    });
    const total = state.jawabanSoal.length;
    const dominantPct = Math.max.apply(null, Object.keys(letterCount).map(function (k) {
      return letterCount[k];
    })) / total * 100;
    const hasDominantPattern = dominantPct > 60;

    // Kriteria Mature Believer:
    // - semua trait minimal 70
    // - selisih trait tertinggi dan terendah <= 20
    // - balance score tinggi (>= 80)
    // - tidak dominan satu pola jawaban
    const allHigh = TRAITS.every(function (t) { return pct[t] >= 70; });
    const balanced = balance.spread <= 20;
    const noDominantPattern = !hasDominantPattern;

    if (allHigh && balanced && noDominantPattern && balance.score >= 80) {
      return endings.matureBeliever;
    }

    // Resilient Believer: sabar + husnuzan tinggi
    if (pct.sabar >= 60 && pct.husnuzan >= 60 && (highest === "sabar" || highest === "husnuzan")) {
      return endings.resilientBeliever;
    }

    // Pragmatist: integritas dominan dengan selisih besar
    if (highest === "integritas" && pct.integritas - pct[lowest] >= 15) {
      return endings.pragmatist;
    }

    // Survivor: ketahananMental dominan
    if (highest === "ketahananMental" && pct.ketahananMental >= 55) {
      return endings.survivor;
    }

    // People Pleaser: husnuzan tinggi, integritas rendah
    if (pct.husnuzan >= 55 && pct.integritas <= 40) {
      return endings.peoplePleaser;
    }

    // Overthinker: kedewasaanEmosi dan sabar rendah
    if (pct.kedewasaanEmosi <= 40 && pct.sabar <= 40) {
      return endings.overthinker;
    }

    // Seeker: rata-rata rendah atau tidak ada pola yang jelas
    if (average < 55) {
      return endings.seeker;
    }

    return endings.seeker;
  }

  // ---------------------------------------------------------
  // DOM REFERENCES
  // ---------------------------------------------------------
  const screens = {
    start: document.getElementById("screen-start"),
    situation: document.getElementById("screen-situation"),
    interlude: document.getElementById("screen-interlude"),
    mirror: document.getElementById("screen-mirror"),
    ending: document.getElementById("screen-ending"),
    reflection: document.getElementById("screen-reflection"),
    done: document.getElementById("screen-done"),
  };

  function showScreen(name) {
    Object.keys(screens).forEach(function (k) {
      screens[k].classList.remove("screen--active");
    });
    screens[name].classList.add("screen--active");
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }

  function retriggerFade(cardEl) {
    cardEl.classList.remove("fade-in");
    // force reflow to restart animation
    void cardEl.offsetWidth;
    cardEl.classList.add("fade-in");
  }

  // ---------------------------------------------------------
  // START FORM
  // ---------------------------------------------------------
  document.getElementById("form-start").addEventListener("submit", function (e) {
    e.preventDefault();
    state.nama = document.getElementById("input-nama").value.trim();
    state.kelas = document.getElementById("input-kelas").value.trim();
    state.absen = document.getElementById("input-absen").value.trim();
    state.currentIndex = 0;
    renderSituation();
    showScreen("situation");
  });

  // ---------------------------------------------------------
  // RENDER SITUATION
  // ---------------------------------------------------------
  function renderSituation() {
    const idx = state.currentIndex;
    const situation = situations[idx];

    document.getElementById("situation-counter").textContent =
      "Soal " + (idx + 1) + " dari " + situations.length;
    document.getElementById("progress-fill").style.width =
      (((idx) / situations.length) * 100) + "%";

    document.getElementById("situation-title").textContent = situation.title;

    const narrativeEl = document.getElementById("situation-narrative");
    narrativeEl.innerHTML = "";
    situation.narrative.forEach(function (line) {
      const p = document.createElement("p");
      p.textContent = line;
      narrativeEl.appendChild(p);
    });

    const choiceList = document.getElementById("choice-list");
    choiceList.innerHTML = "";
    const letters = ["A", "B", "C", "D"];
    situation.choices.forEach(function (choice, i) {
      const btn = document.createElement("button");
      btn.className = "choice-btn";
      btn.type = "button";
      btn.innerHTML =
        '<span class="choice-letter">' + letters[i] + "</span><span>" + choice.text + "</span>";
      btn.addEventListener("click", function () {
        // Brief visual confirmation before advancing — UI only, no effect on scoring/logic.
        const allButtons = choiceList.querySelectorAll(".choice-btn");
        allButtons.forEach(function (b) { b.disabled = true; });
        btn.classList.add("choice-btn--selected");
        setTimeout(function () {
          selectChoice(idx, i, choice);
        }, 260);
      });
      choiceList.appendChild(btn);
    });

    retriggerFade(document.getElementById("card-situation"));
  }

  // ---------------------------------------------------------
  // HANDLE CHOICE SELECTION
  // ---------------------------------------------------------
  function selectChoice(situationIdx, choiceIdx, choice) {
    TRAITS.forEach(function (t) {
      state.scores[t] += choice.scores[t] || 0;
    });

    state.jawabanSoal.push({
      situasi: situationIdx + 1,
      pilihan: ["A", "B", "C", "D"][choiceIdx],
      teks: choice.text,
    });

    const questionNumber = situationIdx + 1;
    state.currentIndex += 1;

    const isInterludePoint = questionNumber % 5 === 0 && questionNumber !== situations.length;

    if (isInterludePoint) {
      showInterlude();
    } else if (state.currentIndex >= situations.length) {
      showMirror();
    } else {
      renderSituation();
      showScreen("situation");
    }
  }

  function showInterlude() {
    document.getElementById("interlude-text").textContent = pickInterlude();
    showScreen("interlude");
    retriggerFade(document.querySelector("#screen-interlude .card"));
  }

  document.getElementById("btn-continue").addEventListener("click", function () {
    if (state.currentIndex >= situations.length) {
      showMirror();
    } else {
      renderSituation();
      showScreen("situation");
    }
  });

  // ---------------------------------------------------------
  // CERMIN DIRI (narrative analysis, no visible score)
  // ---------------------------------------------------------
  function buildMirrorNarrative() {
    const maxPossible = situations.length * MAX_PER_CHOICE;
    const pct = {};
    TRAITS.forEach(function (t) {
      pct[t] = (state.scores[t] / maxPossible) * 100;
    });

    const sorted = TRAITS.slice().sort(function (a, b) { return pct[b] - pct[a]; });
    const strongest = sorted[0];
    const weakest = sorted[sorted.length - 1];

    const strengthLines = {
      sabar: "Kamu cukup mampu menahan diri dan tidak terburu-buru dalam mengambil keputusan sulit.",
      husnuzan: "Kamu cenderung memberi kesempatan pada orang lain dan keadaan sebelum menghakimi.",
      integritas: "Kamu berusaha memegang teguh apa yang kamu yakini benar, meski tidak selalu mudah.",
      ketahananMental: "Kamu cukup kuat menghadapi kegagalan dan tidak mudah menyerah begitu saja.",
      kedewasaanEmosi: "Kamu cukup mampu mengelola emosimu dalam situasi yang menekan.",
    };

    const growthLines = {
      sabar: "Namun di beberapa momen, kamu masih ingin semuanya selesai lebih cepat dari yang seharusnya.",
      husnuzan: "Namun terkadang kamu masih mudah berasumsi sebelum benar-benar mengetahui keseluruhan cerita.",
      integritas: "Namun ada saat-saat kamu tergoda memilih jalan yang lebih nyaman meski bukan yang paling benar.",
      ketahananMental: "Namun ketika melihat orang lain berhasil lebih dahulu, kamu mulai meragukan dirimu sendiri.",
      kedewasaanEmosi: "Namun terkadang kamu terlalu takut mengecewakan orang lain sehingga menahan perasaanmu sendiri.",
    };

    const paragraphs = [
      strengthLines[strongest],
      growthLines[weakest],
      "Kamu peduli terhadap proses dan orang-orang di sekitarmu, meski caramu meresponsnya tidak selalu sama setiap saat.",
      "Kamu memiliki potensi besar untuk terus berkembang jika berani menghadapi ketidaknyamanan yang datang dari ujian-ujian kecil setiap hari.",
    ];

    // Tambahkan analisis pola jawaban
    const patterns = analyzePatterns();
    patterns.forEach(function (p) {
      paragraphs.push(p);
    });

    return paragraphs;
  }

  // Purely decorative icons cycled per insight card — no bearing on scoring/logic.
  const INSIGHT_ICONS = [
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 21s-7-4.35-9.5-8.5C.5 8.5 3 4.5 7 4.5c2 0 3.5 1 5 3 1.5-2 3-3 5-3 4 0 6.5 4 4.5 8-2.5 4.15-9.5 8.5-9.5 8.5z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6"/><path d="M8.5 12.5l2.2 2.2L16 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 3v3M12 18v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M3 12h3M18 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.6"/></svg>',
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L14.5 9.5L12 2Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  ];

  function showMirror() {
    const mirrorEl = document.getElementById("mirror-text");
    mirrorEl.innerHTML = "";
    buildMirrorNarrative().forEach(function (line, i) {
      const card = document.createElement("div");
      card.className = "insight-card";
      const icon = document.createElement("div");
      icon.className = "insight-icon";
      icon.innerHTML = INSIGHT_ICONS[i % INSIGHT_ICONS.length];
      const p = document.createElement("p");
      p.textContent = line;
      card.appendChild(icon);
      card.appendChild(p);
      mirrorEl.appendChild(card);
    });
    document.getElementById("progress-fill").style.width = "100%";
    showScreen("mirror");
  }

  document.getElementById("btn-to-ending").addEventListener("click", function () {
    const ending = determineEnding();
    state.endingKey = ending.title;
    document.getElementById("ending-title").textContent = ending.title;
    document.getElementById("ending-description").textContent = ending.description;
    showScreen("ending");
    retriggerFade(document.querySelector("#screen-ending .card"));
  });

  // ---------------------------------------------------------
  // REFLEKSI WAJIB
  // ---------------------------------------------------------
  document.getElementById("btn-to-reflection").addEventListener("click", function () {
    showScreen("reflection");
    retriggerFade(document.querySelector("#screen-reflection .card"));
  });

  document.getElementById("btn-submit").addEventListener("click", function () {
    const r1 = document.getElementById("reflection-1").value.trim();
    const r2 = document.getElementById("reflection-2").value.trim();

    if (!r1 || !r2) {
      alert("Mohon isi kedua pertanyaan refleksi sebelum melanjutkan.");
      return;
    }

    const payload = {
      nama: state.nama,
      kelas: state.kelas,
      absen: state.absen,
      jawabanSoal: state.jawabanSoal,
      ending: state.endingKey,
      sabar: state.scores.sabar,
      husnuzan: state.scores.husnuzan,
      integritas: state.scores.integritas,
      ketahananMental: state.scores.ketahananMental,
      kedewasaanEmosi: state.scores.kedewasaanEmosi,
      refleksi1: r1,
      refleksi2: r2,
      tanggal: new Date().toISOString(),
    };

    saveToGoogleSheets(payload);
    showScreen("done");
  });

  // ---------------------------------------------------------
  // PENYIMPANAN DATA
  // Endpoint Google Apps Script belum tersedia.
  // Ganti GOOGLE_SCRIPT_URL dengan URL Web App Apps Script kamu,
  // lalu aktifkan blok fetch di bawah.
  // ---------------------------------------------------------
  const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz7DAiulPmuSKUVjWE7btg9dVXMhE2p50xohVKXt66jAoe-3ewaGYR9_jwJnUfooxpbNw/exec"; // TODO: isi dengan URL Web App Google Apps Script

  function saveToGoogleSheets(data) {
    console.log("[saveToGoogleSheets] Data siap dikirim:", data);

    if (!GOOGLE_SCRIPT_URL) {
      console.warn(
        "[saveToGoogleSheets] GOOGLE_SCRIPT_URL belum diisi. Data hanya tercatat di console, belum terkirim ke Google Sheets."
      );
      return;
    }

    fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).catch(function (err) {
      console.error("[saveToGoogleSheets] Gagal mengirim data:", err);
    });
  }
})();