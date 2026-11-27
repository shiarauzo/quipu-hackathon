import { forwardRef, type ButtonHTMLAttributes } from "react";
import { quipuLogoUrl } from "./brand-assets";

export const Brand = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(
  function Brand({ className, ...props }, ref) {
    return (
      <button type="button" className={className ? `brand ${className}` : "brand"} ref={ref} {...props}>
        <img src={quipuLogoUrl} alt="" />
      </button>
    );
  },
);

export function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {diagonal
        ? <path d="M6 18 18 6M6 6h12v12" stroke="currentColor" strokeWidth="1.5" />
        : <path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" />}
    </svg>
  );
}
