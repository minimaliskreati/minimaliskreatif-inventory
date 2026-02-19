import * as XLSX from 'xlsx';
import { Product, Transaction } from '@/types/inventory';

export interface ExcelProduct {
  Name: string;
  SKU: string;
  'Cost Price (IDR)': number;
  'Stock Level': number;
}

export interface ExcelTransaction {
  'Receipt Number': string;
  Date: string;
  Time: string;
  Items: string;
  'Total Cost (IDR)': number;
  'Cash Received (IDR)': number;
  'Profit/Loss (IDR)': number;
}

// Convert products to Excel format
export const productsToExcel = (products: Product[]): ExcelProduct[] => {
  return products.map(product => ({
    Name: product.name,
    SKU: product.sku,
    'Cost Price (IDR)': product.costPrice,
    'Stock Level': product.stockLevel
  }));
};

// Convert Excel data to products
export const excelToProducts = (excelData: ExcelProduct[]): Omit<Product, 'id'>[] => {
  return excelData.map(row => ({
    name: row.Name || '',
    sku: row.SKU || '',
    costPrice: Number(row['Cost Price (IDR)']) || 0,
    stockLevel: Number(row['Stock Level']) || 0
  }));
};

// Convert transactions to Excel format
export const transactionsToExcel = (transactions: Transaction[]): ExcelTransaction[] => {
  return transactions.map(transaction => {
    const date = new Date(transaction.timestamp);
    const itemsList = transaction.items
      .map(item => `${item.product.name} (${item.quantity}x)`)
      .join(', ');

    return {
      'Receipt Number': transaction.receiptNumber || '-',
      Date: date.toLocaleDateString('id-ID'),
      Time: date.toLocaleTimeString('id-ID'),
      Items: itemsList,
      'Total Cost (IDR)': transaction.totalCost,
      'Cash Received (IDR)': transaction.cashReceived,
      'Profit/Loss (IDR)': transaction.profit
    };
  });
};

// Download products as Excel file
export const downloadProductsExcel = (products: Product[], filename = 'inventory.xlsx') => {
  const excelData = productsToExcel(products);
  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');
  XLSX.writeFile(workbook, filename);
};

// Download transactions as Excel file
export const downloadTransactionsExcel = (transactions: Transaction[], filename = 'transactions.xlsx') => {
  const excelData = transactionsToExcel(transactions);
  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');
  XLSX.writeFile(workbook, filename);
};

// Upload and parse Excel file
export const uploadExcelFile = (file: File): Promise<ExcelProduct[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json<ExcelProduct>(worksheet);
        resolve(jsonData);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => reject(reader.error);
    reader.readAsBinaryString(file);
  });
};
