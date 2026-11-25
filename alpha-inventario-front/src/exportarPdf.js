/**
 * Genera y descarga un PDF con una tabla, sin dependencias externas.
 * El archivo se construye byte a byte (PDF 1.4) usando las fuentes Helvetica que
 * incluye todo visor; soporta acentos (WinAnsi), varias páginas y descarga directa.
 * Diseño: banda oscura de encabezado, filas cebra, más aire entre celdas y pie con
 * paginación.
 */

const ANCHO_PAGINA = 595.28; // A4 en puntos
const ALTO_PAGINA = 841.89;
const MARGEN = 40;
const ALTO_FILA = 18;
const ALTO_ENCABEZADO = 15;
const RELLENO_ENCABEZADO = "0.13 0.12 0.11";
const RELLENO_CEBRA = "0.976 0.965 0.937";
const LINEA_FILA = "0.88 0.87 0.83";
const COLOR_ACENTO = "0.72 0.55 0.20";
const COLOR_APAGADO = "0.45 0.45 0.45";

/* ----------------------------- codificación ----------------------------- */

/** Caracteres fuera de Latin-1 que existen en WinAnsi (CP-1252). */
const MAPA_WIN_ANSI = {
  0x20ac: 0x80, // €
  0x201a: 0x82,
  0x201e: 0x84,
  0x2026: 0x85, // …
  0x2018: 0x91, // ‘
  0x2019: 0x92, // ’
  0x201c: 0x93, // “
  0x201d: 0x94, // ”
  0x2022: 0x95, // •
  0x2013: 0x96, // –
  0x2014: 0x97, // —
  0x2122: 0x99,
};

/** Texto → bytes CP-1252 para ir dentro del flujo de contenido del PDF. */
function bytesWinAnsi(texto) {
  const salida = [];
  for (const ch of texto) {
    const code = ch.codePointAt(0);
    let byte;
    if (code < 0x20) byte = [0x09, 0x0a, 0x0d].includes(code) ? code : 0x3f;
    else if (code < 0x80) byte = code;
    else if (code < 0xa0) byte = MAPA_WIN_ANSI[code] ?? 0x3f;
    else if (code < 0x100) byte = code;
    else byte = 0x3f;
    salida.push(byte & 0xff);
  }
  return salida;
}

const BARRA_INV = String.fromCharCode(92);

/** Escapa ( ) y la barra invertida para que el texto pueda ir en un literal (…) del PDF. */
function escapar(texto) {
  let salida = "";
  for (const ch of texto) {
    if (ch === "(" || ch === ")" || ch === BARRA_INV) salida += BARRA_INV + ch;
    else salida += ch;
  }
  return salida;
}

function ascii(texto) {
  return [...texto].map((c) => c.charCodeAt(0) & 0xff);
}

/* ------------------------------ métrica de texto ------------------------------ */

/** Ancho por mil de cada glifo en Helvetica (los acentados ~= a su base). */
const ANCHOS = {
  " ": 278, "!": 278, '"': 355, "#": 556, $: 556, "%": 889, "&": 667, "'": 191,
  "(": 333, ")": 333, "*": 389, "+": 584, ",": 278, "-": 333, ".": 278, "/": 278,
  "0": 556, "1": 556, "2": 556, "3": 556, "4": 556, "5": 556, "6": 556, "7": 556,
  "8": 556, "9": 556, ":": 278, ";": 278, "<": 584, "=": 584, ">": 584, "?": 556,
  "@": 1015, A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722,
  I: 278, J: 500, K: 667, L: 556, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722,
  S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611,
  "[": 278, "]": 278, "^": 469, _: 556, "`": 333,
  a: 556, b: 556, c: 500, d: 556, e: 556, f: 278, g: 556, h: 556, i: 222,
  j: 222, k: 500, l: 222, m: 833, n: 556, o: 556, p: 556, q: 556, r: 333,
  s: 500, t: 278, u: 556, v: 500, w: 722, x: 500, y: 500, z: 500,
  "{": 334, "|": 260, "}": 334, "~": 584, "…": 556,
};

function anchoTexto(texto, tamano, negrita) {
  let unidades = 0;
  for (const ch of texto) unidades += ANCHOS[ch] ?? 556;
  return (unidades / 1000) * tamano * (negrita ? 1.06 : 1);
}

