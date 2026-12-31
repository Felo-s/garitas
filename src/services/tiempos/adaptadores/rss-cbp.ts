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
  const conSaltos = texto.replace(/<br\s*\/?>/gi, "\n").replace(/<\/?h\d[^>]*>/gi, "\n");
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

// Estado de un carril tal como lo reporta CBP. "Cerrado" no es 0 minutos.
export type EstadoCarril =
  | { tipo: "minutos"; minutos: number; carrilesAbiertos: number; reportadoA: string }
  | { tipo: "cerrado" }
  | { tipo: "no_aplica" };

export interface CarrilRss {
  categoria: string;
  nombre: string;
  estado: EstadoCarril;
}

// Claves del detalle que no son carriles.
const CLAVES_NO_CARRIL = new Set(["Hours", "Date", "Maximum Lanes"]);

function leerEstado(valor: string): EstadoCarril {
  const conMinutos = valor.match(
    /At (\d{1,2}:\d{2} [ap]m [A-Z]{2,4}) (\d+) min delay (\d+) lane\(s\) open/,
  );
  if (conMinutos) {
    return {
      tipo: "minutos",
      reportadoA: conMinutos[1],
      minutos: Number(conMinutos[2]),
      carrilesAbiertos: Number(conMinutos[3]),
    };
  }
  if (/^Lanes Closed$/.test(valor)) {
    return { tipo: "cerrado" };
  }
  if (/^N\/A$/.test(valor)) {
    return { tipo: "no_aplica" };
  }
  throw new Error(`Estado de carril no reconocido: "${valor}"`);
}

// Convierte el detalle de texto (salida de quitarHtml) en carriles con su estado.
// Las líneas sin ":" son encabezados de categoría (Passenger Vehicles, etc.).
export function extraerCarriles(detalle: string): CarrilRss[] {
  const carriles: CarrilRss[] = [];
  let categoria = "";
  for (const linea of detalle.split("\n")) {
    const separador = linea.indexOf(":");
    if (separador === -1) {
      categoria = linea;
      continue;
    }
    const clave = linea.slice(0, separador).trim();
    if (CLAVES_NO_CARRIL.has(clave)) {
      continue;
    }
    carriles.push({
      categoria,
      nombre: clave,
      estado: leerEstado(linea.slice(separador + 1).trim()),
    });
  }
  return carriles;
}
