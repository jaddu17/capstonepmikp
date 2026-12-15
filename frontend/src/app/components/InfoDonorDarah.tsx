import { useState } from "react";
import {
  CheckCircle,
  AlertCircle,
  ClipboardList,
  Activity,
  Droplet,
  Heart,
  Clock,
  UserCheck,
  ShieldCheck,
  Smile,
  Flame,
  Stethoscope,
  ClipboardCheck,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { WhatsAppButton } from "./WhatsAppButton";

export function InfoDonorDarah() {
  const [activeManfaat, setActiveManfaat] = useState<number>(0);

  const manfaatDonor = [
    {
      icon: Heart,
      title: "Meminimalisir Risiko Penyakit Jantung & Stroke",
      desc: "Membantu menjaga sirkulasi darah tetap lancar dan mengurangi kekentalan darah.",
    },
    {
      icon: Activity,
      title: "Menurunkan Tingkat Kolesterol di Dalam Tubuh",
      desc: "Membantu menjaga keseimbangan metabolisme dan kadar zat besi dalam tubuh.",
    },
    {
      icon: ShieldCheck,
      title: "Menurunkan Risiko Kanker",
      desc: "Membantu menekan penumpukan zat besi berlebih yang dapat memicu radikal bebas.",
    },
    {
      icon: Smile,
      title: "Meningkatkan Kesehatan Secara Psikologis",
      desc: "Menumbuhkan rasa tenang, bahagia, dan kepuasan batin karena membantu sesama.",
    },
    {
      icon: Droplet,
      title: "Meningkatkan Produksi Sel Darah Merah",
      desc: "Merangsang sumsum tulang memproduksi sel darah merah baru yang lebih segar.",
    },
    {
      icon: Flame,
      title: "Membakar Kalori",
      desc: "Proses regenerasi darah pasca donor membantu tubuh membakar kalori secara alami.",
    },
    {
      icon: Stethoscope,
      title: "Mendeteksi Dini Penyakit Serius",
      desc: "Setiap kantong darah melalui uji skrining laboratorium untuk membantu deteksi dini.",
    },
    {
      icon: ClipboardCheck,
      title: "Pemeriksaan Kesehatan Secara Berkala",
      desc: "Pendonor rutin memperoleh pemeriksaan tekanan darah dan kadar hemoglobin gratis.",
    },
    {
      icon: Sparkles,
      title: "Anti Penuaan Dini",
      desc: "Regenerasi sel darah dan pikiran yang lebih rileks membantu menjaga kebugaran tubuh.",
    },
  ];

  const syarat = [
    {
      no: "01",
      icon: Heart,
      title: "SEHAT",
      desc: "Dalam kondisi kesehatan yang baik.",
    },
    {
      no: "02",
      icon: UserCheck,
      title: "USIA 17 - 60 TAHUN",
      desc: "Rentang usia yang diperbolehkan untuk donor.",
    },
    {
      no: "03",
      icon: Activity,
      title: "BERAT BADAN",
      desc: "Berat badan minimal 50 kg.",
    },
    {
      no: "04",
      icon: Clock,
      title: "SUDAH MAKAN,",
      desc: "Min. 3 jam setelah makan besar.",
    },
    {
      no: "05",
      icon: Activity,
      title: "TEKANAN DARAH",
      desc: "Antara 110/70 - 150/90 mmHg.",
    },
    {
      no: "06",
      icon: Droplet,
      title: "KADAR HEMOGLOBIN",
      desc: "Antara 12.5 - 17.0 gr/dL.",
    },
    {
      no: "07",
      icon: AlertCircle,
      title: "TIDAK KONSUMSI OBAT DALAM:",
      desc: "• 7 hari terakhir untuk obat antibiotik\n• 3 hari terakhir untuk obat analgetik / antipiretik\n• 4 jam setelah konsumsi obat penurun tekanan darah maksimal 5 mg dan hanya satu macam obat",
    },
    {
      no: "08",
      icon: AlertCircle,
      title: "TIDAK MENGIDAP PENYAKIT",
      desc: "Jantung, Hati dan Ginjal.",
    },
    {
      no: "09",
      icon: AlertCircle,
      title: "BAGI WANITA:",
      desc: "Tidak sedang hamil / menyusui.",
    },
    {
      no: "10",
      icon: Clock,
      title: "JARAK DONOR TERAKHIR",
      desc: "Minimal 60 hari.",
    },
    {
      no: "11",
      icon: ClipboardList,
      title: "WAJIB MEMBAWA IDENTITAS",
      desc: "Wajib membawa kartu identitas berfoto (KTP/SIM/Kartu Pelajar).",
    },
  ];

  const alurPendaftaran = [
    {
      no: "01",
      icon: ClipboardList,
      title: "Mengisi Form Pendaftaran",
      color: "bg-red-500",
      desc: "pastikan membawa kartu Donor dan KTP / SIM / Passport untuk verifikasi data pendonor",
    },
    {
      no: "02",
      icon: CheckCircle,
      title: "Anamnesa Inform Consent",
      color: "bg-pink-500",
      desc: "Pengecekan riwayat Kesehatan dan Persetujuan untuk diambil darahnya dan di cek laboratorium",
    },
    {
      no: "03",
      icon: Activity,
      title: "Cek Tekanan Darah",
      color: "bg-red-600",
      desc: "Tekanan darah yang di perbolehkan minimal 100/70 mmHg - maksimal 140 / 90 mmHg",
    },
    {
      no: "04",
      icon: Droplet,
      title: "Cek Kadar Hemoglobin",
      color: "bg-pink-600",
      desc: "Hemoglobin adalah merupakan protein zat besi yang terkandung dalam sel darah merah. Batas bawah yang diperbolehkan adalah minimal 12,5 mg/dl-maksimal 17,0 mg/dL",
    },
    {
      no: "05",
      icon: Heart,
      title: "Pengambilan Darah Donor",
      color: "bg-red-500",
      desc: "Darah akan di ambil sebanyak 350 ml, waktu penyandapan kurang lebih 15-30 menit",
    },
    {
      no: "06",
      icon: Clock,
      title: "Istirahat",
      color: "bg-pink-500",
      desc: "Istirahat yang cukup untuk pemulihan pasca donor di ruang istirahat yang sudah disediakan",
    },
  ];

  return (
    <section id="info-donor" className="py-16 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Manfaat Donor Darah (Split 2 Kolom Minimalis & Interaktif) */}
        <div className="mb-20">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Kiri: Judul + Panel Penjelasan Aktif */}
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-primary text-xs font-bold uppercase tracking-wider border border-red-100 mb-3">
                <Heart className="w-3.5 h-3.5" />
                Edukasi Donor
              </span>
              <h2 className="text-3xl font-bold text-gray-900 mb-3 tracking-tight">
                Manfaat Donor Darah
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-6">
                Selain membantu menyelamatkan nyawa sesama, rutin mendonorkan darah juga memberikan beragam manfaat nyata bagi kesehatan tubuh Anda.
              </p>

              {/* Panel Penjelasan Poin Aktif (Desktop) */}
              {(() => {
                const current = manfaatDonor[activeManfaat] || manfaatDonor[0];
                const ActiveIcon = current.icon;
                return (
                  <div className="hidden lg:block bg-gradient-to-br from-red-50/70 to-white border border-red-100 border-l-4 border-l-primary rounded-2xl p-5 shadow-xs transition-all">
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                        <ActiveIcon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-primary mb-1">
                          Manfaat #{String(activeManfaat + 1).padStart(2, "0")}
                        </div>
                        <h3 className="font-bold text-gray-900 text-base leading-snug mb-1.5">
                          {current.title}
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {current.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })()}

              <p className="hidden lg:block text-xs text-muted-foreground mt-3">
                Arahkan kursor atau klik salah satu poin di samping untuk membaca penjelasannya.
              </p>
            </div>

            {/* Kanan: 9 Pil Checklist Minimalis */}
            <div className="lg:col-span-7">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {manfaatDonor.map((item, idx) => {
                  const isActive = activeManfaat === idx;
                  const ItemIcon = item.icon;
                  return (
                    <div
                      key={idx}
                      className={idx === 0 ? "sm:col-span-2" : ""}
                    >
                      <button
                        type="button"
                        onMouseEnter={() => setActiveManfaat(idx)}
                        onFocus={() => setActiveManfaat(idx)}
                        onClick={() => setActiveManfaat(idx)}
                        aria-expanded={isActive}
                        className={`w-full text-left px-4 py-3 rounded-xl border transition-all duration-200 flex items-center gap-3 cursor-pointer ${
                          isActive
                            ? "bg-red-50/70 border-primary/60 shadow-xs"
                            : "bg-white border-gray-200/90 hover:border-primary/35 hover:bg-gray-50/70"
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                            isActive
                              ? "bg-primary text-white"
                              : "bg-red-50 text-primary"
                          }`}
                        >
                          <ItemIcon className="w-4 h-4" />
                        </div>
                        <span
                          className={`text-sm font-semibold leading-snug flex-1 transition-colors ${
                            isActive ? "text-primary" : "text-gray-800"
                          }`}
                        >
                          {item.title}
                        </span>
                        <ChevronRight
                          className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 ${
                            isActive
                              ? "text-primary translate-x-0.5 rotate-90 lg:rotate-0"
                              : "text-gray-300"
                          }`}
                        />
                      </button>

                      {/* Penjelasan inline khusus mobile/tablet saat diklik */}
                      {isActive && (
                        <div className="lg:hidden mt-1.5 mx-1 px-3.5 py-2.5 rounded-xl bg-red-50/50 border border-red-100 text-xs text-gray-600 leading-relaxed">
                          {item.desc}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="lg:hidden text-xs text-muted-foreground mt-3 text-center">
                Ketuk salah satu poin untuk melihat penjelasan singkatnya.
              </p>
            </div>
          </div>
        </div>

        {/* Syarat-syarat Donor Darah */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
              <CheckCircle className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-3xl font-bold mb-4">Syarat-Syarat Donor Darah</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Pastikan Anda memenuhi persyaratan berikut sebelum melakukan donor darah
            </p>
          </div>

          <div className="bg-gradient-to-br from-white to-gray-50 border border-border rounded-2xl p-5 sm:p-8 shadow-lg">
            <div className="space-y-6">
              {syarat.map((item, idx) => (
                <div
                  key={item.no}
                  className={`flex items-start gap-4 ${idx !== syarat.length - 1 ? 'pb-6 border-b border-gray-200' : ''}`}
                >
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center text-white font-bold">
                      {item.no}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <item.icon className="w-5 h-5 text-primary" />
                      <h3 className="font-bold text-foreground">{item.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-xl p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-yellow-900 mb-2">Catatan Penting:</h4>
                <ul className="text-sm text-yellow-800 space-y-1 list-disc list-inside">
                  <li>Pastikan Anda dalam kondisi sehat dan fit</li>
                  <li>Istirahat cukup minimal 5 jam sebelum donor</li>
                  <li>Minum air putih yang cukup sebelum donor</li>
                  <li>Hindari makanan berlemak sebelum donor</li>
                  <li>Jika ada keluhan kesehatan, konsultasikan dengan petugas</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Alur Pendaftaran Donor Darah */}
        <div>
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4">
              <ClipboardList className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-3xl font-bold mb-4">Alur Pendaftaran Donor Darah</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Proses donor darah yang mudah dan terstruktur untuk kenyamanan Anda
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="space-y-4">
              {alurPendaftaran.map((step, index) => (
                <div key={step.no} className="relative">
                  {index !== alurPendaftaran.length - 1 && (
                    <div className="absolute left-6 sm:left-8 top-16 sm:top-20 bottom-0 w-1 bg-gradient-to-b from-primary to-pink-300 -translate-x-1/2"></div>
                  )}
                  <div className="bg-white border border-border rounded-xl p-4 sm:p-6 hover:shadow-xl transition-all hover:-translate-y-1">
                    <div className="flex items-start gap-4 sm:gap-6">
                      <div className={`${step.color} w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg`}>
                        <step.icon className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1.5 sm:mb-2">
                          <span className="text-xs sm:text-sm font-bold text-primary">LANGKAH {step.no}</span>
                        </div>
                        <h3 className="text-lg sm:text-xl font-bold mb-1.5 sm:mb-2 text-foreground">
                          {step.title}
                        </h3>
                        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-20 text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 text-primary rounded-2xl mb-6 transform -rotate-6 hover:rotate-0 transition-transform">
            <Activity className="w-8 h-8" />
          </div>
          <h2 className="text-3xl md:text-4xl font-black mb-4 text-gray-900 tracking-tight">
            Syarat Pengadaan <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-[#8B1529]">Mobile Unit</span>
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto text-lg">
            Persyaratan bagi instansi atau komunitas yang ingin mengadakan kegiatan donor darah massal.
          </p>
        </div>

        <div className="flex flex-col gap-4 mb-16 max-w-4xl mx-auto">
          {[
            {
              title: "Ruangan Representatif",
              desc: "Dalam ruangan sejuk (bukan tenda), lantai bukan cor/konblok, penerangan cukup, dan akses mudah. Wajib melampirkan foto ruangan.",
            },
            {
              title: "Fasilitas Petugas",
              desc: "Menyediakan 2 Meja dan 6 Kursi khusus untuk petugas screening donor.",
            },
            {
              title: "Fasilitas Pendonor",
              desc: "Menyediakan Meja dan Kursi secukupnya di area ruang tunggu untuk kenyamanan pendonor.",
            },
            {
              title: "Akses Parkir",
              desc: "Tersedia tempat parkir khusus untuk kendaraan Operasional PMI yang memudahkan mobilitas keluar masuk.",
            },
            {
              title: "Konsumsi Pendonor",
              desc: "Menyediakan minuman hangat untuk pendonor (Teh, Kopi, Wedang Uwuh, Wedang Jahe, dll / Bebas).",
            },
            {
              title: "Durasi Kegiatan",
              desc: "Pelaksanaan kegiatan donor darah berlangsung kurang lebih selama 4 jam.",
            },
            {
              title: "Peralatan Medis",
              desc: "Tidak perlu khawatir, semua peralatan medis untuk pengambilan darah sepenuhnya disediakan oleh PMI.",
            },
            {
              title: "Bebas Biaya",
              desc: "Seluruh proses pengadaan kegiatan Mobile Unit PMI ini tidak dipungut biaya administrasi (100% Free).",
            },
            {
              title: "Pengisian Formulir",
              desc: (
                <>
                  Wajib mengisi formulir permohonan kegiatan donor darah massal. Tautan formulir dapat diminta terlebih dahulu dengan menghubungi{" "}
                  <a
                    href={`${SITE_CONFIG.p2d2sWhatsappLink}?text=${encodeURIComponent(
                      "Halo P2D2S UDD PMI Kabupaten Kulon Progo, kami ingin mengajukan kegiatan donor darah Mobile Unit dan meminta tautan formulir permohonannya."
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 font-bold hover:underline"
                  >
                    WhatsApp P2D2S UDD PMI ({SITE_CONFIG.p2d2sWhatsapp})
                  </a>
                  .
                </>
              ),
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="bg-white border-2 border-gray-100 rounded-[1.5rem] p-5 sm:p-6 hover:border-primary/30 hover:shadow-lg transition-all flex items-start gap-4 sm:gap-6 group relative overflow-hidden"
            >


              <div className="relative z-10 flex-shrink-0">
                <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center font-black text-white transition-colors text-lg shadow-sm border border-primary/20">
                  {idx + 1}
                </div>
              </div>
              <div className="relative z-10 flex-1 pt-1">
                <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2">{item.title}</h3>
                <div className="text-gray-500 text-sm sm:text-base leading-relaxed">
                  {item.desc}
                </div>
              </div>
            </div>
          ))}

          {/* Card Khusus Kontak WA */}
          <div className="bg-gradient-to-br from-primary to-[#8B1529] rounded-3xl sm:rounded-[2rem] p-6 sm:p-10 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between text-white mt-4 gap-6 text-center md:text-left">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
            <div className="relative z-10 max-w-lg">
              <h3 className="text-2xl font-black mb-2">Punya Pertanyaan Lebih Lanjut?</h3>
              <p className="text-white/80">
                Untuk konfirmasi lebih lanjut dan pengecekan ketersediaan jadwal Mobile Unit, silakan hubungi admin kami.
              </p>
            </div>
            <WhatsAppButton
              href={`${SITE_CONFIG.p2d2sWhatsappLink}?text=${encodeURIComponent(
                "Halo P2D2S UDD PMI Kabupaten Kulon Progo, kami ingin mengonfirmasi ketersediaan jadwal Mobile Unit dan meminta tautan formulir permohonannya."
              )}`}
              label={`Hubungi P2D2S (${SITE_CONFIG.p2d2sWhatsapp})`}
              className="relative z-10"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
