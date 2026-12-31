// Pruebas del adaptador RSS de CBP (TR-01).
// Usa una muestra real del feed (tests/fixtures/calexico-east-rss.xml).
// La extracción de minutos por carril queda pendiente: la muestra tiene todos los carriles cerrados o en N/A.

import { readFileSync } from "fs";
import {
  limpiarXml,
  extraerItems,
  quitarHtml,
  extraerCarriles,
} from "../../../src/services/tiempos/adaptadores/rss-cbp";

// Ruta literal relativa a la raíz del repo: Jest se ejecuta desde ahí.
const muestra = readFileSync("tests/fixtures/calexico-east-rss.xml", "utf-8");

describe("limpiarXml", () => {
  it("corrige la barra invertida suelta antes de </channel>", () => {
    expect(limpiarXml("<rss><channel><item></item><\\channel></rss>")).toBe(
      "<rss><channel><item></item></channel></rss>",
    );
  });

  it("corrige también la variante <\\/channel>", () => {
    expect(limpiarXml("<rss><channel><\\/channel></rss>")).toBe("<rss><channel></channel></rss>");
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

  it("trata los encabezados h4 como líneas separadas", () => {
    expect(quitarHtml("<h4><b>Pedestrian</b></h4>Maximum Lanes: 4")).toBe(
      "Pedestrian\nMaximum Lanes: 4",
    );
  });

  it("colapsa espacios repetidos y quita líneas vacías", () => {
    expect(quitarHtml("uno    dos<br/> <br/>tres")).toBe("uno dos\ntres");
  });

  it("regresa cadena vacía cuando no hay texto", () => {
    expect(quitarHtml("")).toBe("");
  });
});

describe("extraerItems con la muestra real de Calexico East", () => {
  const items = extraerItems(muestra);

  it("regresa un item por garita", () => {
    expect(items).toHaveLength(1);
  });

  it("toma el título tal cual viene del feed", () => {
    expect(items[0].titulo).toBe("Calexico - East");
  });

  it("separa los tipos de vehículo en renglones", () => {
    expect(items[0].detalle).toContain("Passenger Vehicles");
    expect(items[0].detalle).toContain("Sentri Lanes: Lanes Closed");
    expect(items[0].detalle).toContain("Pedestrian");
  });

  it("no deja etiquetas HTML en el detalle", () => {
    expect(items[0].detalle).not.toMatch(/[<>]/);
  });
});

describe("extraerItems con casos límite", () => {
  it("un item sin descripción regresa detalle vacío, no falla", () => {
    const xml = "<rss><channel><item><title>Calexico West</title></item></channel></rss>";
    expect(extraerItems(xml)).toEqual([{ titulo: "Calexico West", detalle: "" }]);
  });

  it("feed sin items regresa lista vacía", () => {
    expect(extraerItems("<rss><channel></channel></rss>")).toEqual([]);
  });

  it("falla de forma visible si un item no se cierra", () => {
    expect(() => extraerItems("<rss><channel><item><title>X</title>")).toThrow(
      "Feed RSS de CBP con formato inesperado",
    );
  });

  it("falla de forma visible si falta el canal", () => {
    expect(() => extraerItems("<rss></rss>")).toThrow("Feed RSS de CBP con formato inesperado");
  });

  it("falla si un item no tiene título", () => {
    expect(() => extraerItems("<rss><channel><item></item></channel></rss>")).toThrow("sin título");
  });
});

describe("extraerCarriles con la muestra con carriles abiertos", () => {
  const detalle = extraerItems(
    readFileSync("tests/fixtures/calexico-east-rss-abierto.xml", "utf-8"),
  )[0].detalle;
  const carriles = extraerCarriles(detalle);

  it("regresa los 7 carriles del feed, sin Hours, Date ni Maximum Lanes", () => {
    expect(carriles).toHaveLength(7);
  });

  it("asigna cada carril a su categoría", () => {
    expect(carriles[0]).toMatchObject({
      categoria: "Commercial Vehicles",
      nombre: "General Lanes",
    });
    expect(carriles[3]).toMatchObject({ categoria: "Passenger Vehicles", nombre: "Sentri Lanes" });
    expect(carriles[6]).toMatchObject({ categoria: "Pedestrian", nombre: "Ready Lanes" });
  });

  it("lee minutos, carriles abiertos y hora de reporte", () => {
    expect(carriles[3].estado).toEqual({
      tipo: "minutos",
      minutos: 10,
      carrilesAbiertos: 2,
      reportadoA: "10:00 am PST",
    });
  });

  it("un carril con 45 minutos no se confunde con 5", () => {
    const general = carriles.find(
      (c) => c.categoria === "Passenger Vehicles" && c.nombre === "General Lanes",
    );
    expect(general?.estado).toMatchObject({ tipo: "minutos", minutos: 45 });
  });

  it("N/A se reconoce como no aplica, no como cero minutos", () => {
    expect(carriles[6].estado).toEqual({ tipo: "no_aplica" });
  });
});

describe("extraerCarriles con carriles cerrados y casos de error", () => {
  it("Lanes Closed es cerrado, no 0 minutos", () => {
    const carriles = extraerCarriles("Passenger Vehicles\nGeneral Lanes: Lanes Closed");
    expect(carriles[0].estado).toEqual({ tipo: "cerrado" });
  });

  it("0 min delay es un dato válido de cero minutos", () => {
    const carriles = extraerCarriles(
      "Pedestrian\nGeneral Lanes: At 10:00 am PST 0 min delay 1 lane(s) open",
    );
    expect(carriles[0].estado).toMatchObject({ tipo: "minutos", minutos: 0 });
  });

  it("un estado desconocido falla de forma visible", () => {
    expect(() => extraerCarriles("Pedestrian\nGeneral Lanes: fuera de servicio")).toThrow(
      "Estado de carril no reconocido",
    );
  });
});
