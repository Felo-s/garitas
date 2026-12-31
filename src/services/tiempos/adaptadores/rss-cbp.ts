// Adaptador del RSS de CBP (TR-01). Convierte el XML del feed en items de texto.
// Todavía no extrae minutos por carril: la muestra real no trae ninguno abierto.

export interface ItemRss {
  titulo: string;
  detalle: string;
}

const ENTIDADES = new Map<string, string>([
  ["&lt;", "<"],
  ["&gt;", ">"],
  ["&quot;", '"'],
  ["&#39;", "'"],
  ["&apos;", "'"],
  ["&nbsp;", " "],
]);

function decodificarEntidades(texto: string): string {
  return texto
    .replace(/&(lt|gt|quot|#39|apos|nbsp);/g, (entidad) => ENTIDADES.get(entidad) ?? entidad)
    .replace(/&amp;/g, "&");
}

// El feed a veces trae una barra invertida suelta en lugar de "/" en </channel>.
export function limpiarXml(xml: string): string {
  return xml.replace(/<\\\/?channel>/g, "</channel>");
}

// Convierte el HTML de la descripción en texto con un renglón por línea.
export function quitarHtml(texto: string): string {
  const conSaltos = texto.replace(/<br\s*\/?>/gi, "\n");
  const sinEtiquetas = conSaltos.replace(/<[^>]+>/g, " ");
  return decodificarEntidades(sinEtiquetas)
    .split("\n")
    .map((linea) => linea.replace(/[ \t]+/g, " ").trim())
    .filter((linea) => linea.length > 0)
    .join("\n");
}

// Regresa un item por cada <item>. Falla si la estructura del XML no cuadra.
export function extraerItems(xml: string): ItemRss[] {
  const limpio = limpiarXml(xml);
  const aperturas = (limpio.match(/<item>/g) ?? []).length;
  const cierres = (limpio.match(/<\/item>/g) ?? []).length;
  if (!limpio.includes("<channel>") || aperturas !== cierres) {
    throw new Error("Feed RSS de CBP con formato inesperado");
  }

  const items: ItemRss[] = [];
  for (const coincidencia of limpio.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const bloque = coincidencia[1];
    const titulo = bloque.match(/<title>([\s\S]*?)<\/title>/)?.[1];
    if (titulo === undefined) {
      throw new Error("Item del feed de CBP sin título");
    }
    const descripcion = bloque.match(/<description>([\s\S]*?)<\/description>/)?.[1] ?? "";
    items.push({
      titulo: decodificarEntidades(titulo).trim(),
      detalle: quitarHtml(descripcion),
    });
  }
  return items;
}
