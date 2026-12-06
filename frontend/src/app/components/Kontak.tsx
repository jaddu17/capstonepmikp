import { Phone, Mail, MapPin, Send } from "lucide-react";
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
      title: "Telepon",
      value: SITE_CONFIG.phone,
      link: `tel:${SITE_CONFIG.phoneRaw}`,
    },
    {
      icon: Mail,
      title: "Email",
      value: SITE_CONFIG.email,
      link: `mailto:${SITE_CONFIG.email}`,
    },
    {
      icon: WhatsAppIcon,
      title: "WhatsApp",
      value: SITE_CONFIG.whatsapp,
      link: SITE_CONFIG.whatsappLink,
    },
    {
      icon: MapPin,
      title: "Alamat",
      value: SITE_CONFIG.address,
      link: SITE_CONFIG.mapsLink,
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
            <div className="space-y-4 mb-8">
              {contacts.map((contact, index) => (
                <a
                  key={index}
                  href={contact.link}
                  target={contact.link.startsWith("http") ? "_blank" : undefined}
                  rel={contact.link.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="flex items-start gap-4 p-4 bg-white rounded-xl border border-border hover:shadow-md transition-shadow"
                >
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <contact.icon className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                  <div>
                    <div className="font-medium text-sm text-muted-foreground mb-1">
                      {contact.title}
                    </div>
                    <div className="text-foreground">{contact.value}</div>
                  </div>
                </a>
              ))}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <h4 className="font-semibold text-blue-900 mb-3">
                Jam Operasional
              </h4>
              <div className="space-y-2 text-blue-800">
                <div className="flex justify-between">
                  <span>Senin - Jumat</span>
                  <span className="font-medium">08:00 - 16:00 WIB</span>
                </div>
                <div className="flex justify-between">
                  <span>Sabtu</span>
                  <span className="font-medium">08:00 - 12:00 WIB</span>
                </div>
                <div className="flex justify-between">
                  <span>Minggu & Libur</span>
                  <span className="font-medium">Tutup</span>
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