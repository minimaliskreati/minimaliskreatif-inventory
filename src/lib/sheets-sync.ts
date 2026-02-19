// Google Sheets Sync API Client
// Connects to Edge Function for syncing inventory & transactions

const EDGE_BASE_URL = import.meta.env.VITE_EDGE_BASE_URL || '';

export interface Product {
  productId: string;
  name: string;
  sku?: string;
  category?: string;
  price: number;
  cost?: number;
  stock: number;
  unit?: string;
  notes?: string;
}

export interface TransactionItem {
  productId: string;
  name: string;
  qty: number;
  price: number;
  lineTotal?: number;
}

export interface Transaction {
  transactionId: string;
  cashier?: string;
  customer?: string;
  subtotal: number;
  discount?: number;
  tax?: number;
  total: number;
  paymentMethod?: string;
  items: TransactionItem[];
}

export interface AddProductInput {
  spreadsheetId: string;
  sheetName?: string;
  product: Product;
}

export interface CompleteTransactionInput {
  spreadsheetId: string;
  sheetName?: string;
  transaction: Transaction;
}

export interface GoogleSheetsResponse {
  ok: boolean;
  googleSheets?: {
    spreadsheetId: string;
    updatedRange: string;
    updatedRows: number;
    updatedColumns: number;
    updatedCells: number;
  };
  error?: string;
}

/**
 * Sync product addition to Google Sheets via Edge Function
 */
export async function syncAddProductToSheet(
  input: AddProductInput
): Promise<GoogleSheetsResponse> {
  if (!EDGE_BASE_URL) {
    throw new Error('VITE_EDGE_BASE_URL environment variable is not set');
  }

  const res = await fetch(`${EDGE_BASE_URL}/inventory/add-product`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      spreadsheetId: input.spreadsheetId,
      sheetName: input.sheetName || 'Products',
      product: input.product,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to sync product: ${errorText}`);
  }

  return res.json();
}

/**
 * Sync transaction completion to Google Sheets via Edge Function
 */
export async function syncCompleteTransactionToSheet(
  input: CompleteTransactionInput
): Promise<GoogleSheetsResponse> {
  if (!EDGE_BASE_URL) {
    throw new Error('VITE_EDGE_BASE_URL environment variable is not set');
  }

  const res = await fetch(`${EDGE_BASE_URL}/transaction/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      spreadsheetId: input.spreadsheetId,
      sheetName: input.sheetName || 'Transactions',
      transaction: input.transaction,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to sync transaction: ${errorText}`);
  }

  return res.json();
}
