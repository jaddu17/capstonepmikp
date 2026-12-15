import { useState, useEffect, useCallback } from "react";
import { DashboardLayout } from "./DashboardLayout";
import {
  Trash2,
  Calendar,
  Upload,
  X,
  Loader2,
  AlertCircle,
  Download,
  CheckCircle2,
  Clock,
  Wallet,
  Save,
  RotateCcw,
  ChevronDown,
  Check,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import { api, getApiUrl } from "@/config/api";
import { Pagination } from "../components/ui/pagination";
import { Popover, PopoverContent, PopoverTrigger } from "../components/ui/popover";

interface Donation {
  id: string;
  nama: string;
  wa: string;
  nominal: number;
  keterangan: string;
  proof: string | null;
  date: string;
  status: string;
}

interface DonationSummary {
  total_verified: number;
  count_verified: number;
  total_pending: number;
  count_pending: number;
  total_all: number;
  count_all: number;
}

const MONTHS = [
  { value: "1", label: "Januari", short: "Jan" },
  { value: "2", label: "Februari", short: "Feb" },
  { value: "3", label: "Maret", short: "Mar" },
  { value: "4", label: "April", short: "Apr" },
  { value: "5", label: "Mei", short: "Mei" },
  { value: "6", label: "Juni", short: "Jun" },
  { value: "7", label: "Juli", short: "Jul" },
  { value: "8", label: "Agustus", short: "Agu" },
  { value: "9", label: "September", short: "Sep" },
  { value: "10", label: "Oktober", short: "Okt" },
  { value: "11", label: "November", short: "Nov" },
  { value: "12", label: "Desember", short: "Des" },
];

const formatRupiah = (amount: number) =>
  `Rp ${(Number(amount) || 0).toLocaleString("id-ID")}`;

const formatDigits = (digits: string) => {
  if (!digits) return "";
  const num = parseInt(digits, 10);
  return isNaN(num) ? "" : num.toLocaleString("id-ID");
};

export function ManageDonasi() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [summary, setSummary] = useState<DonationSummary>({
    total_verified: 0,
    count_verified: 0,
    total_pending: 0,
    count_pending: 0,
    total_all: 0,
    count_all: 0,
  });
  const [availableYears, setAvailableYears] = useState<string[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>("");
  const [selectedYear, setSelectedYear] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [monthOpen, setMonthOpen] = useState(false);
  const [yearOpen, setYearOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isExporting, setIsExporting] = useState(false);

  // Modal lihat bukti & koreksi nominal
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);
  const [editNominal, setEditNominal] = useState<string>("");
  const [isSavingModal, setIsSavingModal] = useState(false);
  const [proofBlobUrl, setProofBlobUrl] = useState<string | null>(null);
  const [loadingProof, setLoadingProof] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const buildFilterParams = useCallback(
    (page?: number) => {
      const params = new URLSearchParams();
      if (page) params.set("page", String(page));
      if (selectedMonth) params.set("month", selectedMonth);
      if (selectedYear) params.set("year", selectedYear);
      if (selectedStatus) params.set("status", selectedStatus);
      return params.toString();
    },
    [selectedMonth, selectedYear, selectedStatus]
  );

  const fetchDonations = useCallback(
    (page = 1) => {
      setLoading(true);
      setFetchError("");
      const qs = buildFilterParams(page);
      api
        .get(`/api/donasis?${qs}`)
        .then((res) => {
          const items = res.data || (Array.isArray(res) ? res : []);
          setTotalPages(res.last_page || 1);
          setTotalItems(res.total || items.length);
          setCurrentPage(res.current_page || page);
          setDonations(
            items.map((item: any) => ({
              ...item,
              id: item.id.toString(),
              nominal: Number(item.nominal) || 0,
            }))
          );
          if (res.summary) {
            setSummary(res.summary);
          }
          if (Array.isArray(res.available_years)) {
            setAvailableYears(res.available_years);
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error("Error fetching donasi:", err);
          setFetchError("Gagal memuat data donasi masuk. Silakan periksa koneksi.");
          setLoading(false);
        });
    },
    [buildFilterParams]
  );

  useEffect(() => {
    fetchDonations(1);
  }, [fetchDonations]);

  const handleViewProof = async (don: Donation) => {
    setSelectedDonation(don);
    setEditNominal(String(don.nominal || 0));
    setProofBlobUrl(null);

    if (!don.proof) {
      setLoadingProof(false);
      return;
    }

    setLoadingProof(true);

    try {
      const token = localStorage.getItem("admin_token");
      const response = await fetch(getApiUrl(`/api/donasis/${don.id}/proof`), {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "image/*",
        },
      });

      if (!response.ok) {
        throw new Error("Gagal mengambil bukti transfer dari server.");
      }

      const blob = await response.blob();
      setProofBlobUrl(URL.createObjectURL(blob));
    } catch (e: any) {
      console.error(e);
      toast.error(e.message || "Gagal memuat bukti transfer.");
    } finally {
      setLoadingProof(false);
    }
  };

  const handleCloseProof = () => {
    if (proofBlobUrl) {
      URL.revokeObjectURL(proofBlobUrl);
    }
    setProofBlobUrl(null);
    setSelectedDonation(null);
    setEditNominal("");
  };

  const handleSaveModalVerification = async (targetStatus?: string) => {
    if (!selectedDonation) return;
    const nominalValue = parseInt(editNominal, 10);
    if (isNaN(nominalValue) || nominalValue < 0 || nominalValue > 1000000000) {
      toast.error("Nominal harus berupa angka valid (maks. Rp 1.000.000.000).");
      return;
    }

    setIsSavingModal(true);
    try {
      const payload: { nominal: number; status?: string } = { nominal: nominalValue };
      if (targetStatus) {
        payload.status = targetStatus;
      }
      await api.put(`/api/donasis/${selectedDonation.id}`, payload);
      toast.success(
        targetStatus === "Selesai"
          ? "Nominal disimpan & donasi diverifikasi Selesai!"
          : "Nominal donasi berhasil diperbarui!"
      );
      handleCloseProof();
      fetchDonations(currentPage);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Gagal memperbarui data donasi.");
    } finally {
      setIsSavingModal(false);
    }
  };

  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      const token = localStorage.getItem("admin_token");
      const qs = buildFilterParams();
      const url = getApiUrl(`/api/donasis/export${qs ? `?${qs}` : ""}`);
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        },
      });

      if (!response.ok) {
        throw new Error("Gagal mengunduh rekap donasi.");
      }

      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const suffix = selectedYear
        ? selectedMonth
          ? `${selectedYear}-${selectedMonth.padStart(2, "0")}`
          : selectedYear
        : selectedMonth
        ? `bulan-${selectedMonth.padStart(2, "0")}`
        : "semua";
      link.href = downloadUrl;
      link.download = `rekap-donasi-pmi-${suffix}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);
      toast.success("Rekap donasi Excel (.xlsx) berhasil diunduh!");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Gagal mengunduh rekap donasi.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleDelete = (id: string) => {
    setItemToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      api
        .delete(`/api/donasis/${itemToDelete}`)
        .then(() => {
          toast.success("Data berhasil dihapus!");
          fetchDonations(currentPage);
        })
        .catch((err: any) => {
          console.error(err);
          toast.error(err.message || "Gagal menghapus donasi");
        })
        .finally(() => {
          setDeleteModalOpen(false);
          setItemToDelete(null);
        });
    }
  };

  const cancelDelete = () => {
    setDeleteModalOpen(false);
    setItemToDelete(null);
  };

  const toggleStatus = (id: string) => {
    const don = donations.find((d) => d.id === id);
    if (!don) return;
    const newStatus = don.status === "Selesai" ? "Sudah Bayar" : "Selesai";

    api
      .put(`/api/donasis/${id}`, { status: newStatus })
      .then(() => {
        toast.success("Status donasi diperbarui!");
        fetchDonations(currentPage);
      })
      .catch((err: any) => {
        console.error(err);
        toast.error(err.message || "Gagal memperbarui status");
      });
  };

  const hasFilters = Boolean(selectedMonth || selectedYear || selectedStatus);
  const periodLabel = selectedYear
    ? selectedMonth
      ? `${MONTHS.find((m) => m.value === selectedMonth)?.label || ""} ${selectedYear}`
      : `Tahun ${selectedYear}`
    : selectedMonth
    ? `Bulan ${MONTHS.find((m) => m.value === selectedMonth)?.label || ""}`
    : "Semua Periode";

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1">Laporan &amp; Rekap Donasi</h1>
          <p className="text-muted-foreground text-sm">
            Verifikasi bukti transfer, koreksi nominal, dan unduh rekap donasi masuk otomatis.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportExcel}
          disabled={isExporting}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary hover:bg-[#C21219] text-white rounded-xl text-sm font-bold shadow-sm shadow-primary/20 transition-all disabled:opacity-50 cursor-pointer shrink-0"
        >
          {isExporting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Menyiapkan Excel...</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>Unduh Rekap Excel (.xlsx)</span>
            </>
          )}
        </button>
      </div>

      {/* 3 Kartu Rekap Otomatis */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-2xl border border-emerald-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Terverifikasi (Selesai)
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900">
            {formatRupiah(summary.total_verified)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {summary.count_verified} transaksi terverifikasi • {periodLabel}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-amber-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Menunggu Verifikasi
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900">
            {formatRupiah(summary.total_pending)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {summary.count_pending} transaksi perlu dicek buktinya
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-red-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Total Donasi ({periodLabel})
            </span>
            <div className="w-9 h-9 rounded-xl bg-red-50 text-primary flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-gray-900">
            {formatRupiah(summary.total_all)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Total {summary.count_all} donasi masuk tercatat
          </p>
        </div>
      </div>

      {/* Filter Periode & Status (Custom Modern Popover) */}
      <div className="bg-white rounded-xl border border-border p-3 mb-5 flex flex-wrap items-center gap-2.5 shadow-2xs">
        {/* Dropdown Bulan (Grid 3 Kolom Rapi) */}
        <Popover open={monthOpen} onOpenChange={setMonthOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label="Filter bulan"
              className={`min-w-[165px] flex items-center justify-between gap-2 px-3.5 py-2 bg-gray-50 hover:bg-white border rounded-xl text-xs sm:text-sm font-semibold text-gray-700 transition-all cursor-pointer ${
                monthOpen
                  ? "bg-white border-primary ring-2 ring-primary/20"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                <span>
                  {selectedMonth
                    ? MONTHS.find((m) => m.value === selectedMonth)?.label
                    : "Semua Bulan"}
                </span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${
                  monthOpen ? "rotate-180 text-primary" : ""
                }`}
              />
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            sideOffset={6}
            className="w-64 p-2.5 bg-white border border-gray-200 rounded-2xl shadow-xl z-50"
          >
            <button
              type="button"
              onClick={() => {
                setSelectedMonth("");
                setMonthOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold mb-2 transition-colors cursor-pointer ${
                selectedMonth === ""
                  ? "bg-red-50 text-primary"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <span>Semua Bulan</span>
              {selectedMonth === "" && <Check className="w-4 h-4 text-primary" />}
            </button>
            <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-gray-100">
              {MONTHS.map((m) => {
                const isActive = selectedMonth === m.value;
                return (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => {
                      setSelectedMonth(m.value);
                      setMonthOpen(false);
                    }}
                    className={`py-2 px-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? "bg-primary text-white shadow-xs"
                        : "text-gray-700 hover:bg-red-50 hover:text-primary"
                    }`}
                  >
                    {m.short}
                  </button>
                );
              })}
            </div>
          </PopoverContent>
        </Popover>

        {/* Dropdown Tahun */}
        <Popover open={yearOpen} onOpenChange={setYearOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label="Filter tahun"
              className={`min-w-[145px] flex items-center justify-between gap-2 px-3.5 py-2 bg-gray-50 hover:bg-white border rounded-xl text-xs sm:text-sm font-semibold text-gray-700 transition-all cursor-pointer ${
                yearOpen
                  ? "bg-white border-primary ring-2 ring-primary/20"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <span className="truncate">
                {selectedYear ? `Tahun ${selectedYear}` : "Semua Tahun"}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${
                  yearOpen ? "rotate-180 text-primary" : ""
                }`}
              />
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            sideOffset={6}
            className="w-[var(--radix-popover-trigger-width)] min-w-[155px] p-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-50"
          >
            <div className="max-h-52 overflow-y-auto space-y-0.5 pr-0.5">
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

        {/* Dropdown Status */}
        <Popover open={statusOpen} onOpenChange={setStatusOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label="Filter status"
              className={`min-w-[185px] flex items-center justify-between gap-2 px-3.5 py-2 bg-gray-50 hover:bg-white border rounded-xl text-xs sm:text-sm font-semibold text-gray-700 transition-all cursor-pointer ${
                statusOpen
                  ? "bg-white border-primary ring-2 ring-primary/20"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <Filter className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span>
                  {selectedStatus === "Selesai"
                    ? "Terverifikasi"
                    : selectedStatus === "Sudah Bayar"
                    ? "Menunggu Verifikasi"
                    : "Semua Status"}
                </span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${
                  statusOpen ? "rotate-180 text-primary" : ""
                }`}
              />
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            sideOffset={6}
            className="w-[var(--radix-popover-trigger-width)] min-w-[200px] p-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-50"
          >
            <div className="space-y-0.5">
              {[
                { value: "", label: "Semua Status" },
                { value: "Sudah Bayar", label: "Menunggu Verifikasi" },
                { value: "Selesai", label: "Terverifikasi (Selesai)" },
              ].map((opt) => {
                const isActive = selectedStatus === opt.value;
                return (
                  <button
                    key={opt.value || "all"}
                    type="button"
                    onClick={() => {
                      setSelectedStatus(opt.value);
                      setStatusOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm text-left transition-colors cursor-pointer ${
                      isActive
                        ? "bg-red-50 text-primary font-bold"
                        : "text-gray-700 hover:bg-gray-100 font-medium"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {isActive && <Check className="w-4 h-4 text-primary shrink-0" />}
                  </button>
                );
              })}
            </div>
          </PopoverContent>
        </Popover>

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSelectedMonth("");
              setSelectedYear("");
              setSelectedStatus("");
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-primary bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filter
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-border">
                <th className="px-5 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Tanggal</th>
                <th className="px-5 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Donatur</th>
                <th className="px-5 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Nominal</th>
                <th className="px-5 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Kontak</th>
                <th className="px-5 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Keterangan</th>
                <th className="px-5 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Bukti Transfer</th>
                <th className="px-5 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-5 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center text-muted-foreground">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                      <span className="text-sm">Memuat data donasi...</span>
                    </div>
                  </td>
                </tr>
              ) : fetchError ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-red-600">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <AlertCircle className="w-6 h-6" />
                      <span className="text-sm font-medium">{fetchError}</span>
                      <button
                        onClick={() => fetchDonations(currentPage)}
                        className="mt-2 text-xs bg-red-100 text-red-800 px-3 py-1.5 rounded-lg hover:bg-red-200 transition-colors font-semibold"
                      >
                        Coba Lagi
                      </button>
                    </div>
                  </td>
                </tr>
              ) : donations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-muted-foreground text-sm">
                    {hasFilters
                      ? "Tidak ada donasi yang sesuai dengan filter periode/status ini."
                      : "Belum ada data donasi masuk."}
                  </td>
                </tr>
              ) : (
                donations.map((don) => (
                  <tr key={don.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Calendar className="w-3 h-3 shrink-0" /> {don.date}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-bold text-gray-900">{don.nama || "Hamba Allah"}</div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div
                        className={`font-extrabold text-sm ${
                          don.status === "Selesai" ? "text-emerald-700" : "text-gray-900"
                        }`}
                      >
                        {formatRupiah(don.nominal)}
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="text-sm text-blue-600 font-medium">{don.wa || "-"}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-xs text-gray-600 max-w-[200px] leading-relaxed">
                        {don.keterangan || <span className="text-gray-400 italic">Tanpa pesan</span>}
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleViewProof(don)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold hover:bg-blue-100 transition-colors cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        {don.proof ? "Cek Bukti & Nominal" : "Cek Nominal"}
                      </button>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      {don.status === "Selesai" ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Terverifikasi
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock className="w-3.5 h-3.5" />
                          Menunggu
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        {don.status === "Selesai" ? (
                          <button
                            type="button"
                            onClick={() => toggleStatus(don.id)}
                            title="Kembalikan ke status Menunggu Verifikasi"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200 transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Batal
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => toggleStatus(don.id)}
                            title="Tandai donasi ini sudah diverifikasi Selesai"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-primary hover:bg-[#C21219] text-white shadow-2xs transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Verifikasi
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(don.id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition-colors cursor-pointer"
                          title="Hapus donasi"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Pagination Controls */}
          <Pagination
            currentPage={currentPage}
            lastPage={totalPages}
            total={totalItems}
            onPageChange={fetchDonations}
          />
        </div>
      </div>

      {/* Modal Verifikasi Bukti Transfer & Koreksi Nominal */}
      {selectedDonation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-4 border-b border-border flex justify-between items-center">
              <div>
                <h3 className="font-bold text-gray-900">
                  Verifikasi Bukti Transfer — {selectedDonation.nama || "Hamba Allah"}
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  {selectedDonation.date} • Cocokkan foto bukti dengan nominal lalu verifikasi
                </p>
              </div>
              <button
                onClick={handleCloseProof}
                className="p-1.5 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* Foto Bukti */}
              <div className="p-3 bg-gray-100 rounded-xl flex justify-center min-h-[200px] items-center">
                {!selectedDonation.proof ? (
                  <span className="text-sm text-gray-500 italic">
                    Donatur belum mengunggah foto bukti transfer.
                  </span>
                ) : loadingProof ? (
                  <div className="flex flex-col items-center gap-2 py-8 text-gray-500">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    <span className="text-xs">Memuat bukti transfer...</span>
                  </div>
                ) : proofBlobUrl ? (
                  <img
                    src={proofBlobUrl}
                    alt="Bukti Transfer"
                    className="max-h-[48vh] rounded-lg shadow-md object-contain"
                  />
                ) : (
                  <span className="text-sm text-gray-500 italic">
                    Bukti transfer tidak dapat dimuat.
                  </span>
                )}
              </div>

              {/* Koreksi Nominal */}
              <div className="bg-gray-50 border border-border rounded-xl p-4">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                  Nominal Tercatat (bisa dikoreksi sesuai foto bukti)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-500">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={13}
                    value={formatDigits(editNominal)}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                      setEditNominal(digits);
                    }}
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-border rounded-xl text-base font-extrabold text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-border flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleCloseProof}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-sm rounded-xl transition-colors cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                disabled={isSavingModal}
                onClick={() => handleSaveModalVerification()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 hover:bg-black text-white font-bold text-sm rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Simpan Nominal
              </button>
              {selectedDonation.status !== "Selesai" && (
                <button
                  type="button"
                  disabled={isSavingModal}
                  onClick={() => handleSaveModalVerification("Selesai")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Simpan &amp; Verifikasi Selesai
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-sm p-6 transform transition-all">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Konfirmasi Hapus</h3>
            <p className="text-sm text-gray-500 mb-6">
              Apakah Anda yakin ingin menghapus data donasi ini? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={cancelDelete}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
