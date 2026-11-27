import { Arrow } from "./Brand";
import { content } from "./content";
import type { Language } from "./content";
import { Button } from "./components/ui/button";
import { brandAssets, cuscoDrawingUrl, quipuDrawingUrl, quipuArtworkUrl, quipuLogoUrl } from "./brand-assets";

const formats = ["svg", "png", "jpg", "avif", "webp"] as const;
const variants = [
  { id: "symbol", es: "Solo el ícono", en: "Just the icon" },
  { id: "lockup", es: "Ícono y nombre", en: "Icon and name" },
  { id: "wordmark", es: "Solo el nombre", en: "Just the name" },
] as const;

export function BrandPage({ language }: { language: Language }) {
  const es = language === "es";
  const images = brandAssets[language];
  return (
    <main id="main" className="brand-page wrap">
      <div className="brand-page-heading">
        <h1>{es ? "Marca" : "Brand"}</h1>
        <p>{content[language].brandDescription}</p>
        <Button asChild><a href="/brand/downloads/quipu-brand-kit.zip" download>{es ? "Descargar todo" : "Download everything"}</a></Button>
      </div>
      <div className="brand-assets">
        <section className="brand-asset brand-primary">
          <h2>{es ? "Logo principal" : "Primary logo"}</h2>
          <div className="brand-specimen"><img src={quipuLogoUrl} alt="Quipu" /></div>
          <a className="text-link arrow-link" href={quipuLogoUrl} download>{es ? "Descargar SVG" : "Download SVG"}<Arrow diagonal /></a>
        </section>
        <section className="brand-asset">
          <h2>{es ? "Color y tipografía" : "Color and typography"}</h2>
          <div className="brand-palette">
            <div className="brand-swatch brand-swatch-paper">{es ? "Papel" : "Paper"} · #FFFFFF</div>
            <div className="brand-swatch brand-swatch-ink">{es ? "Tinta" : "Ink"} · #111111</div>
            <div className="brand-swatch brand-swatch-clay">{es ? "Terracota" : "Terracotta"} · #AA4935</div>
          </div>
          <div className="brand-type-grid">
            <div className="brand-type-sample"><strong>IM Fell English</strong><p>{es ? "Títulos, texto y navegación." : "Headings, body copy, and navigation."}</p></div>
            <div className="brand-type-sample is-blackletter"><strong>UnifrakturMaguntia</strong><p>{es ? "Rótulos breves de la crónica." : "Short labels in the chronicle."}</p></div>
          </div>
          <p className="brand-type-note">{es ? "Usa tinta sobre papel para el texto y los dibujos. Reserva la terracota para el símbolo del logo." : "Use ink on paper for text and drawings. Reserve terracotta for the logo symbol."}</p>
        </section>
        <section className="brand-asset">
          <h2>{es ? "Dibujos de la crónica" : "Drawings from the chronicle"}</h2>
          <div className="brand-drawings">
            <figure><img src={quipuDrawingUrl} alt={es ? "Quipu dibujado en tinta" : "Ink drawing of a quipu"} loading="lazy" /><figcaption>Quipu · <a className="text-link" href={quipuArtworkUrl} download>PNG<Arrow diagonal /></a></figcaption></figure>
            <figure><img src={cuscoDrawingUrl} alt={es ? "Plano dibujado de Cusco" : "Ink map of Cusco"} loading="lazy" /><figcaption>{es ? "Plano de Cusco" : "Map of Cusco"} · <a className="text-link" href={cuscoDrawingUrl} download>WebP<Arrow diagonal /></a><p>{es ? "Datos: Esri, OpenStreetMap." : "Data: Esri, OpenStreetMap."}</p></figcaption></figure>
          </div>
        </section>
        {variants.map(variant => (
          <section className={`brand-asset brand-asset-${variant.id}`} key={variant.id}>
            <h2>{es ? variant.es : variant.en}</h2>
            <div className="brand-color-pair">
              {(["black", "white"] as const).map(color => (
                <div className={`brand-color brand-color-${color}`} key={color}>
                  <div className="brand-specimen">
                    <img src={`/brand/downloads/quipu-${variant.id}-${color}.svg`} alt={`Quipu · ${es ? variant.es : variant.en} · ${color}`} loading="lazy" />
                  </div>
                  <div className="brand-download-heading">{es ? (color === "black" ? "Negro" : "Blanco") : (color === "black" ? "Black" : "White")}</div>
                  <div className="asset-downloads">
                    {formats.map(format => (
                      <a className="arrow-link" href={`/brand/downloads/quipu-${variant.id}-${color}.${format}`} download key={format}>{format.toUpperCase()}<Arrow diagonal /></a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
      <section className="brand-cover">
        <h2>Open Graph</h2>
        <img className="luma-cover-preview" src={`${images.og}.jpg`} alt={es ? "Hackatón del Quipu: ilustración de cuerdas y logos de los organizadores" : "Quipu Hackathon: cord illustration and organizer logos"} width="1200" height="630" loading="lazy" />
        <div className="asset-downloads">
          <span>1200 × 630</span>
          <a className="arrow-link" href={`${images.og}.png`} download>PNG<Arrow diagonal /></a>
          <a className="arrow-link" href={`${images.og}.jpg`} download>JPG<Arrow diagonal /></a>
        </div>
      </section>
      <section className="brand-cover">
        <h2>{es ? "Para Luma" : "For Luma"}</h2>
        <img className="luma-cover-preview" src={`${images.luma}.png`} alt={es ? "Portada de Quipu con la ilustración de cuerdas, los organizadores y KHIPUx" : "Quipu cover with the cord illustration, organizers, and KHIPUx"} width="1600" height="1600" loading="lazy" />
        <div className="asset-downloads">
          <span>1600 × 1600</span>
          <a className="arrow-link" href={`${images.luma}.png`} download>PNG<Arrow diagonal /></a>
          <a className="arrow-link" href={`${images.luma}.jpg`} download>JPG<Arrow diagonal /></a>
        </div>
      </section>
    </main>
  );
}
