import { PNode, PNodeDisplay } from '@/types';

/**
 * Exports node list to CSV format
 * Includes all node fields
 */
export function exportToCSV(nodes: PNode[] | PNodeDisplay[]): string {
  if (nodes.length === 0) {
    return '';
  }

  // Get all keys from the first node
  const headers = Object.keys(nodes[0]);
  
  // Create CSV header row
  const headerRow = headers.join(',');
  
  // Create data rows
  const dataRows = nodes.map(node => {
    return headers.map(header => {
      const value = (node as unknown as Record<string, unknown>)[header];
      // Escape values that contain commas or quotes
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return String(value);
    }).join(',');
  });
  
  return [headerRow, ...dataRows].join('\n');
}

/**
 * Exports node list to JSON format
 * Includes all node fields
 */
export function exportToJSON(nodes: PNode[] | PNodeDisplay[]): string {
  return JSON.stringify(nodes, null, 2);
}

/**
 * Parses CSV back to objects (for testing round-trip)
 */
export function parseCSV(csv: string): Record<string, string>[] {
  const lines = csv.split('\n').filter(line => line.trim());
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(',');
  
  return lines.slice(1).map(line => {
    const values = parseCSVLine(line);
    const obj: Record<string, string> = {};
    headers.forEach((header, index) => {
      obj[header] = values[index] || '';
    });
    return obj;
  });
}

/**
 * Parses a single CSV line handling quoted values
 */
function parseCSVLine(line: string): string[] {
  const values: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      values.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  
  values.push(current);
  return values;
}

/**
 * Triggers a file download in the browser
 */
export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Downloads nodes as CSV file
 */
export function downloadNodesAsCSV(nodes: PNode[] | PNodeDisplay[]): void {
  const csv = exportToCSV(nodes);
  const timestamp = new Date().toISOString().split('T')[0];
  downloadFile(csv, `xandeum-nodes-${timestamp}.csv`, 'text/csv');
}

/**
 * Downloads nodes as JSON file
 */
export function downloadNodesAsJSON(nodes: PNode[] | PNodeDisplay[]): void {
  const json = exportToJSON(nodes);
  const timestamp = new Date().toISOString().split('T')[0];
  downloadFile(json, `xandeum-nodes-${timestamp}.json`, 'application/json');
}
