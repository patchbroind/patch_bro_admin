/**
 * Universal Data Export Helpers (CSV, JSON, PDF/Print)
 * Designed for PatchBro Admin Platform
 */

/**
 * Escapes a cell value for standard CSV compliance (RFC 4180)
 */
function formatCsvCell(value) {
  if (value === null || value === undefined) {
    return '""';
  }
  if (typeof value === "object") {
    try {
      value = JSON.stringify(value);
    } catch {
      value = String(value);
    }
  } else {
    value = String(value);
  }
  // Replace double quotes with pair of double quotes
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

/**
 * Triggers a browser download from a Blob
 */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/**
 * Exports tabular data to CSV with UTF-8 BOM support (for Excel/Numbers/Sheets)
 * @param {Array<Object>} data - Array of row objects
 * @param {string} filename - Base name of the exported file
 * @param {Array<{header: string, accessor: string|Function}>} [columns] - Optional column configuration
 */
export function exportToCsv(data, filename = "patchbro-export", columns = null) {
  if (!Array.isArray(data) || data.length === 0) {
    console.warn("exportToCsv: No data provided to export.");
    return false;
  }

  let headers = [];
  let accessors = [];

  if (columns && Array.isArray(columns) && columns.length > 0) {
    const validCols = columns.filter((c) => c && (c.accessor || c.id || c.key) && !c.skipExport);
    headers = validCols.map((c) => c.header || c.title || c.label || c.accessor || c.id);
    accessors = validCols.map((c) => {
      if (typeof c.accessor === "function") return c.accessor;
      if (typeof c.accessor === "string") return (row) => row[c.accessor];
      return (row) => row[c.id || c.key];
    });
  } else {
    // Infer columns from first row
    headers = Object.keys(data[0]);
    accessors = headers.map((key) => (row) => row[key]);
  }

  const csvRows = [];
  
  // Header row
  csvRows.push(headers.map(formatCsvCell).join(","));

  // Data rows
  for (const row of data) {
    const values = accessors.map((fn) => {
      try {
        return fn(row);
      } catch {
        return "";
      }
    });
    csvRows.push(values.map(formatCsvCell).join(","));
  }

  // Prepend UTF-8 BOM (\uFEFF) for Indian Rupee symbol & unicode compatibility
  const csvString = "\uFEFF" + csvRows.join("\r\n");
  const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const fullFilename = `${filename}-${timestamp}.csv`;
  downloadBlob(blob, fullFilename);
  return true;
}

/**
 * Exports data to formatted JSON file
 * @param {any} data - Raw data to serialize
 * @param {string} filename - Base file name
 */
export function exportToJson(data, filename = "patchbro-export") {
  if (!data) return false;
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: "application/json;charset=utf-8;" });
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const fullFilename = `${filename}-${timestamp}.json`;
  downloadBlob(blob, fullFilename);
  return true;
}

/**
 * Triggers a clean print-to-PDF view for tabular or structured content.
 * Opens an isolated print iframe or window with PatchBro branding and typography.
 * @param {Object} options
 * @param {string} options.title - Document title
 * @param {string} options.subtitle - Subtitle or date range
 * @param {Array<string>} options.headers - Table headers
 * @param {Array<Array<string|number>>} options.rows - Table rows
 * @param {string} [options.footerNote] - Optional legal or timestamp footer
 */
export function exportToPdfPrint({
  title = "PatchBro Admin Report",
  subtitle = `Generated on ${new Date().toLocaleString("en-IN")}`,
  headers = [],
  rows = [],
  footerNote = "Confidential - PatchBro Technologies Pvt Ltd",
}) {
  const printWindow = window.open("", "_blank", "width=900,height=700");
  if (!printWindow) {
    alert("Popup blocked. Please allow popups to generate the PDF print preview.");
    return;
  }

  const tableHeadersHtml = headers
    .map((h) => `<th style="padding: 10px 12px; border-bottom: 2px solid #0f172a; text-align: left; font-size: 11px; text-transform: uppercase; color: #475569; letter-spacing: 0.05em;">${h}</th>`)
    .join("");

  const tableRowsHtml = rows
    .map((row, idx) => {
      const cells = row
        .map((cell) => `<td style="padding: 9px 12px; border-bottom: 1px solid #e2e8f0; font-size: 12px; color: #1e293b;">${cell ?? "-"}</td>`)
        .join("");
      const bg = idx % 2 === 0 ? "#ffffff" : "#f8fafc";
      return `<tr style="background-color: ${bg};">${cells}</tr>`;
    })
    .join("");

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>${title}</title>
        <style>
          @page {
            size: A4 landscape;
            margin: 15mm;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            color: #0f172a;
            margin: 0;
            padding: 24px;
            background: #fff;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 2px solid #e2e8f0;
            padding-bottom: 16px;
            margin-bottom: 20px;
          }
          .brand {
            font-size: 20px;
            font-weight: 800;
            color: #4f46e5;
            letter-spacing: -0.02em;
          }
          .brand span {
            color: #0f172a;
          }
          .title {
            font-size: 16px;
            font-weight: 700;
            margin-top: 4px;
            color: #0f172a;
          }
          .subtitle {
            font-size: 12px;
            color: #64748b;
            margin-top: 2px;
          }
          .badge {
            display: inline-block;
            padding: 4px 10px;
            background: #eef2ff;
            color: #4f46e5;
            font-size: 11px;
            font-weight: 600;
            border-radius: 9999px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 12px;
          }
          .footer {
            margin-top: 32px;
            padding-top: 12px;
            border-top: 1px solid #e2e8f0;
            display: flex;
            justify-content: space-between;
            font-size: 10px;
            color: #94a3b8;
          }
          @media print {
            body { padding: 0; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">Patch<span>Bro</span> Admin</div>
            <div class="title">${title}</div>
            <div class="subtitle">${subtitle}</div>
          </div>
          <div>
            <span class="badge">Official Admin Export</span>
          </div>
        </div>
        <table>
          <thead>
            <tr>${tableHeadersHtml}</tr>
          </thead>
          <tbody>
            ${tableRowsHtml}
          </tbody>
        </table>
        <div class="footer">
          <span>${footerNote}</span>
          <span>Generated by PatchBro Platform System</span>
        </div>
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 350);
          };
        <\/script>
      </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}

export default {
  exportToCsv,
  exportToJson,
  exportToPdfPrint,
  downloadBlob,
};
