import { useState, useEffect, useRef } from "react";
import { Calendar, ArrowRight, X, Clock, Tag, Share2, Check, Loader2, AlertCircle, Search, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { api, getStorageUrl } from "@/config/api";
import { Pagination } from "./ui/pagination";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

interface NewsItem {
  id?: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  content: string;
  image: string;
  published: boolean;
  created_at?: string;
}

const INDONESIAN_MONTHS: Record<string, number> = {
  januari: 0, jan: 0,
  februari: 1, feb: 1,
  maret: 2, mar: 2,
  april: 3, apr: 3,
  mei: 4,
  juni: 5, jun: 5,
  juli: 6, jul: 6,
  agustus: 7, agu: 7, agt: 7,
  september: 8, sep: 8,
  oktober: 9, okt: 9,
  november: 10, nov: 10,
  desember: 11, des: 11,
};

function isNewsRecent(item: NewsItem, maxDays = 7): boolean {
  let parsed: Date | null = null;

  if (item.date) {
    const parts = item.date.trim().split(/\s+/);
    if (parts.length >= 3) {
      const day = parseInt(parts[0], 10);
      const monthIdx = INDONESIAN_MONTHS[parts[1].toLowerCase()];
      const year = parseInt(parts[2], 10);
      if (!isNaN(day) && monthIdx !== undefined && !isNaN(year)) {
        parsed = new Date(year, monthIdx, day);
      }
    }
    if (!parsed) {
      const fallback = new Date(item.date);
      if (!isNaN(fallback.getTime())) parsed = fallback;
    }
  }

  if (!parsed && item.created_at) {
    const created = new Date(item.created_at);
    if (!isNaN(created.getTime())) parsed = created;
  }

  if (!parsed) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const articleDay = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  const diffDays = Math.floor((today.getTime() - articleDay.getTime()) / (1000 * 60 * 60 * 24));

  return diffDays >= 0 && diffDays <= maxDays;
}

const NEWS_PER_PAGE = 6;
const DEFAULT_NEWS_CATEGORIES = [
  "Donor Darah",
  "Pelayanan Gawat Darurat",
  "Giat Relawan",
  "Diklat",
  "Pelatihan",
  "Tanggap Darurat",
  "Rekrutmen",
];

export function Berita() {
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [availableCategories, setAvailableCategories] = useState<string[]>(DEFAULT_NEWS_CATEGORIES);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState<string>("");
  const [availableYears, setAvailableYears] = useState<string[]>([]);
  const [yearOpen, setYearOpen] = useState(false);
  const [searchInput, setSearchInput] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [copiedShare, setCopiedShare] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const hasCheckedArtikelRef = useRef(false);

  const fetchNews = (
    page = 1,
    category = selectedCategory,
    year = selectedYear,
    search = debouncedSearch
  ) => {
    setLoading(true);
    setFetchError("");
    const params = new URLSearchParams({
      page: String(page),
      per_page: String(NEWS_PER_PAGE),
    });
    if (category && category !== "Semua") {
      params.set("category", category);
    }
    if (year) {
      params.set("year", year);
    }
    if (search.trim()) {
      params.set("search", search.trim());
    }

    api.get(`/api/beritas?${params.toString()}`)
      .then(res => {
        const items = res.data || (Array.isArray(res) ? res : []);
        setTotalPages(res.last_page || 1);
        setTotalItems(res.total || items.length);
        setCurrentPage(res.current_page || page);
        setNewsList(items);
        if (Array.isArray(res.available_years)) {
          setAvailableYears(res.available_years);
        }
        if (Array.isArray(res.available_categories) && res.available_categories.length > 0) {
          setAvailableCategories(res.available_categories);
        }

        // Cek parameter ?artikel hanya sekali saat halaman pertama kali dibuka
        if (!hasCheckedArtikelRef.current) {
          hasCheckedArtikelRef.current = true;
          const artikelParam = new URLSearchParams(window.location.search).get("artikel")?.trim();
          if (artikelParam && /^\d+$/.test(artikelParam)) {
            const matched = items.find((item: NewsItem) => String(item.id) === artikelParam);
            if (matched) {
              setSelectedNews(matched);
            } else {
              api.get(`/api/beritas/${artikelParam}`)
                .then(detailRes => {
                  const article = detailRes?.data || detailRes;
                  if (article && article.id && article.published !== false) {
                    setSelectedNews(article);
                  }
                })
                .catch(() => {
                  // Abaikan jika artikel tidak ditemukan (404) atau error
                });
            }
          }
        }

        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching beritas:", err);
        setFetchError("Gagal memuat berita terbaru.");
        setLoading(false);
      });
  };

  // Debounce input pencarian 350ms agar tidak membanjiri API saat mengetik
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    fetchNews(1, selectedCategory, selectedYear, debouncedSearch);
  }, [selectedCategory, selectedYear, debouncedSearch]);

  const handleCategoryChange = (category: string) => {
    if (category === selectedCategory) return;
    setSelectedCategory(category);
  };

  const handleResetFilters = () => {
    setSelectedCategory("Semua");
    setSelectedYear("");
    setSearchInput("");
    setDebouncedSearch("");
  };

  const hasActiveFilters =
    selectedCategory !== "Semua" || selectedYear !== "" || debouncedSearch !== "";

  const handlePageChange = (page: number) => {
    fetchNews(page, selectedCategory, selectedYear, debouncedSearch);
    document.getElementById("berita")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleShareNews = async (news: NewsItem) => {
    const basePath = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
    const shareUrl = `${window.location.origin}${basePath}/berita${news.id ? `?artikel=${encodeURIComponent(String(news.id))}` : ""}`;
    const shareTitle = `${news.title} - PMI Kulon Progo`;
    const shareText = news.excerpt || news.title;

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err: any) {
        if (err?.name === "AbortError") {
          return;
        }
      }
    }

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = shareUrl;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopiedShare(true);
      toast.success("Tautan berita berhasil disalin!");
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      toast.error("Gagal menyalin tautan berita.");
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      "Donor Darah": "bg-red-100 text-red-800",
      "Pelayanan Gawat Darurat": "bg-rose-100 text-rose-800",
      "Giat Relawan": "bg-purple-100 text-purple-800",
      Diklat: "bg-amber-100 text-amber-800",
      Pelatihan: "bg-blue-100 text-blue-800",
      "Tanggap Darurat": "bg-orange-100 text-orange-800",
      Rekrutmen: "bg-green-100 text-green-800",
    };
    return colors[category] || "bg-slate-100 text-slate-800";
  };

  return (
    <section id="berita" className="pt-10 pb-16 sm:pt-12 sm:pb-20 bg-gray-50 overflow-hidden min-h-[70vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 sm:mb-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-2 tracking-tight">
            Berita &amp; Kegiatan
          </h2>
          <p className="text-muted-foreground max-w-2xl text-sm sm:text-base leading-relaxed">
            Ikuti perkembangan terbaru mengenai program kemanusiaan dan aksi relawan PMI Kulon Progo.
          </p>
        </div>

        {/* Toolbar 1 Baris: Pencarian (Kiri) + Dropdown Kategori & Tahun (Kanan) sejajar grid berita */}
        <div className="bg-white rounded-2xl border border-gray-200/90 shadow-xs p-2.5 sm:p-3 mb-8 flex flex-col md:flex-row md:items-center gap-2.5">
          {/* Kiri: Pencarian */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              maxLength={100}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value.replace(/[<>]/g, ""))}
              placeholder="Cari berita atau kegiatan PMI..."
              aria-label="Cari berita"
              className="w-full pl-10 pr-8 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-800 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Kanan: Custom Dropdown Kategori & Dropdown Tahun (Scrollable, Tinggi Tetap) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 md:shrink-0">
            <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-label="Filter kategori berita"
                  className={`sm:w-56 flex items-center justify-between gap-2 pl-3 pr-3 py-2.5 bg-gray-50 hover:bg-white border rounded-xl text-xs sm:text-sm font-semibold text-gray-700 transition-all cursor-pointer ${
                    categoryOpen
                      ? "bg-white border-primary ring-2 ring-primary/20"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Tag className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className="truncate">
                      {selectedCategory === "Semua" ? "Semua Kategori" : selectedCategory}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${
                      categoryOpen ? "rotate-180 text-primary" : ""
                    }`}
                  />
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                sideOffset={6}
                className="w-[var(--radix-popover-trigger-width)] min-w-[220px] p-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-50"
              >
                <div className="max-h-56 overflow-y-auto space-y-0.5 pr-0.5">
                  {["Semua", ...availableCategories].map((cat) => {
                    const isActive = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          handleCategoryChange(cat);
                          setCategoryOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm text-left transition-colors cursor-pointer ${
                          isActive
                            ? "bg-red-50 text-primary font-bold"
                            : "text-gray-700 hover:bg-gray-100 font-medium"
                        }`}
                      >
                        <span className="truncate">
                          {cat === "Semua" ? "Semua Kategori" : cat}
                        </span>
                        {isActive && <Check className="w-4 h-4 text-primary shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </PopoverContent>
            </Popover>

            <Popover open={yearOpen} onOpenChange={setYearOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-label="Filter tahun berita"
                  className={`sm:w-40 flex items-center justify-between gap-2 pl-3 pr-3 py-2.5 bg-gray-50 hover:bg-white border rounded-xl text-xs sm:text-sm font-semibold text-gray-700 transition-all cursor-pointer ${
                    yearOpen
                      ? "bg-white border-primary ring-2 ring-primary/20"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className="truncate">
                      {selectedYear ? `Tahun ${selectedYear}` : "Semua Tahun"}
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${
                      yearOpen ? "rotate-180 text-primary" : ""
                    }`}
                  />
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                sideOffset={6}
                className="w-[var(--radix-popover-trigger-width)] min-w-[160px] p-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-50"
              >
                <div className="max-h-56 overflow-y-auto space-y-0.5 pr-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedYear("");
                      setYearOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm text-left transition-colors cursor-pointer ${
                      selectedYear === ""
                        ? "bg-red-50 text-primary font-bold"
                        : "text-gray-700 hover:bg-gray-100 font-medium"
                    }`}
                  >
                    <span>Semua Tahun</span>
                    {selectedYear === "" && <Check className="w-4 h-4 text-primary shrink-0" />}
                  </button>
                  {availableYears.map((yr) => {
                    const isActive = selectedYear === yr;
                    return (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => {
                          setSelectedYear(yr);
                          setYearOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm text-left transition-colors cursor-pointer ${
                          isActive
                            ? "bg-red-50 text-primary font-bold"
                            : "text-gray-700 hover:bg-gray-100 font-medium"
                        }`}
                      >
                        <span>Tahun {yr}</span>
                        {isActive && <Check className="w-4 h-4 text-primary shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </PopoverContent>
            </Popover>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-primary bg-red-50 hover:bg-red-100 border border-red-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="py-24 text-center text-muted-foreground flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="text-base font-medium">Memuat berita terbaru...</span>
          </div>
        ) : fetchError ? (
          <div className="py-16 text-center text-red-600 flex flex-col items-center justify-center gap-3">
            <AlertCircle className="w-8 h-8" />
            <span className="text-base font-medium">{fetchError}</span>
            <button
              onClick={() => fetchNews(currentPage, selectedCategory, selectedYear, debouncedSearch)}
              className="mt-2 text-sm bg-red-100 text-red-800 px-4 py-2 rounded-xl hover:bg-red-200 transition-colors font-semibold"
            >
              Coba Lagi
            </button>
          </div>
        ) : newsList.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground text-base space-y-4">
            <p>
              {hasActiveFilters
                ? "Tidak ada berita yang cocok dengan filter atau kata kunci pencarian Anda."
                : "Belum ada berita yang dipublikasikan saat ini."}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-[#C21219] transition-colors cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
              {newsList.map((item, index) => (
                <div
                  key={item.id || index}
                  className="group bg-white rounded-3xl overflow-hidden shadow-sm border border-border hover:shadow-2xl hover:-translate-y-2 transition-all duration-300"
                >
                  <div className="aspect-[16/10] bg-gray-200 overflow-hidden relative">
                    <img
                      src={getStorageUrl(item.image)}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute top-4 left-4">
                      <span className={`px-4 py-1.5 rounded-full text-xs font-bold shadow-lg ${getCategoryColor(item.category)}`}>
                        {item.category}
                      </span>
                    </div>
                    {isNewsRecent(item) && (
                      <div className="absolute top-4 right-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary text-white text-[11px] font-black uppercase tracking-wider shadow-lg">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                          </span>
                          BARU
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-6 sm:p-8">
                    <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground mb-4 uppercase tracking-wider">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{item.date}</span>
                    </div>
                    <h3 className="text-xl font-bold mb-4 text-gray-900 group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-muted-foreground text-sm mb-6 line-clamp-3 leading-relaxed">
                      {item.excerpt}
                    </p>
                    <button 
                      onClick={() => setSelectedNews(item)}
                      className="w-full py-3.5 bg-gray-50 text-gray-900 font-bold text-sm rounded-2xl flex items-center justify-center gap-2 group-hover:bg-primary group-hover:text-white transition-all shadow-sm"
                    >
                      Baca Selengkapnya
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls (6 Berita per Halaman) */}
            <Pagination
              currentPage={currentPage}
              lastPage={totalPages}
              total={totalItems}
              perPage={NEWS_PER_PAGE}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>

      {/* Full Content Modal */}
      {selectedNews && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 md:p-8 bg-gray-900/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-2xl sm:rounded-[2.5rem] shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col relative animate-in zoom-in-95 duration-300">
            <button 
              onClick={() => setSelectedNews(null)}
              className="absolute top-3 right-3 sm:top-6 sm:right-6 z-20 w-10 h-10 sm:w-12 sm:h-12 bg-white/90 hover:bg-white text-gray-900 rounded-full flex items-center justify-center shadow-xl transition-all hover:rotate-90 group cursor-pointer"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6 group-hover:scale-110" />
            </button>

            <div className="overflow-y-auto custom-scrollbar">
              {selectedNews.image && (
                <div className="relative w-full bg-gray-950 overflow-hidden flex items-center justify-center max-h-[55vh] sm:max-h-[480px]">
                  {/* Latar blur halus dari foto yang sama agar foto kotak/portrait tetap estetik */}
                  <img
                    src={getStorageUrl(selectedNews.image)}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-45 pointer-events-none select-none"
                  />
                  {/* Foto utama tampil 100% utuh tanpa terpotong */}
                  <img
                    src={getStorageUrl(selectedNews.image)}
                    alt={selectedNews.title}
                    className="relative z-10 w-full max-h-[55vh] sm:max-h-[480px] object-contain"
                  />
                </div>
              )}
              
              <div className="p-5 sm:p-8 md:p-16">
                <div className="flex flex-wrap items-center gap-3 sm:gap-6 mb-6 sm:mb-8">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-primary bg-primary/5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full">
                    <Tag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    {selectedNews.category}
                  </div>
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-muted-foreground">
                    <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    {selectedNews.date}
                  </div>
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-muted-foreground">
                    <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    5 Menit Baca
                  </div>
                </div>

                <h2 className="text-2xl sm:text-3xl md:text-5xl font-black text-gray-900 mb-6 sm:mb-10 leading-[1.15] tracking-tight">
                  {selectedNews.title}
                </h2>

                <div className="prose prose-base sm:prose-lg max-w-none text-gray-600 leading-relaxed space-y-4 sm:space-y-6">
                  {selectedNews.content.split('\n').map((paragraph, i) => (
                    <p key={i} className="text-base sm:text-xl">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="mt-10 sm:mt-16 pt-6 sm:pt-10 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 sm:w-12 sm:h-12 bg-primary rounded-full flex items-center justify-center text-white font-bold shrink-0">
                      PMI
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 text-sm sm:text-base">Admin PMI Kulon Progo</div>
                      <div className="text-xs sm:text-sm text-muted-foreground">Departemen Humas & Komunikasi</div>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap justify-center gap-3 w-full md:w-auto">
                    <button
                      type="button"
                      onClick={() => handleShareNews(selectedNews)}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 sm:px-6 py-3 bg-gray-100 hover:bg-gray-200 rounded-2xl font-bold text-sm transition-all cursor-pointer"
                    >
                      {copiedShare ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span className="text-emerald-700">Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-4 h-4" />
                          <span>Bagikan</span>
                        </>
                      )}
                    </button>
                    <button 
                      onClick={() => setSelectedNews(null)}
                      className="flex-1 sm:flex-initial px-6 sm:px-10 py-3 bg-primary text-white font-bold rounded-2xl hover:bg-[#C21219] transition-all shadow-lg hover:shadow-primary/20"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