/** Trunca el texto con "…" para que quepa en el ancho dado. */
function ajustar(texto, tamano, negrita, anchoMax) {
  if (anchoTexto(texto, tamano, negrita) <= anchoMax) return texto;
  let t = texto;
  while (t.length > 1 && anchoTexto(`${t}…`, tamano, negrita) > anchoMax) t = t.slice(0, -1);
  return `${t}…`;
}

/* ------------------------------ escritura de comandos ------------------------------ */

const n = (v) => v.toFixed(2);

function escribeTexto(destino, x, y, texto, opciones = {}) {
  const { tamano = 9, negrita = false, color = "0 0 0", alinear = "izq", ancho } = opciones;
  let xd = x;
  if (alinear === "der" && ancho) xd = x + ancho - anchoTexto(texto, tamano, negrita);
  else if (alinear === "centro" && ancho) xd = x + (ancho - anchoTexto(texto, tamano, negrita)) / 2;
  destino.push(
    `BT /${negrita ? "F2" : "F1"} ${tamano} Tf ${color} rg ${n(xd)} ${n(y)} Td (${escapar(texto)}) Tj ET`,
  );
}

function llenaRect(destino, yBase, alto, color) {
  destino.push(`q ${color} rg ${n(MARGEN)} ${n(yBase)} ${n(ANCHO_PAGINA - MARGEN * 2)} ${n(alto)} re f Q`);
}

function trazaLinea(destino, y, grosor, color, x1 = MARGEN, x2 = ANCHO_PAGINA - MARGEN) {
  destino.push(`q ${color} RG ${grosor} w ${n(x1)} ${n(y)} m ${n(x2)} ${n(y)} l S Q`);
}

const INSET_CELDA = 4;

/** Dibuja el texto de una celda dejando aire a ambos lados de la columna. */
function escribeCelda(destino, x, y, texto, col, opciones = {}) {
  escribeTexto(destino, x + INSET_CELDA, y, texto, {
    ...opciones,
    alinear: col.alinear,
    ancho: col.ancho - 2 * INSET_CELDA,
  });
}

/* ------------------------------ armar el PDF ------------------------------ */

