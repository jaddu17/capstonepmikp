import { useState, useEffect, useCallback } from "react";
import { DashboardLayout } from "./DashboardLayout";
import {
  Users,
  Droplet,
  Calendar,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  Loader2,
  Eye,
  BarChart3,
  Globe,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { api } from "@/config/api";

interface DailyTrendItem {
  date: string;
  label: string;
  day: string;
  visitors: number;
  page_views: number;
}

interface TopPageItem {
  path: string;
  label: string;
  views: number;
  visitors: number;
}

interface DashboardStatsData {
  stats: {
    total_stok: number;
    jadwal_donor: number;
    total_donasi: number;
    total_layanan: number;
    visitors_today?: number;
    visitors_total?: number;
    page_views_total?: number;
  };
  visitor_analytics?: {
    today_visitors: number;
    month_visitors: number;
    total_visitors: number;
    total_page_views: number;
    daily_trend: DailyTrendItem[];
    top_pages: TopPageItem[];
  };
  alerts: Array<{
    type: "warning" | "info";
    message: string;
  }>;
  recent_activities: Array<{
    action: string;
    time: string;
    user: string;
  }>;
}

export function DashboardOverview() {
  const [data, setData] = useState<DashboardStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardStats = useCallback((isInitial = false) => {
    if (isInitial) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }

    api
      .get<DashboardStatsData>(
        isInitial ? "/api/dashboard/stats" : "/api/dashboard/stats?refresh=1"
      )
      .then((res: any) => {
        setData(res);
      })
      .catch((err: any) => {
        console.error("Gagal memuat statistik dashboard:", err);
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  }, []);

  useEffect(() => {
    fetchDashboardStats(true);
  }, [fetchDashboardStats]);

  const stats = [
    {
      icon: Droplet,
      label: "Total Stok Darah",
      value: data?.stats?.total_stok ?? 0,
      unit: "kantong",
      color: "bg-red-500",
    },
    {
      icon: Calendar,
      label: "Jadwal Donor Aktif",
      value: data?.stats?.jadwal_donor ?? 0,
      unit: "kegiatan",
      color: "bg-blue-500",
    },
    {
      icon: Users,
      label: "Total Donasi Masuk",
      value: data?.stats?.total_donasi ?? 0,
      unit: "donatur",
      color: "bg-green-500",
    },
    {
      icon: TrendingUp,
      label: "Total Layanan",
      value: data?.stats?.total_layanan ?? 0,
      unit: "layanan",
      color: "bg-orange-500",
    },
  ];

  const analytics = data?.visitor_analytics;
  const maxPageViews = Math.max(
    1,
    ...(analytics?.top_pages?.map((p) => p.views) || [1])
  );

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
          <p className="text-muted-foreground text-sm">
            Selamat datang di dashboard admin PMI Kulon Progo
          </p>
        </div>
        <button
          onClick={() => fetchDashboardStats(false)}
          disabled={loading || refreshing}
          className="inline-flex items-center gap-2 self-start sm:self-auto bg-white border border-border px-3.5 py-2 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors shadow-xs"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${
              refreshing ? "animate-spin text-primary" : ""
            }`}
          />
          <span>Segarkan Data</span>
        </button>
      </div>

      {loading ? (
        <div className="py-24 text-center flex flex-col items-center justify-center gap-3 text-muted-foreground">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="text-sm font-medium">
            Memuat ringkasan data real-time...
          </span>
        </div>
      ) : (
        <>
          {/* 4 Kartu Statistik Operasional */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-6 border border-border shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div
                    className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center shadow-xs`}
                  >
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground bg-gray-100 px-2.5 py-1 rounded-full">
                    {stat.unit}
                  </span>
                </div>
                <div className="text-3xl font-extrabold mb-1 text-gray-900 tracking-tight">
                  {stat.value}
                </div>
                <div className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          {/* Analitik Pengunjung Website Otomatis */}
          <div className="bg-white rounded-xl p-6 border border-border shadow-sm mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-semibold text-lg text-gray-900 leading-tight">
                    Statistik Pengunjung Website
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Terdeteksi otomatis dari kunjungan portal publik (pengunjung unik harian)
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                Pelacakan Aktif
              </span>
            </div>

            {/* 4 Ringkasan Metrik Pengunjung */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="p-4 rounded-xl bg-red-50/60 border border-red-100">
                <div className="flex items-center gap-2 text-xs font-semibold text-red-700 mb-1">
                  <Eye className="w-3.5 h-3.5" />
                  <span>Hari Ini</span>
                </div>
                <div className="text-2xl font-extrabold text-gray-900">
                  {(analytics?.today_visitors ?? 0).toLocaleString("id-ID")}
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  pengunjung unik
                </div>
              </div>

              <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100">
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 mb-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Bulan Ini</span>
                </div>
                <div className="text-2xl font-extrabold text-gray-900">
                  {(analytics?.month_visitors ?? 0).toLocaleString("id-ID")}
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  kunjungan unik harian
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-100">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 mb-1">
                  <Users className="w-3.5 h-3.5" />
                  <span>Total Pengunjung</span>
                </div>
                <div className="text-2xl font-extrabold text-gray-900">
                  {(analytics?.total_visitors ?? 0).toLocaleString("id-ID")}
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  akumulasi keseluruhan
                </div>
              </div>

              <div className="p-4 rounded-xl bg-purple-50/60 border border-purple-100">
                <div className="flex items-center gap-2 text-xs font-semibold text-purple-700 mb-1">
                  <Globe className="w-3.5 h-3.5" />
                  <span>Tayangan Halaman</span>
                </div>
                <div className="text-2xl font-extrabold text-gray-900">
                  {(analytics?.total_page_views ?? 0).toLocaleString("id-ID")}
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  total halaman dibuka
                </div>
              </div>
            </div>

            {/* Grafik 7 Hari Terakhir & Halaman Terpopuler */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-gray-50/70 rounded-xl p-4 border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-gray-800">
                    Tren Kunjungan 7 Hari Terakhir
                  </h3>
                  <span className="text-[11px] text-muted-foreground">
                    Pengunjung Unik vs Tayangan
                  </span>
                </div>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={analytics?.daily_trend || []}
                      margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="colorVisitors"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#C41E3A"
                            stopOpacity={0.35}
                          />
                          <stop
                            offset="95%"
                            stopColor="#C41E3A"
                            stopOpacity={0.02}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#e5e7eb"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="label"
                        tick={{ fontSize: 11, fill: "#6b7280" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: "#6b7280" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: "10px",
                          border: "1px solid #e5e7eb",
                          fontSize: "12px",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                        }}
                        formatter={(value: number, name: string) => [
                          value.toLocaleString("id-ID"),
                          name === "visitors"
                            ? "Pengunjung Unik"
                            : "Tayangan Halaman",
                        ]}
                      />
                      <Area
                        type="monotone"
                        dataKey="visitors"
                        stroke="#C41E3A"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#colorVisitors)"
                      />
                      <Area
                        type="monotone"
                        dataKey="page_views"
                        stroke="#3b82f6"
                        strokeWidth={1.75}
                        strokeDasharray="4 4"
                        fillOpacity={0}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-gray-50/70 rounded-xl p-4 border border-gray-100 flex flex-col">
                <h3 className="text-sm font-semibold text-gray-800 mb-3">
                  Halaman Paling Sering Dikunjungi
                </h3>
                {!analytics?.top_pages || analytics.top_pages.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground italic py-8">
                    Belum ada data kunjungan halaman publik
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {analytics.top_pages.map((page) => {
                      const pct = Math.round((page.views / maxPageViews) * 100);
                      return (
                        <div key={page.path}>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-semibold text-gray-800 truncate pr-2">
                              {page.label}
                            </span>
                            <span className="text-muted-foreground shrink-0">
                              <strong className="text-gray-900">
                                {page.views.toLocaleString("id-ID")}
                              </strong>{" "}
                              tayangan
                            </span>
                          </div>
                          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all duration-500"
                              style={{ width: `${Math.max(8, pct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Aktivitas Terbaru & Notifikasi */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Aktivitas Terbaru */}
            <div className="bg-white rounded-xl p-6 border border-border shadow-sm">
              <h2 className="font-semibold text-lg mb-4 text-gray-900">
                Aktivitas Terbaru
              </h2>
              <div className="space-y-4">
                {!data?.recent_activities ||
                data.recent_activities.length === 0 ? (
                  <div className="py-8 text-center text-xs text-muted-foreground italic">
                    Belum ada aktivitas tercatat di sistem
                  </div>
                ) : (
                  data.recent_activities.map((activity, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 pb-4 border-b border-border last:border-0 last:pb-0"
                    >
                      <div className="w-2.5 h-2.5 bg-primary rounded-full mt-1.5 flex-shrink-0"></div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-gray-900 truncate">
                          {activity.action}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {activity.time} • {activity.user}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Notifikasi & Peringatan */}
            <div className="bg-white rounded-xl p-6 border border-border shadow-sm">
              <h2 className="font-semibold text-lg mb-4 text-gray-900">
                Notifikasi & Peringatan
              </h2>
              <div className="space-y-3">
                {!data?.alerts || data.alerts.length === 0 ? (
                  <div className="py-8 text-center text-xs text-muted-foreground italic">
                    Tidak ada peringatan aktif saat ini
                  </div>
                ) : (
                  data.alerts.map((alert, index) => (
                    <div
                      key={index}
                      className={`flex items-start gap-3 p-4 rounded-xl border ${
                        alert.type === "warning"
                          ? "bg-amber-50/70 border-amber-200 text-amber-900"
                          : "bg-blue-50/70 border-blue-200 text-blue-900"
                      }`}
                    >
                      <AlertCircle
                        className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                          alert.type === "warning"
                            ? "text-amber-600"
                            : "text-blue-600"
                        }`}
                      />
                      <p className="text-sm font-medium leading-relaxed">
                        {alert.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
