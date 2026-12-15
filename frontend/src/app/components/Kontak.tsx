import { Phone, MapPin, Send, Ambulance, Droplet, Clock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/config/api";
import { SITE_CONFIG } from "@/config/site";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function Kontak() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = formData.name.trim();
    const cleanPhone = formData.phone.trim();

    if (!cleanName || !/^[\p{L}\s.,'()-]+$/u.test(cleanName)) {
      toast.error("Nama lengkap hanya boleh berisi huruf dan tidak boleh mengandung angka.");
      return;
    }

    if (!/^[0-9]{10,15}$/.test(cleanPhone)) {
      toast.error("Nomor WhatsApp harus berupa angka (10–15 digit).");
      return;
    }

    setIsSubmitting(true);

    try {
      const now = new Date();
      const formattedDate = now.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      await api.post("/api/pesans", {
        ...formData,
        name: cleanName,
        phone: cleanPhone,
        subject: "Pertanyaan / Pesan Masyarakat",
        date: formattedDate,
        read: false,
        replied: false,
      });

      toast.success("Terima kasih! Pesan Anda telah terkirim. Tim kami akan segera menghubungi Anda.");
      setFormData({ name: "", email: "", phone: "", message: "" });
    } catch (error: any) {
      console.error("Error sending message:", error);
      toast.error(error.message || "Gagal mengirim pesan. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const contacts = [
    {
      icon: Phone,
      title: "Markas",
      value: SITE_CONFIG.phone,
      link: `tel:${SITE_CONFIG.phoneRaw}`,
      fullWidth: false,
    },
    {
      icon: Ambulance,
      title: "Ambulans",
      value: SITE_CONFIG.ambulance,
      link: `tel:${SITE_CONFIG.ambulanceRaw}`,
      fullWidth: false,
    },
    {
      icon: WhatsAppIcon,
      title: "Layanan Emergency (WA Only)",
      value: SITE_CONFIG.whatsapp,
      link: SITE_CONFIG.whatsappLink,
      fullWidth: false,
    },
    {
      icon: Droplet,
      title: "Layanan Permintaan Darah",
      value: SITE_CONFIG.utdWhatsapp,
      link: SITE_CONFIG.utdWhatsappLink,
      fullWidth: false,
    },
    {
      icon: WhatsAppIcon,
      title: "P2D2S UDD PMI Kabupaten Kulon Progo",
      value: SITE_CONFIG.p2d2sWhatsapp,
      link: SITE_CONFIG.p2d2sWhatsappLink,
      fullWidth: true,
    },
    {
      icon: MapPin,
      title: "Alamat",
      value: SITE_CONFIG.address,
      link: SITE_CONFIG.mapsLink,
      fullWidth: true,
    },
  ];

  return (
    <section id="kontak" className="py-16 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Hubungi Kami</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Ada pertanyaan atau ingin berpartisipasi? Hubungi kami melalui kontak di bawah ini
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div>
            <h3 className="font-semibold mb-6">Informasi Kontak</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-6">
              {contacts.map((contact, index) => (
                <a
                  key={index}
                  href={contact.link}
                  target={contact.link.startsWith("http") ? "_blank" : undefined}
                  rel={contact.link.startsWith("http") ? "noopener noreferrer" : undefined}
                  className={`flex items-start gap-3.5 p-4 bg-white rounded-xl border border-border hover:border-primary/40 hover:shadow-md transition-all ${
                    contact.fullWidth ? "sm:col-span-2" : ""
                  }`}
                >
                  <div className="flex-shrink-0">
                    <div className="w-11 h-11 bg-primary/10 rounded-lg flex items-center justify-center">
                      <contact.icon className="w-5 h-5 text-primary" />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-xs text-muted-foreground mb-1 leading-snug">
                      {contact.title}
                    </div>
                    <div className="text-sm sm:text-base font-semibold text-foreground break-words">
                      {contact.value}
                    </div>
                  </div>
                </a>
              ))}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h4 className="font-semibold text-blue-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-700" />
                  <span>Jam Operasional</span>
                </h4>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
                  Buka 24 Jam
                </span>
              </div>
              <div className="space-y-3 text-sm text-blue-900">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 pb-2.5 border-b border-blue-200/70">
                  <span className="text-blue-800">Markas &amp; Layanan Darurat</span>
                  <span className="font-semibold">Setiap Hari, 24 Jam</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 pb-2.5 border-b border-blue-200/70">
                  <span className="text-blue-800">Pelayanan Donor Darah</span>
                  <span className="font-semibold">Senin - Minggu, 08:00 - 20:30 WIB</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5">
                  <span className="text-blue-800">Permintaan Darah</span>
                  <span className="font-semibold">Setiap Hari (24 Jam)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-border p-8 shadow-sm">
            <h3 className="font-semibold mb-6">Kirim Pesan</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm mb-2">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value.replace(/[0-9<>]/g, "") })
                  }
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Masukkan nama Anda"
                />
                <p className="text-xs text-muted-foreground mt-1">Hanya huruf (tanpa angka).</p>
              </div>

              <div>
                <label className="block text-sm mb-2">Email</label>
                <input
                  type="email"
                  required
                  maxLength={255}
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="email@example.com"
                />
              </div>

              <div>
                <label className="block text-sm mb-2">Nomor WhatsApp</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  maxLength={15}
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value.replace(/\D/g, "") })
                  }
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Contoh: 08123456789"
                />
                <p className="text-xs text-muted-foreground mt-1">Hanya angka (10–15 digit).</p>
              </div>

              <div>
                <label className="block text-sm mb-2">Pesan</label>
                <textarea
                  required
                  maxLength={5000}
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value.replace(/[<>]/g, "") })
                  }
                  rows={4}
                  className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                  placeholder="Tulis pesan Anda di sini..."
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-[#C21219] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
                {isSubmitting ? "Mengirim..." : "Kirim Pesan"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}