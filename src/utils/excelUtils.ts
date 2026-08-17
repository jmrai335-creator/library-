import * as XLSX from 'xlsx';
import { Product } from '../types';

export interface RawRowData {
  [key: string]: any;
}

export interface ImportPreview {
  products: Product[];
  totalRows: number;
  validRowsCount: number;
  invalidRowsCount: number;
  errors: string[];
}

/**
 * Normalizes string keys for column matching
 */
const normalizeHeader = (header: string): string => {
  return header
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove accents
    .replace(/[^a-z0-9]/g, ''); // keep alphanumeric only
};

/**
 * Auto-detect column mappings based on common French/English Excel headers
 */
export const detectColumnIndex = (headers: string[]): {
  codeIdx: number;
  nameIdx: number;
  categoryIdx: number;
  buyPriceIdx: number;
  sellPriceIdx: number;
  stockIdx: number;
  minStockIdx: number;
  unitIdx: number;
} => {
  let codeIdx = -1;
  let nameIdx = -1;
  let categoryIdx = -1;
  let buyPriceIdx = -1;
  let sellPriceIdx = -1;
  let stockIdx = -1;
  let minStockIdx = -1;
  let unitIdx = -1;

  headers.forEach((h, idx) => {
    const norm = normalizeHeader(String(h || ''));

    // Code
    if (codeIdx === -1 && (norm.includes('code') || norm.includes('ref') || norm.includes('sku') || norm.includes('id'))) {
      codeIdx = idx;
    }
    // Name / Designation
    if (nameIdx === -1 && (norm.includes('designation') || norm.includes('nom') || norm.includes('title') || norm.includes('produit') || norm.includes('item') || norm.includes('name') || norm.includes('libelle'))) {
      nameIdx = idx;
    }
    // Category
    if (categoryIdx === -1 && (norm.includes('cat') || norm.includes('rayon') || norm.includes('family') || norm.includes('famille'))) {
      categoryIdx = idx;
    }
    // Buy Price
    if (buyPriceIdx === -1 && (norm.includes('achat') || norm.includes('cost') || norm.includes('cout') || norm.includes('buy'))) {
      buyPriceIdx = idx;
    }
    // Sell Price
    if (sellPriceIdx === -1 && (norm.includes('vente') || norm.includes('price') || norm.includes('prix') || norm.includes('sell') || norm.includes('pv'))) {
      sellPriceIdx = idx;
    }
    // Stock
    if (stockIdx === -1 && (norm.includes('stock') || norm.includes('qte') || norm.includes('quantite') || norm.includes('qty'))) {
      stockIdx = idx;
    }
    // Min Stock
    if (minStockIdx === -1 && (norm.includes('seuil') || norm.includes('min') || norm.includes('alerte'))) {
      minStockIdx = idx;
    }
    // Unit
    if (unitIdx === -1 && (norm.includes('unite') || norm.includes('unit') || norm.includes('mesure'))) {
      unitIdx = idx;
    }
  });

  // Fallback defaults if name or price not explicitly found
  if (nameIdx === -1 && headers.length > 0) nameIdx = headers.length > 1 ? 1 : 0;
  if (codeIdx === -1) codeIdx = nameIdx === 0 ? -1 : 0;

  return {
    codeIdx,
    nameIdx,
    categoryIdx,
    buyPriceIdx,
    sellPriceIdx,
    stockIdx,
    minStockIdx,
    unitIdx,
  };
};

/**
 * Parse CSV text into array of array rows
 */
