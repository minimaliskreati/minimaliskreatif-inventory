# Google Sheets Sync Edge Function

Edge Function untuk sinkronisasi data Inventory & Transaction ke Google Sheets menggunakan Pica Passthrough.

## Setup Instructions

### 1. Environment Variables
Set environment variables berikut di platform tempat Edge Function berjalan:

```bash
PICA_SECRET_KEY=your_pica_secret_key
PICA_GOOGLE_SHEETS_CONNECTION_KEY=your_google_sheets_connection_key
```

**PENTING**: Jangan hardcode secret/connection key di code!

### 2. Google Sheets Setup

Buat Google Sheet dengan 2 tab:

#### Tab: Products
Header kolom (row 1):
```
createdAt | productId | name | sku | category | price | cost | stock | unit | notes
```

#### Tab: Transactions
Header kolom (row 1):
```
createdAt | transactionId | cashier | customer | subtotal | discount | tax | total | paymentMethod | itemsJson
```

### 3. Spreadsheet ID
Ambil Spreadsheet ID dari URL Google Sheets:
```
https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/edit
```

### 4. Frontend Environment Variable
Set di `.env` atau `.env.local`:
```bash
VITE_EDGE_BASE_URL=https://your-edge-function-url
```

## API Endpoints

### POST `/inventory/add-product`
Append product data ke Google Sheets tab `Products`.

**Request Body:**
```json
{
  "spreadsheetId": "your_spreadsheet_id",
  "sheetName": "Products",
  "product": {
    "productId": "P001",
    "name": "Product Name",
    "sku": "SKU001",
    "category": "Category",
    "price": 100000,
    "cost": 75000,
    "stock": 50,
    "unit": "pcs",
    "notes": "Optional notes"
  }
}
```

**Response:**
```json
{
  "ok": true,
  "googleSheets": {
    "spreadsheetId": "your_spreadsheet_id",
    "updatedRange": "Products!A2:J2",
    "updatedRows": 1,
    "updatedColumns": 10,
    "updatedCells": 10
  }
}
```

### POST `/transaction/complete`
Append transaction data ke Google Sheets tab `Transactions`.

**Request Body:**
```json
{
  "spreadsheetId": "your_spreadsheet_id",
  "sheetName": "Transactions",
  "transaction": {
    "transactionId": "TXN001",
    "cashier": "Cashier Name",
    "customer": "Customer Name",
    "subtotal": 100000,
    "discount": 5000,
    "tax": 10000,
    "total": 105000,
    "paymentMethod": "Cash",
    "items": [
      {
        "productId": "P001",
        "name": "Product Name",
        "qty": 2,
        "price": 50000,
        "lineTotal": 100000
      }
    ]
  }
}
```

**Response:**
```json
{
  "ok": true,
  "googleSheets": {
    "spreadsheetId": "your_spreadsheet_id",
    "updatedRange": "Transactions!A2:J2",
    "updatedRows": 1,
    "updatedColumns": 10,
    "updatedCells": 10
  }
}
```

## Usage from React

```typescript
import { syncAddProductToSheet, syncCompleteTransactionToSheet } from '@/lib/sheets-sync';

// After adding product to localStorage
const result = await syncAddProductToSheet({
  spreadsheetId: 'your_spreadsheet_id',
  product: {
    productId: newProduct.id,
    name: newProduct.name,
    sku: newProduct.sku,
    price: newProduct.price,
    cost: newProduct.cost,
    stock: newProduct.stock,
  }
});

// After completing transaction
const result = await syncCompleteTransactionToSheet({
  spreadsheetId: 'your_spreadsheet_id',
  transaction: {
    transactionId: transaction.id,
    total: transaction.total,
    items: transaction.items,
  }
});
```

## Troubleshooting

### Common Errors

1. **"Missing env PICA_SECRET_KEY"**
   - Pastikan environment variable `PICA_SECRET_KEY` sudah diset

2. **"Missing env PICA_GOOGLE_SHEETS_CONNECTION_KEY"**
   - Pastikan environment variable `PICA_GOOGLE_SHEETS_CONNECTION_KEY` sudah diset

3. **"Google Sheets append failed: 400"**
   - Periksa apakah tab sheet sudah ada (`Products` atau `Transactions`)
   - Periksa apakah Spreadsheet ID valid
   - Periksa apakah range format benar (harus berakhiran `:append`)

4. **"VITE_EDGE_BASE_URL environment variable is not set"**
   - Pastikan `VITE_EDGE_BASE_URL` sudah diset di `.env` file
   - Restart dev server setelah menambah env variable

## Technical Details

### Pica Passthrough Action ID
```
conn_mod_def::GEoTH1zhltM::PoacHqOaRPqwdc1fIj9oKg
```

### Required Headers
```
x-pica-secret: ${PICA_SECRET_KEY}
x-pica-connection-key: ${PICA_GOOGLE_SHEETS_CONNECTION_KEY}
x-pica-action-id: conn_mod_def::GEoTH1zhltM::PoacHqOaRPqwdc1fIj9oKg
Content-Type: application/json
```

### Query Parameters
```
valueInputOption=USER_ENTERED
```
(Allows Google Sheets to parse numbers, dates, formulas automatically)
