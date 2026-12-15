/**
 * Konfigurasi Informasi Kontak dan Identitas Situs PMI Kabupaten Kulon Progo
 * Dipusatkan di satu file untuk mematuhi SOP Poin 3 (No Hardcoded Values)
 */

export const SITE_CONFIG = {
  name: "PMI Kabupaten Kulon Progo",
  shortName: "PMI Kulon Progo",
  address: "Jl. Bhayangkara, Serut, Pengasih, Kec. Pengasih, Kabupaten Kulon Progo, Daerah Istimewa Yogyakarta 55652",
  phone: "0274 773244",
  phoneRaw: "0274773244",
  ambulance: "0274 7724533",
  ambulanceRaw: "02747724533",
  whatsapp: "0813-2886-1118",
  whatsappRaw: "6281328861118",
  whatsappLink: "https://wa.me/6281328861118",
  p2d2sWhatsapp: "0852-8302-7655",
  p2d2sWhatsappRaw: "6285283027655",
  p2d2sWhatsappLink: "https://wa.me/6285283027655",
  utdWhatsapp: "0821-3340-3011",
  utdWhatsappRaw: "6282133403011",
  utdWhatsappLink: "https://wa.me/6282133403011",
  instagram: "@humaspmikulonprogo",
  instagramLink: "https://www.instagram.com/humaspmikulonprogo/",
  mapsLink: "https://maps.app.goo.gl/48zFJTeA3xpcceGo9",
  emergencyContact: "0274 773244 / 0813-2886-1118",
  weatherApiUrl:
    import.meta.env.VITE_WEATHER_API_URL || "https://api.open-meteo.com/v1/forecast",
};