export const parseCSVText = (text: string): (string | number)[][] => {
  const lines = text.split(/\r\n|\n|\r/);
  const rows: (string | number)[][] = [];

  for (const line of lines) {
    if (!line.trim()) continue;
    // Handle both comma and semicolon delimiters
    const delimiter = line.includes(';') ? ';' : ',';
    const cells = line.split(delimiter).map(cell => {
      const clean = cell.trim().replace(/^["']|["']$/g, '');
      const num = Number(clean);
      return !isNaN(num) && clean !== '' ? num : clean;
    });
    rows.push(cells);
  }

  return rows;
};

/**
 * Parse uploaded Excel or CSV file and convert into Product objects
 */
export const parseExcelFile = async (file: File): Promise<ImportPreview> => {
  let rows: (string | number | boolean | Date | null)[][] = [];

  try {
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      throw new Error('Aucune feuille trouvée dans le fichier Excel.');
    }
    const worksheet = workbook.Sheets[firstSheetName];
    rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, raw: false, defval: '' });
  } catch (err: any) {
    console.error('Error parsing file:', err);
    throw new Error('Impossible de lire le fichier Excel. Assurez-vous qu\'il s\'agit d\'un fichier .xlsx, .xls ou .csv valide.');
  }

  if (!rows || rows.length === 0) {
    return {
      products: [],
      totalRows: 0,
      validRowsCount: 0,
      invalidRowsCount: 0,
      errors: ['Le fichier est vide.'],
    };
  }

  // First row is assumed to be headers
  const headers = rows[0].map((cell) => String(cell ?? '').trim());
  const dataRows = rows.slice(1);

  const mappings = detectColumnIndex(headers);
  const products: Product[] = [];
  const errors: string[] = [];
  let validCount = 0;
  let invalidCount = 0;

  dataRows.forEach((row, index) => {
    // Skip empty rows
    if (!row || row.every((cell) => cell === null || cell === '')) return;

    const rowNum = index + 2; // 1-based index including header

    const rawName = mappings.nameIdx >= 0 ? String(row[mappings.nameIdx] ?? '').trim() : '';
    if (!rawName) {
      errors.push(`Ligne ${rowNum}: Désignation du produit manquante (ignorée).`);
      invalidCount++;
      return;
    }

    const rawCode = mappings.codeIdx >= 0 && row[mappings.codeIdx] ? String(row[mappings.codeIdx]).trim() : '';
    const code = rawCode || `PRD-${Math.floor(1000 + Math.random() * 9000)}`;

    const category = mappings.categoryIdx >= 0 && row[mappings.categoryIdx]
      ? String(row[mappings.categoryIdx]).trim()
      : 'Général';

    const parseNum = (val: any, fallback = 0) => {
      if (typeof val === 'number') return isNaN(val) ? fallback : val;
      if (!val) return fallback;
      const cleaned = String(val).replace(/[^0-9.,-]/g, '').replace(',', '.');
      const num = parseFloat(cleaned);
      return isNaN(num) ? fallback : num;
    };

    const buyPrice = mappings.buyPriceIdx >= 0 ? parseNum(row[mappings.buyPriceIdx], 0) : 0;
    const sellPrice = mappings.sellPriceIdx >= 0 ? parseNum(row[mappings.sellPriceIdx], buyPrice) : buyPrice;
    const stock = mappings.stockIdx >= 0 ? parseNum(row[mappings.stockIdx], 0) : 0;
    const minStock = mappings.minStockIdx >= 0 ? parseNum(row[mappings.minStockIdx], 5) : 5;
    const unit = mappings.unitIdx >= 0 && row[mappings.unitIdx] ? String(row[mappings.unitIdx]).trim() : 'Unité';

    const product: Product = {
      id: `p-imp-${Date.now()}-${index}`,
      code,
      name: rawName,
      category,
      stock,
      minStock,
      buyPrice,
      sellPrice,
      unit,
    };

    products.push(product);
    validCount++;
  });

  return {
    products,
    totalRows: dataRows.length,
    validRowsCount: validCount,
    invalidRowsCount: invalidCount,
    errors,
  };
};

/**
 * Generate a downloadable sample CSV template for Excel product import
 */
export const downloadProductExcelTemplate = () => {
  const headers = ['Code', 'Désignation', 'Catégorie', 'Prix Achat', 'Prix Vente', 'Stock', 'Seuil Alerte', 'Unité'];
  const sampleData = [
    ['PRD-801', 'Cahier Grand Format 200p', 'Papeterie', 850, 1200, 50, 10, 'Unité'],
    ['PRD-802', 'Stylo Bille Bleu (Boîte de 50)', 'Fournitures Bureau', 3500, 5000, 20, 5, 'Boîte'],
    ['PRD-803', 'Roman L\'Enfant Noir - Camara Laye', 'Livres & Romans', 2800, 4000, 15, 3, 'Exemplaire'],
    ['PRD-804', 'Rame Papier A4 80g', 'Papeterie', 2200, 3000, 40, 8, 'Rame'],
    ['PRD-805', 'Calculatrice Scientifique FX-991', 'Électronique', 12000, 16500, 12, 2, 'Pièce'],
  ];

  const wsData = [headers, ...sampleData];
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Set column widths
  ws['!cols'] = [
    { wch: 12 }, // Code
    { wch: 35 }, // Designation
    { wch: 20 }, // Category
    { wch: 12 }, // Buy Price
    { wch: 12 }, // Sell Price
    { wch: 10 }, // Stock
    { wch: 12 }, // Min Stock
    { wch: 12 }, // Unit
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Produits');
  XLSX.writeFile(wb, 'Modele_Import_Produits_Librairie.xlsx');
};
