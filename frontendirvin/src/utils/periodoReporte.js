const fechaSucursal = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Mexico_City", year: "numeric", month: "2-digit", day: "2-digit",
});

export function periodoReporte(tipo, instante = new Date()) {
    const partes = Object.fromEntries(fechaSucursal.formatToParts(instante).map(p => [p.type, p.value]));
    const fin = `${partes.year}-${partes.month}-${partes.day}`;
    if (tipo === "MES") return { inicio: fin.slice(0, 8) + "01", fin };
    const inicio = new Date(fin + "T00:00:00Z");
    if (tipo === "7DIAS") inicio.setUTCDate(inicio.getUTCDate() - 6);
    return { inicio: inicio.toISOString().slice(0, 10), fin };
}
