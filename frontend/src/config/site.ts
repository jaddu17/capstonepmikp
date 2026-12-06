/**
 * Konfigurasi Informasi Kontak dan Identitas Situs PMI Kabupaten Kulon Progo
 * Dipusatkan di satu file untuk mematuhi SOP Poin 3 (No Hardcoded Values)
 */

export const SITE_CONFIG = {
  name: "PMI Kabupaten Kulon Progo",
  shortName: "PMI Kulon Progo",
  address: "Jl. Bhayangkara, Serut, Pengasih, Kec. Pengasih, Kabupaten Kulon Progo, Daerah Istimewa Yogyakarta 55652",
  phone: "(0274) 773456",
  phoneRaw: "0274773456",
  whatsapp: "0813-2886-1118",
  whatsappRaw: "6281328861118",
  whatsappLink: "https://wa.me/6281328861118",
  email: "pmi.kulonprogo@gmail.com",
  instagram: "@humaspmikulonprogo",
  instagramLink: "https://www.instagram.com/humaspmikulonprogo/",
  mapsLink: "https://maps.app.goo.gl/48zFJTeA3xpcceGo9",
  emergencyContact: "(0274) 773456 / 0813-2886-1118",
  massDonorFormUrl: "https://bit.ly/PermohonanDonorDarahMassal",
  massDonorFormLabel: "bit.ly/PermohonanDonorDarahMassal",
  weatherApiUrl:
    import.meta.env.VITE_WEATHER_API_URL || "https://api.open-meteo.com/v1/forecast",
};
