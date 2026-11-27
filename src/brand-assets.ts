// A new URL prevents image caches from reusing the retired dark-theme artwork.
// Keep the legacy files as aliases for existing direct download links.
export const brandAssets = {
  es: { og: "/brand/quipu-og-chronicle", luma: "/brand/quipu-luma-chronicle" },
  en: { og: "/brand/quipu-og-chronicle-en", luma: "/brand/quipu-luma-chronicle-en" },
} as const;

export const quipuArtworkUrl = "/brand/quipu-illustration.png";
export const quipuDrawingUrl = "/quipu.svg";
export const cuscoDrawingUrl = "/cusco-plate.webp";
export const quipuLogoUrl = "/brand/quipu-logo.svg";
