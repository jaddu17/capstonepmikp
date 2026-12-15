import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Lock, User, Eye, EyeOff } from "lucide-react";
import { api } from "@/config/api";
import logoPmi from "../../assets/logo_pmi.svg";

export function Login() {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const data = await api.post("/api/login", {
        username: credentials.username,
        password: credentials.password,
      });

      localStorage.setItem("pmi_admin_logged_in", "true");
      localStorage.setItem("admin_token", data.access_token);
      localStorage.setItem("admin_username", data.user?.name || credentials.username);
      navigate("/admin/dashboard");
    } catch (err: any) {
      setError(err.message || "Username atau password salah!");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-[#C21219] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-5">
            <img
              src={logoPmi}
              alt="Logo Palang Merah Indonesia"
              className="h-12 w-auto object-contain"
            />
          </div>
          <h1 className="text-2xl font-bold mb-2">Admin PMI Kulon Progo</h1>
          <p className="text-muted-foreground text-sm">Masuk ke dashboard admin</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">Username</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={credentials.username}
                onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                className="w-full pl-11 pr-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Masukkan username"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                value={credentials.password}
                onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                className="w-full pl-11 pr-11 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                placeholder="Masukkan password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-md focus:outline-none cursor-pointer"
                title={showPassword ? "Sembunyikan password" : "Lihat password"}
                aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-white py-3 rounded-lg font-medium hover:bg-[#C21219] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Memproses..." : "Masuk Dashboard"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link to="/" className="text-sm text-primary hover:underline">
            ← Kembali ke Website
          </Link>
        </div>
      </div>
    </div>
  );
}

