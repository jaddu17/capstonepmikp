import { useEffect, useState } from "react";
import { Instagram, MapPin, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "../../assets/logo_pmi.svg";
import { SITE_CONFIG } from "@/config/site";
import { WhatsAppIcon } from "./WhatsAppIcon";
import {
  getCachedVisitorSummary,
  subscribeVisitorSummary,
  type VisitorSummary,
} from "@/utils/visitorTracker";

export function Footer() {
  const [visitorStats, setVisitorStats] = useState<VisitorSummary | null>(() => getCachedVisitorSummary());

  useEffect(() => {
    return subscribeVisitorSummary((summary) => {
      setVisitorStats(summary);
    });
  }, []);

  const quickLinks = [
    { name: "Beranda", href: "/" },
    { name: "Stok Darah", href: "/stok-darah" },
    { name: "Jadwal Mobile Unit", href: "/jadwal" },
    { name: "Berita", href: "/berita" },
    { name: "Donasi", href: "/donasi" },
  ];

  const services = [
    { name: "Donor Darah", href: "/stok-darah" },
    { name: "Pertolongan Pertama", href: "/berita" },
    { name: "Tanggap Bencana", href: "/berita" },
    { name: "Pelatihan Relawan", href: "/kontak" },
  ];

  const quickContacts = [
    {
      name: "Instagram Resmi",
      icon: Instagram,
      href: SITE_CONFIG.instagramLink,
      hoverClass: "hover:bg-[#E1306C]",
    },
    {
      name: "WhatsApp Admin",
      icon: WhatsAppIcon,
      href: SITE_CONFIG.whatsappLink,
      hoverClass: "hover:bg-[#25D366]",
    },
    {
      name: "Lokasi Google Maps",
      icon: MapPin,
      href: SITE_CONFIG.mapsLink,
      hoverClass: "hover:bg-[#EA4335]",
    },
  ];

  return (
    <footer className="bg-gray-900 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="mb-6">
              <div className="inline-flex items-center gap-3.5 bg-white rounded-xl px-5 py-4">
                <img
                  src={logo}
                  alt="Logo Palang Merah Indonesia"
                  className="h-9 w-auto object-contain shrink-0"
                />
                <div className="pl-3.5 border-l-[1.5px] border-[#E20A16]">
                  <div className="text-[11px] font-extrabold text-[#E20A16] leading-[1.15] tracking-tight uppercase">
                    <div>KABUPATEN</div>
                    <div>KULON PROGO</div>
                  </div>
                </div>
              </div>
            </div>
            <p className="text-sm text-gray-400 mb-5 leading-relaxed">
              Palang Merah Indonesia Kabupaten Kulon Progo melayani dengan sepenuh hati
              untuk kemanusiaan.
            </p>
            {/* 4 Ikon Akses Cepat Fungsional */}
            <div className="flex gap-2.5">
              {quickContacts.map((contact) => (
                <a
                  key={contact.name}
                  href={contact.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center text-gray-300 hover:text-white ${contact.hoverClass} transition-all duration-300 transform hover:scale-110 shadow-sm cursor-pointer`}
                  title={contact.name}
                  aria-label={contact.name}
                >
                  <contact.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Menu Cepat</h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Layanan</h3>
            <ul className="space-y-2">
              {services.map((service) => (
                <li key={service.name}>
                  <Link
                    to={service.href}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Kontak</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <a
                  href={SITE_CONFIG.mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors block leading-relaxed"
                  title="Lihat lokasi di Google Maps"
                >
                  Jl. Bhayangkara, Serut, Pengasih<br />
                  Kec. Pengasih, Kabupaten Kulon Progo<br />
                  Daerah Istimewa Yogyakarta 55652
                </a>
              </li>
              <li className="mt-3">
                <a
                  href={`tel:${SITE_CONFIG.phoneRaw}`}
                  className="hover:text-white transition-colors"
                >
                  {SITE_CONFIG.phone}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-center md:text-left space-y-1">
              <p className="text-sm text-gray-400">
                © 2026 PMI Kabupaten Kulon Progo • Teknologi Informasi UMY
              </p>
              <p className="text-xs text-gray-500">
                Tim Pengembang: Linda Permata Sari, Hanun Nisa S., Atiqah Shafa M. J.
              </p>
            </div>
            {visitorStats && (
              <div
                className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-3.5 py-1.5 rounded-full bg-gray-800/80 border border-gray-700/80 text-xs text-gray-300"
                title={`Total tayangan halaman: ${visitorStats.total_page_views.toLocaleString("id-ID")}`}
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <Eye className="w-3.5 h-3.5 text-gray-400" />
                <span>
                  Hari ini:{" "}
                  <strong className="text-white font-semibold">
                    {visitorStats.today_visitors.toLocaleString("id-ID")}
                  </strong>
                </span>
                <span className="text-gray-600">•</span>
                <span>
                  Total:{" "}
                  <strong className="text-white font-semibold">
                    {visitorStats.total_visitors.toLocaleString("id-ID")}
                  </strong>{" "}
                  pengunjung
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
