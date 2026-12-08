import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Droplet, Calendar, X, ChevronRight } from "lucide-react";
import maskotPmi from "../../assets/maskot_pmi.png";
import { SITE_CONFIG } from "@/config/site";
import { WhatsAppIcon } from "./WhatsAppIcon";

const BUBBLE_DISMISSED_KEY = "pmi_mascot_bubble_dismissed";

function getGreetingByPath(pathname: string): string {
  switch (pathname) {
    case "/":
      return "Halo! Butuh info stok darah atau jadwal?";
    case "/stok-darah":
      return "Cek ketersediaan stok darah terbaru di sini!";
    case "/info-donor":
      return "Yuk cek syarat donor darah dulu!";
    case "/jadwal":
      return "Cek jadwal mobile unit terdekat ya!";
    case "/donasi":
      return "Terima kasih atas kebaikanmu!";
    case "/berita":
      return "Ikuti kabar kegiatan terbaru PMI!";
    default:
      return "Ada yang bisa kami bantu?";
  }
}

export function MaskotHelper() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(BUBBLE_DISMISSED_KEY) === "1";
    } catch {
      return false;
    }
  });
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Tutup panel saat pindah halaman
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Tutup panel saat klik di luar atau tekan Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const dismissBubble = (e: React.MouseEvent) => {
    e.stopPropagation();
    setBubbleDismissed(true);
    try {
      sessionStorage.setItem(BUBBLE_DISMISSED_KEY, "1");
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
  };

  const greeting = getGreetingByPath(location.pathname);

  return (
    <div
      ref={containerRef}
      className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3"
    >
      {/* Panel Akses Cepat saat Maskot diklik */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Bantuan Cepat PMI Kulon Progo"
          className="w-80 max-w-[calc(100vw-2.5rem)] bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-200"
        >
          {/* Header Panel */}
          <div className="bg-gradient-to-r from-[#C41E3A] to-[#8B1529] px-4 py-3.5 text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center p-1 shadow-sm shrink-0">
                <img
                  src={maskotPmi}
                  alt="Maskot PMI"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-sm leading-tight truncate">
                  Bantuan Cepat PMI
                </div>
                <div className="text-[11px] text-white/85 truncate">
                  PMI Kabupaten Kulon Progo
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup bantuan cepat"
              className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Daftar Aksi Cepat */}
          <div className="p-3 space-y-2">
            <Link
              to="/stok-darah"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-gray-50 hover:bg-red-50 border border-gray-100 hover:border-red-200 transition-all group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-red-100 text-primary flex items-center justify-center shrink-0">
                  <Droplet className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-gray-900 leading-tight">
                    Cek Stok Darah
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    Ketersediaan golongan A, B, O, AB
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-primary shrink-0" />
            </Link>

            <Link
              to="/jadwal"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-gray-50 hover:bg-red-50 border border-gray-100 hover:border-red-200 transition-all group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-gray-900 leading-tight">
                    Jadwal Mobile Unit
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    Agenda kegiatan &amp; syarat pengajuan
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-primary shrink-0" />
            </Link>

            <a
              href={SITE_CONFIG.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-gray-50 hover:bg-emerald-50 border border-gray-100 hover:border-emerald-200 transition-all group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-[#25D366] flex items-center justify-center shrink-0">
                  <WhatsAppIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-gray-900 leading-tight">
                    Layanan Emergency
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    WA {SITE_CONFIG.whatsapp}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 shrink-0" />
            </a>

            <a
              href={`${SITE_CONFIG.p2d2sWhatsappLink}?text=${encodeURIComponent(
                "Halo P2D2S UDD PMI Kabupaten Kulon Progo, kami ingin mengajukan kegiatan Mobile Unit donor darah dan meminta tautan formulir permohonannya."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-gray-50 hover:bg-emerald-50 border border-gray-100 hover:border-emerald-200 transition-all group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-[#25D366] flex items-center justify-center shrink-0">
                  <WhatsAppIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-gray-900 leading-tight">
                    Pengajuan Mobile Unit (P2D2S)
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    WA {SITE_CONFIG.p2d2sWhatsapp}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-emerald-600 shrink-0" />
            </a>
          </div>
        </div>
      )}

      {/* Baris Balon Sapaan + Tombol Maskot */}
      <div className="flex items-center gap-2.5">
        {!isOpen && !bubbleDismissed && (
          <div
            onClick={() => setIsOpen(true)}
            className="hidden sm:flex items-center gap-2 bg-white text-gray-800 border border-gray-200 shadow-lg rounded-2xl rounded-br-sm px-3.5 py-2 text-xs font-semibold cursor-pointer hover:border-primary/40 transition-all max-w-[230px]"
          >
            <span className="leading-snug">{greeting}</span>
            <button
              type="button"
              onClick={dismissBubble}
              aria-label="Tutup sapaan"
              className="p-0.5 text-gray-400 hover:text-gray-700 rounded-full shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Buka Bantuan Cepat PMI"
          title="Bantuan Cepat PMI Kulon Progo"
          className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white border-2 border-primary/25 shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center p-1.5 cursor-pointer group"
        >
          <img
            src={maskotPmi}
            alt="Maskot PMI Kulon Progo"
            className="w-full h-full object-contain group-hover:-rotate-6 transition-transform duration-300 select-none"
          />
          <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white"></span>
          </span>
        </button>
      </div>
    </div>
  );
}
