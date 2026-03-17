/**
 * Text extraction utilities for various file formats.
 *
 * Note: PDF extraction is handled on the frontend/API route side using pdf-parse,
 * not in this module.
 */

/**
 * Parse CSV content and return a readable text representation.
 * Handles both comma-separated and semicolon-separated formats.
 */
export function extractFromCSV(content: string): string {
  const lines = content.trim().split("\n");
  if (lines.length === 0) return "";

  // Detect delimiter
  const firstLine = lines[0]!;
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semicolonCount = (firstLine.match(/;/g) || []).length;
  const delimiter = semicolonCount > commaCount ? ";" : ",";

  const rows = lines.map((line) =>
    line.split(delimiter).map((cell) => cell.trim().replace(/^"|"$/g, ""))
  );

  if (rows.length === 0) return "";

  const headers = rows[0]!;
  const dataRows = rows.slice(1);

  const parts: string[] = [];

  parts.push(`CSV Data with ${headers.length} columns and ${dataRows.length} data rows.`);
  parts.push(`Columns: ${headers.join(", ")}`);
  parts.push("");

  // Include all rows (up to a reasonable limit for LLM context)
  const maxRows = 500;
  const rowsToInclude = dataRows.slice(0, maxRows);

  for (const row of rowsToInclude) {
    const rowText = headers
      .map((header, i) => `${header}: ${row[i] ?? ""}`)
      .join(" | ");
    parts.push(rowText);
  }

  if (dataRows.length > maxRows) {
    parts.push(`\n... and ${dataRows.length - maxRows} more rows.`);
  }

  return parts.join("\n");
}

/**
 * Pretty-print JSON content for readable text representation.
 */
export function extractFromJSON(content: string): string {
  try {
    const parsed = JSON.parse(content);
    return JSON.stringify(parsed, null, 2);
  } catch {
    // If JSON parsing fails, return the raw content
    return content;
  }
}

/**
 * Return plain text content as-is.
 */
export function extractFromTXT(content: string): string {
  return content;
}

/**
 * Dispatch text extraction to the appropriate handler based on file type.
 *
 * @param content - The raw file content as a string
 * @param fileType - The file extension or MIME type (e.g., "csv", "json", "txt", "text/csv")
 * @returns Extracted text representation
 */
export function extractText(content: string, fileType: string): string {
  const normalized = fileType.toLowerCase().replace(/^\./, "");

  switch (normalized) {
    case "csv":
    case "text/csv":
    case "application/csv":
      return extractFromCSV(content);

    case "json":
    case "application/json":
      return extractFromJSON(content);

    case "txt":
    case "text":
    case "text/plain":
    case "md":
    case "markdown":
    case "text/markdown":
      return extractFromTXT(content);

    default:
      // For unrecognized types, return content as-is
      return content;
  }
}
