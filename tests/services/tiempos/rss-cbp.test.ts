// Pruebas del adaptador RSS de CBP (TR-01).
// Solo cubren lo que el script de referencia (scripts/garitas_mexicali.py) confirma.
// La extracción de minutos por carril queda pendiente hasta tener una muestra real del feed.
// El XML de estas pruebas es sintético: sigue la forma que usa el script, no es una copia del feed.

import { limpiarXml, extraerItems, quitarHtml } from "../../../src/services/tiempos/adaptadores/rss-cbp";

describe("limpiarXml", () => {
  it("corrige la barra invertida suelta antes de </channel>", () => {
    const entrada = "<rss><channel><item></item><\\channel></rss>";
    expect(limpiarXml(entrada)).toBe("<rss><channel><item></item></channel></rss>");
  });

  it("corrige también la variante <\\/channel>", () => {
    const entrada = "<rss><channel><\\/channel></rss>";
    expect(limpiarXml(entrada)).toBe("<rss><channel></channel></rss>");
  });

  it("deja intacto un XML que ya está bien formado", () => {
    const entrada = "<rss><channel></channel></rss>";
    expect(limpiarXml(entrada)).toBe(entrada);
  });
});

describe("quitarHtml", () => {
  it("convierte <br> en salto de línea", () => {
    expect(quitarHtml("Peatones<br/>SENTRI")).toBe("Peatones\nSENTRI");
  });

  it("quita las etiquetas y decodifica entidades HTML", () => {
    expect(quitarHtml("<b>Vehículos</b> &amp; más")).toBe("Vehículos & más");
  });

  it("colapsa espacios repetidos", () => {
    expect(quitarHtml("uno    dos")).toBe("uno dos");
  });

  it("regresa cadena vacía cuando no hay texto", () => {
    expect(quitarHtml("")).toBe("");
  });
});

describe("extraerItems", () => {
  const feed = `<?xml version="1.0"?>
<rss><channel>
  <item>
    <title>Calexico East</title>
    <description>&lt;b&gt;Peatones&lt;/b&gt;&lt;br/&gt;Vehículos: 10 min</description>
  </item>
  <item>
    <title>Calexico West</title>
  </item>
</channel></rss>`;

  it("regresa un elemento por cada <item>", () => {
    expect(extraerItems(feed)).toHaveLength(2);
  });

  it("toma el título tal cual viene del feed", () => {
    expect(extraerItems(feed)[0].titulo).toBe("Calexico East");
  });

  it("convierte la descripción HTML a texto plano", () => {
    expect(extraerItems(feed)[0].detalle).toBe("Peatones\nVehículos: 10 min");
  });

  it("un item sin descripción regresa detalle vacío, no falla", () => {
    expect(extraerItems(feed)[1].detalle).toBe("");
  });

  it("falla de forma visible si el XML no se puede leer", () => {
    expect(() => extraerItems("<rss><channel><item>")).toThrow();
  });
});
