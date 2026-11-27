import { Marked, Renderer } from "marked";

export interface RulesSection {
  number: number;
  title: string;
  id: string;
}

function escapeHtml(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

/** Compile the supplied source at build time; no Markdown parser ships to visitors. */
export function compileRulesDocument(source: string) {
  const normalized = source.replaceAll("\r\n", "\n");
  const header = /^\*\*([^\n]+)\*\*\s*\n+\*\*([^\n]+)\*\*\s*\n+\*([^*\n]+)\*\s*\n+/.exec(normalized);
  if (!header) throw new Error("The rules document must begin with its title, event and subtitle.");
  const sections: RulesSection[] = [];
  const markdown = normalized.slice(header[0].length)
    // The source has vertical-tab separators inside one table cell.
    .replaceAll("\u000b", "<br>")
    .replace(/^\*\*(\d+)\\?\.\s+(.+?)\*\*\s*$/gm, (_line, number: string, title: string) => {
      sections.push({ number: Number(number), title, id: `seccion-${number}` });
      return `## ${number}. ${title}\n`;
    })
    .replace(/^\*\*((?:Viernes|Sábado|Domingo) [^\n]+)\*\*\s*$/gm, "### $1\n");
  const renderer = new Renderer();
  const defaultHeading = renderer.heading;
  const defaultTable = renderer.table;
  let currentSection: RulesSection | undefined;
  renderer.heading = function (token) {
    if (token.depth !== 2) return defaultHeading.call(this, token);
    const number = Number(/^(\d+)\./.exec(token.text)?.[1]);
    currentSection = sections.find(section => section.number === number);
    if (!currentSection) throw new Error("Missing numbered rules section.");
    return `<h2 id="${currentSection.id}" tabindex="-1">${this.parser.parseInline(token.tokens)}</h2>\n`;
  };
  renderer.table = function (token) {
    const table = defaultTable.call(this, token).replace(/<th(?=[\s>])/g, '<th scope="col"');
    return `<div class="rules-table" role="region" tabindex="0" aria-label="${escapeHtml(currentSection?.title ?? "Información del evento")}">${table}</div>\n`;
  };
  // Supplied Markdown is content, not executable HTML.
  renderer.html = ({ text }) => text === "<br>" ? "<br>" : escapeHtml(text);
  renderer.image = ({ text }) => escapeHtml(text);
  renderer.link = function ({ href, title, tokens }) {
    const label = this.parser.parseInline(tokens);
    if (!/^(?:https?:|mailto:|#)/i.test(href)) return label;
    return `<a href="${escapeHtml(href)}"${title ? ` title="${escapeHtml(title)}"` : ""}>${label}</a>`;
  };
  const marked = new Marked({ renderer, gfm: true });
  return {
    title: header[1],
    eventName: header[2],
    tagline: header[3],
    sections,
    html: marked.parse(markdown, { async: false }),
  };
}
