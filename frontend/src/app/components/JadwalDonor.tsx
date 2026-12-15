import { useState, useEffect } from "react";
import { Calendar, MapPin, Clock, CalendarCheck, History, CheckCircle2, Building2 } from "lucide-react";
import { api } from "@/config/api";
import { SITE_CONFIG } from "@/config/site";
import { getScheduleStatus, parseJadwalDate } from "@/utils/jadwalHelper";
import { Pagination } from "./ui/pagination";
import { WhatsAppButton } from "./WhatsAppButton";

interface Schedule {
  id: string;
  date: string;
  event_date?: string;
  day: string;
  instansi?: string | null;
  location: string;
  time: string;
  quota: string;
}

const MAX_PUBLIC_HISTORY = 5;
const UPCOMING_PER_PAGE = 5;

export function JadwalDonor() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [counts, setCounts] = useState({ upcoming: 0, historyRecent: 0 });

  const fetchSchedules = (tab: 'upcoming' | 'history', page = 1) => {
    setLoading(true);
    const endpoint =
      tab === 'upcoming'
        ? `/api/jadwal-donors?status=upcoming&page=${page}&per_page=${UPCOMING_PER_PAGE}`
        : `/api/jadwal-donors?status=history&days=30&page=1&per_page=${MAX_PUBLIC_HISTORY}`;

    api.get(endpoint)
      .then(res => {
        const rawList = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
        setSchedules(rawList);
        setCurrentPage(res?.current_page || page);
        setTotalPages(res?.last_page || 1);
        setTotalItems(res?.total ?? rawList.length);
        if (res?.counts) {
          setCounts({
            upcoming: res.counts.upcoming ?? 0,
            historyRecent: Math.min(res.counts.history_recent ?? 0, MAX_PUBLIC_HISTORY),
          });
        }
      })
      .catch(err => {
        console.error("Error fetching jadwal mobile unit:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchSchedules(activeTab, 1);
  }, [activeTab]);

  const renderDateBox = (dateStr: string, dayStr: string, isPast: boolean, isToday: boolean) => {
    const parsed = parseJadwalDate(dateStr);
    let dayNum = dateStr.split(" ")[0] || "";
    let monthYear = `${dateStr.split(" ")[1] || ""} ${dateStr.split(" ")[2] || ""}`.trim();

    if (parsed) {
      dayNum = String(parsed.getDate());
      monthYear = parsed.toLocaleDateString("id-ID", { month: "short", year: "numeric" });
    }

    const bgClass = isToday
      ? "bg-gradient-to-br from-[#C41E3A] to-amber-600 text-white shadow-md shadow-amber-500/20"
      : isPast
      ? "bg-gray-600 text-white"
      : "bg-primary text-white";

    return (
      <div className={`${bgClass} rounded-2xl p-4 text-center min-w-[110px] flex flex-col justify-center transition-all`}>
        <div className="text-3xl font-black tracking-tight leading-none mb-1">{dayNum}</div>
        <div className="text-xs font-bold uppercase tracking-wider opacity-90">{monthYear}</div>
        <div className="text-[11px] font-semibold opacity-80 mt-1 border-t border-white/20 pt-1">{dayStr}</div>
      </div>
    );
  };

  return (
    <section id="jadwal" className="py-16 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4 shadow-sm">
            <Calendar className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-3 tracking-tight">
            Jadwal Kegiatan Mobile Unit
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            Jadwal kunjungan kegiatan mobile unit PMI Kulon Progo di berbagai instansi dan lokasi wilayah Kulon Progo.
          </p>
        </div>

        {/* Tab Toggle: Jadwal Mendatang vs Riwayat Selesai */}
        <div className="flex justify-center mb-8">
          <div className="flex sm:inline-flex w-full sm:w-auto max-w-md sm:max-w-none bg-gray-100 p-1.5 rounded-2xl border border-gray-200 shadow-xs">
            <button
              type="button"
              onClick={() => setActiveTab('upcoming')}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'upcoming'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <CalendarCheck className="w-4 h-4 shrink-0 hidden xs:inline sm:inline" />
              <span>Jadwal Mendatang</span>
              <span className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-bold shrink-0 ${
                activeTab === 'upcoming' ? 'bg-primary/10 text-primary' : 'bg-gray-200 text-gray-700'
              }`}>
                {counts.upcoming}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'history'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <History className="w-4 h-4 shrink-0 hidden xs:inline sm:inline" />
              <span>Riwayat Kegiatan</span>
              <span className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-bold shrink-0 ${
                activeTab === 'history' ? 'bg-gray-200 text-gray-900' : 'bg-gray-200 text-gray-700'
              }`}>
                {counts.historyRecent}
              </span>
            </button>
          </div>
        </div>

        {/* Daftar Jadwal (Server-side Filtered & Paginated) */}
        {loading ? (
          <div className="text-center py-16 text-muted-foreground">
            <div className="inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-sm font-medium">Memuat jadwal kegiatan mobile unit...</p>
          </div>
        ) : schedules.length === 0 ? (
          activeTab === 'upcoming' ? (
            <div className="bg-white border-2 border-dashed border-gray-200 rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto shadow-xs">
              <div className="w-14 h-14 bg-red-50 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Belum Ada Jadwal Kegiatan Mobile Unit Mendatang</h3>
              <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                Agenda kunjungan mobile unit berikutnya sedang dipersiapkan. Untuk donor darah rutin atau pengajuan kegiatan instansi, Anda dapat menghubungi <strong>PMI Kulon Progo</strong>.
              </p>
              <WhatsAppButton
                href={SITE_CONFIG.p2d2sWhatsappLink}
                label={`Hubungi P2D2S (${SITE_CONFIG.p2d2sWhatsapp})`}
              />
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-10 text-center text-muted-foreground text-sm max-w-xl mx-auto">
              Belum ada riwayat kegiatan mobile unit yang selesai dalam 30 hari terakhir.
            </div>
          )
        ) : (
          <div className="space-y-4 max-w-4xl mx-auto">
            {activeTab === 'history' && schedules.length > 0 && (
              <p className="text-xs text-center text-muted-foreground -mt-2 mb-4">
                *Menampilkan riwayat kegiatan mobile unit yang selesai dalam 30 hari terakhir (maks. {MAX_PUBLIC_HISTORY} kegiatan).
              </p>
            )}
            {schedules.map((schedule) => {
              const status = getScheduleStatus(schedule.event_date || schedule.date);
              const isToday = status === 'today';
              const isPast = status === 'past';
              const hasInstansi = Boolean(schedule.instansi && schedule.instansi.trim() !== "");

              return (
                <div
                  key={schedule.id}
                  className={`bg-white border rounded-2xl p-6 transition-all hover:shadow-md ${
                    isToday
                      ? "border-amber-300 ring-2 ring-amber-400/20 shadow-sm"
                      : isPast
                      ? "border-gray-200 opacity-85 hover:opacity-100"
                      : "border-border hover:border-primary/30"
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-5">
                    {/* Kotak Tanggal */}
                    <div className="flex-shrink-0">
                      {renderDateBox(schedule.date, schedule.day, isPast, isToday)}
                    </div>

                    {/* Informasi Instansi, Tempat & Waktu */}
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        {isToday && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500 text-white rounded-full text-[11px] font-black uppercase tracking-wider shadow-xs">
                            <span className="relative flex h-2 w-2">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                            </span>
                            Berlangsung Hari Ini
                          </span>
                        )}
                        {isPast && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold border border-gray-200">
                            Kegiatan Selesai
                          </span>
                        )}
                      </div>

                      {hasInstansi ? (
                        <>
                          <div className="flex items-start gap-2">
                            <Building2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                            <h3 className="font-bold text-gray-900 text-base sm:text-lg leading-snug">
                              <span className="font-normal text-gray-900">Berkolaborasi dengan </span>
                              {schedule.instansi}
                            </h3>
                          </div>
                          <div className="flex items-start gap-2 text-sm text-gray-700 font-medium">
                            <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                            <span>{schedule.location}</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex items-start gap-2">
                          <MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                          <h3 className="font-bold text-gray-900 text-base sm:text-lg leading-snug">
                            {schedule.location}
                          </h3>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-muted-foreground font-medium pt-0.5">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span>{schedule.time}</span>
                        </div>
                        {schedule.quota && (
                          <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                            <span>Target: {schedule.quota}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Status Selesai untuk Riwayat */}
                    {isPast && (
                      <div className="flex-shrink-0 pt-2 md:pt-0">
                        <div className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-gray-100 text-gray-500 rounded-xl text-xs font-bold border border-gray-200">
                          <CheckCircle2 className="w-4 h-4 text-gray-400" />
                          <span>Selesai Terlaksana</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Pagination server-side untuk jadwal mendatang jika lebih dari 5 */}
            {activeTab === 'upcoming' && (
              <Pagination
                currentPage={currentPage}
                lastPage={totalPages}
                total={totalItems}
                perPage={UPCOMING_PER_PAGE}
                onPageChange={(p) => fetchSchedules('upcoming', p)}
              />
            )}
          </div>
        )}

        {/* Syarat Pengajuan Donor Darah (Mobile Unit) */}
        <div className="mt-14 bg-blue-50/70 border border-blue-200 rounded-3xl p-6 sm:p-8 max-w-4xl mx-auto shadow-xs">
          <h3 className="font-bold text-blue-950 text-base sm:text-lg mb-3 flex items-center gap-2">
            <span>Syarat Pengajuan Donor Darah (Mobile Unit):</span>
          </h3>
          <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm text-blue-900 leading-relaxed font-medium">
            <li>Menyediakan ruangan representatif (dalam ruangan sejuk, bukan tenda, lantai bukan cor/konblok, penerangan cukup, serta melampirkan foto ruangan).</li>
            <li>Menyediakan fasilitas petugas screening (2 meja &amp; 6 kursi) serta meja dan kursi ruang tunggu untuk pendonor.</li>
            <li>Tersedia akses parkir khusus untuk kendaraan operasional PMI agar mobilitas mudah.</li>
            <li>Menyediakan konsumsi minuman hangat bagi pendonor (teh, kopi, wedang jahe, dll.).</li>
            <li>Durasi pelaksanaan kegiatan kurang lebih 4 jam; seluruh peralatan medis disediakan PMI dan bebas biaya administrasi (100% gratis).</li>
            <li>
              Menghubungi <strong>P2D2S UDD PMI Kabupaten Kulon Progo</strong> melalui WhatsApp terlebih dahulu untuk konfirmasi jadwal dan mendapatkan tautan formulir permohonan kegiatan donor darah massal.
            </li>
          </ol>
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-blue-800 bg-white/75 p-4 rounded-2xl border border-blue-100">
            <p className="leading-relaxed">
              💡 <strong>Pengajuan Mobile Unit:</strong> Silakan hubungi petugas <strong>P2D2S UDD PMI Kulon Progo</strong> via WhatsApp untuk mengecek ketersediaan jadwal dan meminta link formulir permohonan resmi.
            </p>
            <WhatsAppButton
              href={`${SITE_CONFIG.p2d2sWhatsappLink}?text=${encodeURIComponent(
                "Halo P2D2S UDD PMI Kabupaten Kulon Progo, kami ingin mengajukan kegiatan donor darah Mobile Unit dan meminta tautan formulir permohonannya."
              )}`}
              label={`Hubungi P2D2S (${SITE_CONFIG.p2d2sWhatsapp})`}
              size="sm"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
