import { useState, useEffect } from "react";
import { Phone, MessageCircle, Activity, Shield, Flame, Wind, Heart, Home, Camera, Info, ChevronDown, Droplet, ClipboardList } from "lucide-react";
import { api, getStorageUrl } from "@/config/api";

const DEFAULT_INFOGRAFIS = {
  id: "default",
  bulan: "NOVEMBER",
  tahun: "2026",
  kontak: {
    markas: "0274 773244",
    ambulance: "0274 7724533",
    whatsapp: "0813 2886 1118",
  },
  stats: {
    pertolongan_pertama: 9,
    kecelakaan: 5,
    kebakaran: 8,
    bencana_alam: 0,
    evakuasi_jenazah: 3,
    home_emergency: 7,
    kegiatan_donor_darah: 12,
    permintaan_darah: 45,
  },
  dokumentasi: [
    "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800",
    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=800",
  ],
  pelayanan: ["PERTOLONGAN PERTAMA", "PELAYANAN AMBULANCE", "EVAKUASI"],
  quote: "Menjadi relawan bukan tentang seberapa besar bantuan yang diberi, tetapi seberapa tulus hati yang tergerak.",
};

export function Infografis() {
  const [infografisList, setInfografisList] = useState<any[]>([]);
  const [activeData, setActiveData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = (isSilent = false) => {
    if (!isSilent) setLoading(true);
    api.get('/api/infografis')
      .then(d => d.data || d)
      .then(data => {
        const rawList = Array.isArray(data) ? data : (data?.data ? data.data : [data]);
        if (Array.isArray(rawList) && rawList.length > 0) {
          const formatted = rawList.map((d: any) => ({
            ...d,
            id: String(d.id),
            kontak: d.kontak ? (typeof d.kontak === 'string' ? JSON.parse(d.kontak) : d.kontak) : {},
            stats: d.stats ? (typeof d.stats === 'string' ? JSON.parse(d.stats) : d.stats) : {},
            dokumentasi: d.dokumentasi ? (typeof d.dokumentasi === 'string' ? JSON.parse(d.dokumentasi) : d.dokumentasi) : [],
            pelayanan: d.pelayanan ? (typeof d.pelayanan === 'string' ? JSON.parse(d.pelayanan) : d.pelayanan) : [],
          }));
          setInfografisList(formatted);
          setActiveData((prev: any) => {
            if (!prev) return formatted[0];
            const currentMatch = formatted.find((item: any) => item.id === String(prev.id));
            return currentMatch || formatted[0];
          });
        } else {
          // Fallback cerdas saat database teman masih kosong agar tampilan tetap rapi & hidup
          setInfografisList([DEFAULT_INFOGRAFIS]);
          setActiveData((prev: any) => prev || DEFAULT_INFOGRAFIS);
        }
      })
      .catch(err => {
        console.warn("Gagal memuat infografis, menggunakan fallback default:", err);
        setInfografisList([DEFAULT_INFOGRAFIS]);
        setActiveData((prev: any) => prev || DEFAULT_INFOGRAFIS);
      })
      .finally(() => {
        if (!isSilent) setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();

    // Auto-update saat tab Beranda dibuka kembali atau admin menyimpan perubahan di tab lain
    const handleFocus = () => fetchData(true);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchData(true);
      }
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "pmi_infografis_last_updated") {
        fetchData(true);
      }
    };
    const handleCustomSync = () => fetchData(true);

    window.addEventListener("focus", handleFocus);
    window.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("storage", handleStorage);
    window.addEventListener("pmi-infografis-updated", handleCustomSync);

    return () => {
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("pmi-infografis-updated", handleCustomSync);
    };
  }, []);

  if (loading) return <div className="text-center py-12 text-white">Memuat Infografis...</div>;
  if (!activeData) return null;

  return (
    <section id="infografis" className="py-20 bg-gradient-to-br from-[#C41E3A] to-[#8B1529] overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16 space-y-4">
          <div className="inline-block px-4 py-1.5 bg-white/20 text-white rounded-full text-xs font-black uppercase tracking-[0.2em]">
            Transparansi & Akuntabilitas
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight">
            INFOGRAFIS PMI KABUPATEN KULON PROGO
          </h2>
          
          <div className="flex flex-col items-center gap-4 mt-6">
            <div className="text-xl font-bold text-white/80 uppercase tracking-widest">
              Laporan Kinerja Bulan:
            </div>
            <div className="relative inline-block">
              <select 
                value={String(activeData.id || "")}
                onChange={(e) => {
                  const targetId = String(e.target.value);
                  const selected = infografisList.find(d => String(d.id) === targetId);
                  if (selected) setActiveData(selected);
                }}
                className="pl-8 pr-12 py-3 bg-white border-2 border-white rounded-2xl text-2xl font-black text-[#C41E3A] shadow-xl focus:ring-4 focus:ring-white/30 outline-none appearance-none cursor-pointer hover:bg-gray-50 transition-all text-center"
              >
                {infografisList.map(item => (
                  <option key={item.id} value={String(item.id)} className="text-gray-900 text-base font-bold">
                    {item.bulan} {item.tahun}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-6 h-6 text-[#C41E3A] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="bg-white border-2 border-gray-100 rounded-[3rem] p-8 md:p-12 shadow-2xl flex flex-col h-full relative z-10">
          
          {/* Stats Section (8 Metrik - Grid 4x2 Simetris di Desktop) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-12">
            {[
              { label: "PERTOLONGAN PERTAMA", value: activeData.stats?.pertolongan_pertama || 0, icon: Heart, color: "text-red-600" },
              { label: "KECELAKAAN", value: activeData.stats?.kecelakaan || 0, icon: Activity, color: "text-orange-600" },
              { label: "KEBAKARAN", value: activeData.stats?.kebakaran || 0, icon: Flame, color: "text-amber-600" },
              { label: "BENCANA ALAM", value: activeData.stats?.bencana_alam || 0, icon: Wind, color: "text-blue-600" },
              { label: "EVAKUASI JENAZAH", value: activeData.stats?.evakuasi_jenazah || 0, icon: Shield, color: "text-slate-700" },
              { label: "HOME EMERGENCY", value: activeData.stats?.home_emergency || 0, icon: Home, color: "text-emerald-600" },
              { label: "KEGIATAN DONOR DARAH", value: activeData.stats?.kegiatan_donor_darah || 0, icon: Droplet, color: "text-rose-600" },
              { label: "PERMINTAAN DARAH", value: activeData.stats?.permintaan_darah || 0, icon: ClipboardList, color: "text-purple-600" },
            ].map((stat, idx) => (
              <div key={idx} className="flex flex-col justify-between text-center group p-4 bg-gray-50 rounded-2xl hover:bg-red-50 hover:border-red-100 transition-all border border-gray-100 shadow-2xs">
                <div className="h-8 flex items-center justify-center text-[10px] font-black text-gray-500 uppercase tracking-widest leading-tight mb-2">
                  <span>{stat.label}</span>
                </div>
                <div className={`text-4xl font-black ${stat.color} mb-2`}>{stat.value}</div>
                <div className="flex justify-center">
                  <stat.icon className={`w-5 h-5 ${stat.color} opacity-30 group-hover:opacity-60 transition-opacity`} />
                </div>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Left: Pelayanan & Kontak */}
            <div className="space-y-8">
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <Info className="w-6 h-6 text-[#C41E3A]" />
                  <h3 className="text-xl font-black text-gray-900 uppercase">PELAYANAN TERPADU</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeData.pelayanan?.filter((item: string) => item && item.trim()).map((item: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl font-bold uppercase tracking-wide text-xs sm:text-sm text-gray-700 hover:bg-[#C41E3A] hover:text-white transition-all shadow-2xs">
                      <div className="w-2 h-2 bg-[#C41E3A] rounded-full shrink-0"></div>
                      <span className="truncate">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-black text-[#C41E3A] uppercase tracking-widest mb-4">Layanan Darurat 24 Jam</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="flex flex-col items-center gap-2 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="w-10 h-10 bg-[#C41E3A] text-white rounded-xl flex items-center justify-center shadow-lg"><Phone className="w-5 h-5" /></div>
                    <div className="text-xs font-bold text-gray-400 uppercase">Markas</div>
                    <div className="text-lg font-black text-gray-900">{activeData.kontak?.markas || '-'}</div>
                  </div>
                  <div className="flex flex-col items-center gap-2 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg"><Activity className="w-5 h-5" /></div>
                    <div className="text-xs font-bold text-gray-400 uppercase">Ambulance</div>
                    <div className="text-lg font-black text-gray-900">{activeData.kontak?.ambulance || '-'}</div>
                  </div>
                  <div className="flex flex-col items-center gap-2 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="w-10 h-10 bg-green-500 text-white rounded-xl flex items-center justify-center shadow-lg"><MessageCircle className="w-5 h-5" /></div>
                    <div className="text-xs font-bold text-gray-400 uppercase">WhatsApp</div>
                    <div className="text-lg font-black text-gray-900">{activeData.kontak?.whatsapp || '-'}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Dokumentasi */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <Camera className="w-6 h-6 text-[#C41E3A]" />
                <h3 className="text-xl font-black text-gray-900 uppercase">DOKUMENTASI</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {activeData.dokumentasi?.filter((img: string | null) => img).map((img: string, idx: number) => (
                  <div key={idx} className="aspect-[4/3] bg-gray-50 rounded-2xl overflow-hidden group relative shadow-md border border-gray-200">
                    <img 
                      src={getStorageUrl(img)} 
                      alt={`Dokumentasi ${idx + 1}`} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  </div>
                ))}
              </div>
              {(!activeData.dokumentasi || activeData.dokumentasi.filter((img: string | null) => img).length === 0) && (
                <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-200 rounded-2xl">
                  Belum ada dokumentasi
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Section: Quote */}
        <div className="mt-16 text-center">
          <div className="max-w-4xl mx-auto p-12 bg-[#C41E3A] rounded-[3rem] shadow-2xl shadow-[#C41E3A]/20 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
            <div className="relative z-10">
              <div className="text-white/40 text-6xl font-serif absolute -top-4 -left-2">"</div>
              <p className="text-2xl md:text-3xl font-bold italic text-white leading-relaxed px-6">
                {activeData.quote}
              </p>
              <div className="text-white/40 text-6xl font-serif absolute -bottom-12 -right-2 rotate-180">"</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

