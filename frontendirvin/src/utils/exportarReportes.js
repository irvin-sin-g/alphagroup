import {
    jsPDF,
} from "jspdf";

import {
    autoTable,
} from "jspdf-autotable";

import * as XLSX
    from "xlsx";

const DORADO_ALPHA =
    [201, 160, 68];

const NEGRO =
    [17, 17, 17];

const agregarEncabezadoPDF = (
    doc,
    titulo,
    subtitulo
) => {

    doc.setTextColor(
        ...DORADO_ALPHA
    );

    doc.setFontSize(18);

    doc.text(
        "ALPHA GROUP",
        14,
        18
    );

    doc.setTextColor(
        ...NEGRO
    );

    doc.setFontSize(15);

    doc.text(
        titulo,
        14,
        29
    );

    doc.setFontSize(9);

    doc.text(
        subtitulo || "",
        14,
        36
    );

    doc.setDrawColor(
        ...DORADO_ALPHA
    );

    doc.line(
        14,
        40,
        196,
        40
    );
};

const exportarPDF = ({
    titulo,
    subtitulo,
    columnas,
    filas,
    nombreArchivo,
}) => {

    const doc =
        new jsPDF({
            orientation:
                columnas.length > 6
                    ? "landscape"
                    : "portrait",
        });

    agregarEncabezadoPDF(
        doc,
        titulo,
        subtitulo
    );

    autoTable(
        doc,
        {
            startY: 47,
            head: [
                columnas,
            ],
            body:
                filas,
            styles: {
                fontSize: 8,
                cellPadding: 3,
                textColor:
                    NEGRO,
            },
            headStyles: {
                fillColor:
                    DORADO_ALPHA,
                textColor:
                    [255, 255, 255],
            },
            alternateRowStyles: {
                fillColor:
                    [248, 248, 248],
            },
        }
    );

    doc.save(
        `${nombreArchivo}.pdf`
    );
};

const exportarExcel = ({
    columnas,
    objetos,
    nombreArchivo,
    hoja = "Reporte",
}) => {

    const worksheet =
        XLSX.utils.json_to_sheet(
            objetos,
            {
                header:
                    columnas,
            }
        );

    worksheet["!cols"] =
        columnas.map(
            () => ({
                wch: 22,
            })
        );

    const workbook =
        XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        hoja.substring(
            0,
            31
        )
    );

    XLSX.writeFile(
        workbook,
        `${nombreArchivo}.xlsx`
    );
};

export {
    exportarPDF,
    exportarExcel,
};