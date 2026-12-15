import { useState, useEffect } from "react";
import { Target, Eye } from "lucide-react";
import maskotPmi from "../../assets/maskot_pmi.png";
import { api } from "@/config/api";

const DEFAULT_TENTANG_STATS = {
  tahun_pengabdian: "25+",
  relawan_aktif: "200+",
  masyarakat_terlayani: "50K+",
};

let cachedTentangStats: typeof DEFAULT_TENTANG_STATS | null = null;

export function TentangPMI() {
  const [tentangStats, setTentangStats] = useState(() => cachedTentangStats || DEFAULT_TENTANG_STATS);

  useEffect(() => {
    const fetchTentangStats = () => {
      api.get('/api/infografis')
        .then(d => d.data || d)
        .then(data => {
          const rawList = Array.isArray(data) ? data : (data?.data ? data.data : [data]);
          const latest = Array.isArray(rawList) ? rawList[0] : null;
          if (!latest || !latest.beranda_stats) return;
          let bs = latest.beranda_stats;
          if (typeof bs === 'string') {
            try { bs = JSON.parse(bs); } catch { bs = {}; }
          }
          if (bs && typeof bs === 'object') {
            const updated = {
              tahun_pengabdian: bs.tahun_pengabdian || DEFAULT_TENTANG_STATS.tahun_pengabdian,
              relawan_aktif: bs.relawan_aktif || DEFAULT_TENTANG_STATS.relawan_aktif,
              masyarakat_terlayani: bs.masyarakat_terlayani || DEFAULT_TENTANG_STATS.masyarakat_terlayani,
            };
            cachedTentangStats = updated;
            setTentangStats(updated);
          }
        })
        .catch(() => {
          // Gunakan angka default bila API belum tersedia
        });
    };

    fetchTentangStats();

    const handleSync = () => fetchTentangStats();
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'pmi_infografis_last_updated') {
        fetchTentangStats();
      }
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        fetchTentangStats();
      }
    };

    window.addEventListener('focus', handleSync);
    window.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('storage', handleStorage);
    window.addEventListener('pmi-infografis-updated', handleSync);

    return () => {
      window.removeEventListener('focus', handleSync);
      window.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('pmi-infografis-updated', handleSync);
    };
  }, []);
  const values = [
    {
      icon: Eye,
      title: "Visi",
      description:
        "PMI berkarakter, profesional, mandiri dan dicintai masyarakat.",
    },
    {
      icon: Target,
      title: "Misi",
      description:
        "1. Menjadi organisasi kemanusiaan terdepan yang memberikan layanan berkualitas kepada masyarakat sesuai dengan prinsip-prinsip dasar Gerakan Palang Merah dan Bulan Sabit Merah;\n2. Meningkatkan kemandirian organisasi PMI melalui kemitraan strategis yang berkesinambungan dengan pemerintah, swasta, mitra gerakan, masyarakat, dan pemangku kepentingan lainnya di semua tingkatan;",
    },
  ];

  return (
    <section id="tentang" className="py-16 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Tentang PMI Kulon Progo</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Palang Merah Indonesia Kabupaten Kulon Progo telah melayani masyarakat sejak tahun 2001
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {values.map((item, index) => (
            <div
              key={index}
              className="bg-gradient-to-br from-gray-50 to-white border border-border rounded-xl p-8 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="relative overflow-hidden bg-gradient-to-br from-[#C21219] to-[#8B1529] text-white rounded-3xl p-8 md:p-12 shadow-xl">
          {/* Dekorasi cahaya halus */}
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-black/15 blur-3xl" />

          <div className="relative z-10 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Konten Teks & Capaian */}
            <div className="lg:col-span-8 text-center lg:text-left">
              <div className="inline-block px-3.5 py-1 bg-white/15 border border-white/20 rounded-full text-xs font-bold uppercase tracking-widest mb-4">
                Relawan PMI Kulon Progo
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold mb-4 tracking-tight">
                Lebih dari Sekadar Donor Darah
              </h3>
              <p className="text-white/90 mb-8 leading-relaxed text-sm sm:text-base">
                PMI Kulon Progo tidak hanya fokus pada donor darah, tetapi juga aktif dalam
                berbagai kegiatan kemanusiaan seperti tanggap darurat bencana, pertolongan
                pertama pada kecelakaan, pelatihan relawan, edukasi kesehatan masyarakat,
                dan program sosial lainnya. Kami berkomitmen untuk meningkatkan transparansi
                dan akuntabilitas dalam setiap kegiatan yang kami lakukan.
              </p>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-white/10 border border-white/15 rounded-2xl p-4 backdrop-blur-xs">
                  <div className="text-3xl font-extrabold mb-1">{tentangStats.tahun_pengabdian}</div>
                  <div className="text-xs sm:text-sm text-white/85">Tahun Pengabdian</div>
                </div>
                <div className="bg-white/10 border border-white/15 rounded-2xl p-4 backdrop-blur-xs">
                  <div className="text-3xl font-extrabold mb-1">{tentangStats.relawan_aktif}</div>
                  <div className="text-xs sm:text-sm text-white/85">Relawan Aktif</div>
                </div>
                <div className="bg-white/10 border border-white/15 rounded-2xl p-4 backdrop-blur-xs">
                  <div className="text-3xl font-extrabold mb-1">{tentangStats.masyarakat_terlayani}</div>
                  <div className="text-xs sm:text-sm text-white/85">Masyarakat Terlayani</div>
                </div>
              </div>
            </div>

            {/* Ilustrasi Maskot PMI (menghadap ke kiri menyapa teks) */}
            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <div className="relative flex items-center justify-center">
                <div className="absolute w-52 h-52 sm:w-60 sm:h-60 rounded-full bg-white/95 shadow-2xl border-4 border-white/30" />
                <img
                  src={maskotPmi}
                  alt="Maskot Relawan PMI Kulon Progo"
                  className="relative z-10 w-56 sm:w-64 h-auto object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.28)] hover:scale-105 transition-transform duration-500 select-none"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
