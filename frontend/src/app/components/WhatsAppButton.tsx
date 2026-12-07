import { WhatsAppIcon } from "./WhatsAppIcon";

interface WhatsAppButtonProps {
  href: string;
  label: string;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Komponen tombol WhatsApp terstandarisasi agar bentuk, warna, ikon, dan tipografi
 * konsisten di seluruh halaman publik PMI Kulon Progo.
 */
export function WhatsAppButton({
  href,
  label,
  size = "md",
  className = "",
}: WhatsAppButtonProps) {
  const sizeClasses =
    size === "sm"
      ? "px-5 py-2.5 text-xs sm:text-sm gap-2"
      : "px-6 py-3.5 text-sm sm:text-base gap-2.5";

  const iconClasses = size === "sm" ? "w-4 h-4" : "w-5 h-5";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center rounded-xl bg-white hover:bg-gray-50 text-primary border border-gray-200/90 font-bold shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] shrink-0 ${sizeClasses} ${className}`}
    >
      <WhatsAppIcon className={`${iconClasses} text-[#25D366] shrink-0`} />
      <span>{label}</span>
    </a>
  );
}