export function exportaTablaPdf({ titulo, subtitulo, columnas, filas, nombreArchivo }) {
  const anchoUtil = ANCHO_PAGINA - MARGEN * 2;

  // Las columnas se reparten proporcionalmente para aprovechar todo el ancho.
  const sumaAnchos = columnas.reduce((suma, col) => suma + col.ancho, 0);
  const escala = anchoUtil / sumaAnchos;
  const columnasUI = columnas.map((col) => ({ ...col, ancho: col.ancho * escala }));

  // Texto de celdas ya truncado según su columna.
  const filasCompuestas = filas.map((fila) =>
    columnasUI.map((col, i) => {
      const texto = String(fila[i] ?? "");
      return ajustar(texto, 9, false, col.ancho - 12);
    }),
  );

  const lineasSub = subtitulo
    ? Array.isArray(subtitulo)
      ? subtitulo
      : [subtitulo]
    : [];

  const paginas = [];
  let numeroPagina = 0;
  let yFila = 0; // borde superior de la siguiente fila de datos

  /** Banda oscura con los títulos de columna; devuelve el alto de la primera fila. */
  function dibujaEncabezadoTabla(contenido, yBandaTop) {
    llenaRect(contenido, yBandaTop - ALTO_ENCABEZADO, ALTO_ENCABEZADO, RELLENO_ENCABEZADO);
    let x = MARGEN;
    for (const col of columnasUI) {
      escribeCelda(contenido, x, yBandaTop - 8, ajustar(col.titulo, 8.0, true, col.ancho - 2 * INSET_CELDA), col, {
        tamano: 8.0,
        negrita: true,
        color: "1 1 1",
      });
      x += col.ancho;
    }
    return yBandaTop - ALTO_ENCABEZADO;
  }

  function nuevaPagina() {
    numeroPagina += 1;
    const contenido = [];
    paginas.push(contenido);
    if (numeroPagina === 1) {
      escribeTexto(contenido, MARGEN, ALTO_PAGINA - MARGEN, titulo, { tamano: 16, negrita: true });
      let ySub = ALTO_PAGINA - MARGEN - 20;
      for (const linea of lineasSub) {
        escribeTexto(contenido, MARGEN, ySub, linea, { tamano: 9, color: COLOR_APAGADO });
        ySub -= 12;
      }
      ySub -= 8;
      trazaLinea(contenido, ySub, 1, COLOR_ACENTO);
      yFila = dibujaEncabezadoTabla(contenido, ySub - 16);
    } else {
      escribeTexto(contenido, MARGEN, ALTO_PAGINA - MARGEN, `${titulo} (continuación)`, {
        tamano: 10,
        negrita: true,
        color: COLOR_APAGADO,
      });
      yFila = dibujaEncabezadoTabla(contenido, ALTO_PAGINA - MARGEN - 18);
    }
  }

  nuevaPagina();

  let indiceFila = 0;
  for (const celdas of filasCompuestas) {
    if (yFila < MARGEN + 55) nuevaPagina();
    const contenido = paginas[numeroPagina - 1];
    // Filas cebra: sombreado suave en las filas nones para leer sin perder la columna.
    if (indiceFila % 2 === 1) llenaRect(contenido, yFila - ALTO_FILA, ALTO_FILA, RELLENO_CEBRA);
    let x = MARGEN;
    for (let i = 0; i < columnasUI.length; i += 1) {
      escribeCelda(contenido, x, yFila - 6, celdas[i], columnasUI[i]);
      x += columnasUI[i].ancho;
    }
    trazaLinea(contenido, yFila - ALTO_FILA, 0.5, LINEA_FILA);
    yFila -= ALTO_FILA;
    indiceFila += 1;
  }

  if (filasCompuestas.length === 0) {
    escribeTexto(paginas[numeroPagina - 1], MARGEN, yFila - 20, "No hay registros para exportar.", {
      tamano: 9,
      color: COLOR_APAGADO,
    });
  }

  // Pie de página (el total de páginas se conoce al terminar el recorrido).
  paginas.forEach((contenido, i) => {
    escribeTexto(contenido, MARGEN, 22, ajustar(titulo, 7.5, false, 260), {
      tamano: 7.5,
      color: COLOR_APAGADO,
    });
    escribeTexto(contenido, ANCHO_PAGINA - MARGEN - 100, 22, `Página ${i + 1} de ${paginas.length}`, {
      tamano: 7.5,
      color: COLOR_APAGADO,
      alinear: "der",
      ancho: 100,
    });
  });

  /* ------------------------- serialización del documento ------------------------- */

  const trozos = [];
  let offset = 0;
  const offsets = [];
  function agregar(bytes) {
    trozos.push(bytes);
    offset += bytes.length;
  }

  agregar(ascii("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"));

  function objeto(numero, cuerpo) {
    offsets[numero] = offset;
    agregar(ascii(`${numero} 0 obj\n${cuerpo}\nendobj\n`));
  }

  const paginasHijas = paginas.map((_, i) => `${5 + 2 * i} 0 R`).join(" ");

  objeto(1, "<< /Type /Catalog /Pages 2 0 R >>");
  objeto(2, `<< /Type /Pages /Kids [${paginasHijas}] /Count ${paginas.length} >>`);
  objeto(3, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  objeto(4, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");

  paginas.forEach((contenido, i) => {
    const numero = 5 + 2 * i;
    const numeroContenido = numero + 1;
    const flujo = bytesWinAnsi(contenido.join("\n"));
    objeto(
      numero,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n(ANCHO_PAGINA)} ${n(ALTO_PAGINA)}] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${numeroContenido} 0 R >>`,
    );
    offsets[numeroContenido] = offset;
    agregar(ascii(`${numeroContenido} 0 obj\n<< /Length ${flujo.length} >>\nstream\n`));
    agregar(flujo);
    agregar(ascii("\nendstream\nendobj\n"));
  });

  const totalObjetos = 4 + paginas.length * 2;
  const posicionXref = offset;
  const tablaXref = ["xref", `0 ${totalObjetos + 1}`, "0000000000 65535 f "];
  for (let i = 1; i <= totalObjetos; i += 1) {
    tablaXref.push(`${String(offsets[i]).padStart(10, "0")} 00000 n `);
  }
  const trailer = [
    "trailer",
    `<< /Size ${totalObjetos + 1} /Root 1 0 R >>`,
    "startxref",
    String(posicionXref),
    "%%EOF",
  ];
  agregar(ascii(`${tablaXref.join("\n")}\n${trailer.join("\n")}\n`));

  /* --------------------------------- descarga --------------------------------- */

  const bytes = new Uint8Array(trozos.reduce((total, t) => total + t.length, 0));
  let cursor = 0;
  for (const trozo of trozos) {
    bytes.set(trozo, cursor);
    cursor += trozo.length;
  }
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombreArchivo;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  URL.revokeObjectURL(url);
}