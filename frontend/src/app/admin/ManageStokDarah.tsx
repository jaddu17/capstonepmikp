import { useState, useEffect } from "react";
import { DashboardLayout } from "./DashboardLayout";
import { Save, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/config/api";

interface BloodStock {
  id: string;
  type: string;
  wb: number;
  prc: number;
  tc: number;
  status: string;
}

const serializeStock = (list: BloodStock[]) =>
  JSON.stringify(
    list.map((item) => ({
      id: item.id,
      wb: item.wb,
      prc: item.prc,
      tc: item.tc,
      status: item.status,
    }))
  );

export function ManageStokDarah() {
  const [bloodStock, setBloodStock] = useState<BloodStock[]>([]);
  const [savedSnapshot, setSavedSnapshot] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const isDirty = savedSnapshot !== "" && serializeStock(bloodStock) !== savedSnapshot;

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    api.get('/api/stok-darahs')
      .then(d => d.data || d)
      .then(data => {
        // Filter hanya tipe darah A, B, O, AB
        const filtered = data
          .filter((item: any) => ['A', 'B', 'O', 'AB'].includes(item.type))
          .map((item: any) => ({
            ...item,
            id: item.id.toString(),
          }));
        setBloodStock(filtered);
        setSavedSnapshot(serializeStock(filtered));
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching stok darah:", err);
        setLoading(false);
      });
  }, []);

  const updateStock = (index: number, field: 'wb' | 'prc' | 'tc', rawValue: string) => {
    // Hapus karakter non-angka dan leading zero (misal "01" -> "1")
    const digitsOnly = rawValue.replace(/[^0-9]/g, "");
    const cleanStr = digitsOnly.replace(/^0+(?=\d)/, "");
    const parsed = cleanStr === "" ? 0 : parseInt(cleanStr, 10);
    const safeValue = Math.max(0, Math.min(10000, Number.isFinite(parsed) ? parsed : 0));

    const newStock = [...bloodStock];
    newStock[index][field] = safeValue;

    const { type, wb, prc } = newStock[index];
    const total = wb + prc;

    if (type === 'AB') {
      newStock[index].status = total <= 10 ? "STOK KURANG" : "STOK CUKUP";
    } else {
      newStock[index].status = total <= 30 ? "STOK KURANG" : "STOK CUKUP";
    }

    setBloodStock(newStock);
  };

  const handleSave = () => {
    const hasInvalid = bloodStock.some(
      (item) =>
        item.wb < 0 || item.wb > 10000 ||
        item.prc < 0 || item.prc > 10000 ||
        item.tc < 0 || item.tc > 10000
    );
    if (hasInvalid) {
      toast.error("Jumlah stok darah harus berupa angka antara 0 sampai 10.000 kantong.");
      return;
    }

    const updates = bloodStock.map(item => ({
      id: parseInt(item.id),
      wb: item.wb,
      prc: item.prc,
      tc: item.tc,
      status: item.status,
    }));

    setIsSaving(true);
    api.post('/api/stok-darahs/bulk-update', updates)
      .then(d => d.data || d)
      .then(data => {
        const formatted = data.map((item: any) => ({ ...item, id: item.id.toString() }));
        setBloodStock(formatted);
        setSavedSnapshot(serializeStock(formatted));
        toast.success("Stok darah berhasil diperbarui!");
      })
      .catch((err: any) => {
        console.error(err);
        toast.error(err.message || "Gagal menyimpan stok darah.");
      })
      .finally(() => {
        setIsSaving(false);
      });
  };

  const getStatusColor = (status: string) => {
    if (status === "STOK CUKUP") return "bg-green-100 text-green-800 border-green-200";
    return "bg-red-100 text-red-800 border-red-200";
  };

  return (
    <DashboardLayout isDirty={isDirty}>
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2.5 mb-2">
          <h1 className="text-2xl font-bold">Kelola Stok Darah</h1>
          {isDirty && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200 shadow-2xs animate-pulse">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              Belum Disimpan
            </span>
          )}
        </div>
        <p className="text-muted-foreground">
          Update stok darah untuk ditampilkan di website
        </p>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-yellow-800">
          <strong>Catatan Otomatis:</strong> Data stok darah harus diupdate maksimal tanggal 10 setiap bulan.
          Status otomatis berubah berdasarkan jumlah WB + PRC: 
          <strong> Golongan A, B, O </strong>(&le;30 = Menipis/Kurang), 
          <strong> Golongan AB </strong>(&le;10 = Menipis/Kurang).
        </div>
      </div>

      <div className="bg-white rounded-xl border border-border shadow-sm">
        <div className="p-6">
          {loading ? (
            <div className="text-center py-12 text-muted-foreground">Memuat data stok darah...</div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {bloodStock.map((item, index) => (
                <div
                  key={item.id}
                  className="border border-border rounded-xl p-6 hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div className="text-center mb-6">
                    <div className="text-3xl font-bold text-primary mb-2">
                      {item.type}
                    </div>
                    <div
                      className={`inline-flex px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(item.status)}`}
                    >
                      {item.status}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <label className="text-sm font-medium w-12 text-muted-foreground">WB</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={5}
                        value={item.wb === 0 ? "" : item.wb}
                        placeholder="0"
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => updateStock(index, 'wb', e.target.value)}
                        className="w-full px-3 py-2 border border-border rounded-lg text-center font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <label className="text-sm font-medium w-12 text-muted-foreground">PRC</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={5}
                        value={item.prc === 0 ? "" : item.prc}
                        placeholder="0"
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => updateStock(index, 'prc', e.target.value)}
                        className="w-full px-3 py-2 border border-border rounded-lg text-center font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <label className="text-sm font-medium w-12 text-muted-foreground">TC</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={5}
                        value={item.tc === 0 ? "" : item.tc}
                        placeholder="0"
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => updateStock(index, 'tc', e.target.value)}
                        className="w-full px-3 py-2 border border-border rounded-lg text-center font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-border p-6 bg-gray-50 rounded-b-xl">
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Terakhir diupdate: {new Date().toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="bg-primary text-white px-6 py-2 rounded-lg font-medium hover:bg-[#C21219] transition-colors flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Simpan Perubahan
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}