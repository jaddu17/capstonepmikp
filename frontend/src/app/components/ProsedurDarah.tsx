import { ArrowDown, ArrowRight, Clock, CheckCircle2, AlertCircle, Droplet } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { WhatsAppButton } from "./WhatsAppButton";

const DONOR_PENGGANTI_STEPS = [
  "PENYADAPAN DARAH",
  "PEMERIKSAAN IMLTD",
  "PEMERIKSAAN KGD & SAB",
  "KOMPONEN DARAH",
  "PRODUK RILIS",
  "PENYIMPANAN & DISTRIBUSI",
];

export function ProsedurDarah() {
  const whatsappHref = `${SITE_CONFIG.utdWhatsappLink}?text=${encodeURIComponent(
    "Halo UTD PMI Kulon Progo, saya ingin menanyakan prosedur/permintaan stok darah untuk pasien..."
  )}`;

  return (
    <section className="py-20 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50 text-primary border border-red-100 text-xs font-extrabold uppercase tracking-widest mb-4">
            <Droplet className="w-3.5 h-3.5" />
            <span>Unit Donor Darah PMI Kab. Kulon Progo</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-3 tracking-tight">
            Alur Permintaan Darah
          </h2>
          <p className="text-gray-500 max-w-2xl mx-auto font-medium text-sm sm:text-base">
            Alur resmi pelayanan permintaan dan pengambilan darah di Unit Donor Darah (UDD) PMI Kabupaten Kulon Progo.
          </p>
        </div>

        {/* Diagram Alur Digital (Mengikuti Poster Resmi UDD PMI Kulon Progo) */}
        <div className="max-w-5xl mx-auto bg-gradient-to-b from-gray-50/80 to-white border-2 border-gray-100 rounded-3xl sm:rounded-[2.25rem] shadow-xl overflow-hidden mb-16">
          <div className="p-4 sm:p-10 md:p-12">
            {/* STEP 1 & 2: PEMESANAN DARAH -> STOK DARAH */}
            <div className="flex flex-col items-center">
              <div className="w-full max-w-sm bg-gradient-to-r from-[#C41E3A] to-[#99152B] text-white text-center font-black tracking-wide text-sm sm:text-base py-3.5 px-6 rounded-xl shadow-md">
                PEMESANAN DARAH
              </div>

              <div className="my-2 flex flex-col items-center text-primary">
                <div className="w-0.5 h-4 bg-primary/70" />
                <ArrowDown className="w-5 h-5 -mt-1.5" />
              </div>

              <div className="w-full max-w-sm bg-gradient-to-r from-[#C41E3A] to-[#99152B] text-white text-center font-black tracking-wide text-sm sm:text-base py-3.5 px-6 rounded-xl shadow-md">
                STOK DARAH
              </div>
            </div>

            {/* Konektor Percabangan Desktop (TIDAK ADA <-> ADA) - sejajar tepat dengan pusat kolom 5/11 kiri & kanan */}
            <div className="hidden md:block relative w-full mt-1 mb-1">
              <div className="w-0.5 h-5 bg-primary/70 mx-auto" />
              <div className="relative h-8 w-full">
                {/* Garis horizontal dari pusat kolom kiri (~22.7%) ke pusat kolom kanan (~77.3%) */}
                <div className="absolute top-0 left-[22.7%] right-[22.7%] border-t-2 border-primary/70" />

                {/* Batang vertikal & panah kiri (TIDAK ADA) */}
                <div className="absolute top-0 left-[22.7%] -translate-x-1/2 flex flex-col items-center">
                  <div className="w-0.5 h-5 bg-primary/70" />
                  <ArrowDown className="w-5 h-5 text-primary -mt-1.5" />
                </div>

                {/* Batang vertikal & panah kanan (ADA) */}
                <div className="absolute top-0 right-[22.7%] translate-x-1/2 flex flex-col items-center">
                  <div className="w-0.5 h-5 bg-primary/70" />
                  <ArrowDown className="w-5 h-5 text-primary -mt-1.5" />
                </div>

                {/* Label TIDAK ADA & ADA */}
                <span className="absolute -top-3.5 left-[33%] -translate-x-1/2 bg-amber-50 text-amber-800 border border-amber-200 px-3 py-0.5 rounded-full text-[11px] font-black tracking-wider uppercase shadow-2xs">
                  Tidak Ada
                </span>
                <span className="absolute -top-3.5 right-[33%] translate-x-1/2 bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-0.5 rounded-full text-[11px] font-black tracking-wider uppercase shadow-2xs">
                  Ada
                </span>
              </div>
            </div>

            {/* 2 Jalur Utama: Kiri (Stok Tidak Ada) & Kanan (Stok Ada + Uji Silang Serasi -> Darah Keluar) */}
            <div className="grid md:grid-cols-11 gap-6 md:gap-4 items-start mt-6 md:mt-2">
              {/* JALUR KIRI: STOK TIDAK ADA */}
              <div className="md:col-span-5 flex flex-col items-center bg-amber-50/40 md:bg-transparent border border-amber-200/70 md:border-0 rounded-2xl p-4 md:p-0">
                <div className="md:hidden inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-3">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Jika Stok Tidak Ada</span>
                </div>

                <div className="w-full bg-gradient-to-br from-[#B81D33] to-[#8B1529] text-white text-center font-extrabold text-xs sm:text-sm leading-snug py-4 px-5 rounded-2xl shadow-md">
                  SURAT PERMINTAAN DARAH,
                  <br />
                  SAMPEL DARAH DONOR PENGGANTI / KELUARGA
                </div>

                <div className="my-2 flex flex-col items-center text-primary">
                  <div className="w-0.5 h-5 bg-primary/70" />
                  <ArrowDown className="w-5 h-5 -mt-1.5" />
                </div>

                <div className="w-full bg-gradient-to-br from-[#B81D33] to-[#8B1529] text-white rounded-2xl p-5 shadow-md">
                  <ol className="space-y-2 text-xs sm:text-sm font-bold tracking-wide">
                    {DONOR_PENGGANTI_STEPS.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/20 text-[11px] font-black shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-extrabold shadow-2xs">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  <span>Proses ± 5 Jam</span>
                </div>

                {/* Petunjuk lanjut pada tampilan Mobile */}
                <div className="md:hidden mt-4 flex items-center gap-1.5 text-xs font-bold text-primary">
                  <ArrowDown className="w-4 h-4" />
                  <span>Dilanjutkan ke Pemeriksaan Uji Silang Serasi</span>
                </div>
              </div>

              {/* PANAH PENGHUBUNG TENGAH (Desktop: dari Donor Pengganti -> Uji Silang Serasi) */}
              <div className="hidden md:flex md:col-span-1 flex-col items-center justify-center pt-[165px] text-primary">
                <div className="flex items-center">
                  <div className="w-5 h-0.5 bg-primary/80" />
                  <ArrowRight className="w-5 h-5 -ml-1.5" />
                </div>
              </div>

              {/* JALUR KANAN: STOK ADA -> UJI SILANG SERASI -> DARAH KELUAR */}
              <div className="md:col-span-5 flex flex-col items-center bg-emerald-50/30 md:bg-transparent border border-emerald-200/70 md:border-0 rounded-2xl p-4 md:p-0">
                <div className="md:hidden inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-3">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Jika Stok Ada</span>
                </div>

                <div className="w-full bg-gradient-to-br from-[#B81D33] to-[#8B1529] text-white text-center font-extrabold text-xs sm:text-sm leading-snug py-4 px-5 rounded-2xl shadow-md">
                  SURAT PERMINTAAN DARAH
                  <br />
                  &amp; SAMPEL DARAH
                </div>

                <div className="my-2 flex flex-col items-center text-primary">
                  <div className="w-0.5 h-5 bg-primary/70" />
                  <ArrowDown className="w-5 h-5 -mt-1.5" />
                </div>

                {/* PEMERIKSAAN UJI SILANG SERASI */}
                <div className="w-full bg-gradient-to-br from-[#C41E3A] to-[#8B1529] text-white text-center font-black text-xs sm:text-sm tracking-wide py-5 px-5 rounded-2xl shadow-md ring-2 ring-red-200">
                  PEMERIKSAAN
                  <br />
                  UJI SILANG SERASI
                </div>

                <div className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-900 text-xs font-extrabold shadow-2xs">
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                  <span>Proses ± 1 Jam</span>
                </div>

                {/* Percabangan Hasil Uji Silang: TIDAK COCOK vs COCOK */}
                <div className="w-full mt-2">
                  <div className="w-0.5 h-4 bg-primary/70 mx-auto" />
                  <div className="relative h-6 w-full">
                    <div className="absolute top-0 left-1/4 right-1/4 border-t-2 border-primary/70" />
                    <div className="absolute top-0 left-1/4 -translate-x-1/2 flex flex-col items-center">
                      <div className="w-0.5 h-3.5 bg-primary/70" />
                      <ArrowDown className="w-4 h-4 text-primary -mt-1.5" />
                    </div>
                    <div className="absolute top-0 right-1/4 translate-x-1/2 flex flex-col items-center">
                      <div className="w-0.5 h-3.5 bg-primary/70" />
                      <ArrowDown className="w-4 h-4 text-primary -mt-1.5" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-1">
                    {/* Cabang Kiri: TIDAK COCOK */}
                    <div className="flex flex-col items-center">
                      <div className="w-full bg-[#A81A2E] text-white text-center font-extrabold text-[11px] sm:text-xs py-2.5 px-2 rounded-xl shadow-xs">
                        TIDAK COCOK
                      </div>

                      <div className="my-1 flex flex-col items-center text-primary">
                        <div className="w-0.5 h-3 bg-primary/70" />
                        <ArrowDown className="w-4 h-4 -mt-1.5" />
                      </div>

                      <div className="w-full bg-white border-2 border-[#B81D33] text-[#99152B] text-center font-extrabold text-[11px] sm:text-xs py-2.5 px-2 rounded-xl shadow-2xs">
                        KONFIRMASI RS
                      </div>

                      <div className="my-1 flex flex-col items-center text-primary">
                        <div className="w-0.5 h-3 bg-primary/70" />
                        <ArrowDown className="w-4 h-4 -mt-1.5" />
                      </div>

                      <div className="w-full bg-white border-2 border-[#B81D33] text-[#99152B] text-center font-extrabold text-[11px] sm:text-xs py-2.5 px-2 rounded-xl shadow-2xs">
                        INFORM CONSENT
                      </div>

                      <div className="my-1 flex flex-col items-center text-primary">
                        <div className="w-0.5 h-4 bg-primary/70" />
                        <ArrowDown className="w-4 h-4 -mt-1.5" />
                      </div>
                    </div>

                    {/* Cabang Kanan: COCOK -> langsung ke DARAH KELUAR */}
                    <div className="flex flex-col items-center">
                      <div className="w-full bg-emerald-600 text-white text-center font-extrabold text-[11px] sm:text-xs py-2.5 px-2 rounded-xl shadow-xs">
                        COCOK
                      </div>

                      <div className="flex-1 flex flex-col items-center justify-between py-1 text-emerald-600 min-h-[120px]">
                        <div className="w-0.5 flex-1 bg-emerald-500/80" />
                        <ArrowDown className="w-4 h-4 -mt-1.5" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* HASIL AKHIR: DARAH KELUAR */}
                <div className="w-full bg-gradient-to-r from-[#C41E3A] to-[#8B1529] text-white text-center font-black tracking-widest text-sm sm:text-base py-4 px-6 rounded-2xl shadow-lg flex items-center justify-center gap-2.5 mt-1">
                  <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
                  <span>DARAH KELUAR</span>
                </div>
              </div>
            </div>
          </div>

          {/* Pita Tagline Resmi Poster UDD PMI Kulon Progo */}
          <div className="bg-gradient-to-r from-[#C21219] to-[#8B1529] text-white text-center py-4 px-6">
            <p className="text-xs sm:text-sm md:text-base font-bold italic tracking-wide">
              &ldquo;Tersedianya darah yang aman, berkualitas, tepat waktu dan tercukupi.&rdquo;
            </p>
          </div>
        </div>

        {/* Banner CTA Mendesak */}
        <div className="bg-gradient-to-br from-[#C21219] to-[#8B1529] rounded-3xl sm:rounded-[3rem] p-6 sm:p-10 md:p-12 text-white overflow-hidden relative shadow-2xl shadow-red-900/20">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-48 h-48 bg-black/10 rounded-full blur-2xl"></div>

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left">
              <h3 className="text-2xl sm:text-3xl font-black mb-2">Butuh Darah Mendesak?</h3>
              <p className="text-red-100 font-medium text-base sm:text-lg">
                Hubungi petugas kami langsung melalui WhatsApp untuk respon cepat 24 jam.
              </p>
            </div>
            <WhatsAppButton
              href={whatsappHref}
              label="Kirim Permintaan via WhatsApp"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
