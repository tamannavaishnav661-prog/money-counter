# Bank CSP & BC Point POS Kiosk - Smart CSC Tools

A professional, full-fledged web application designed for **State Bank of India & CSC e-Governance Business Correspondent (BC Point) POS Kiosk** operators.

---

## 🌟 Key Features & Architecture

### 1. Standalone Desktop Ready
- **1-Click Launchers**:
  - `Start_SBI_Kiosk_POS.bat`: Launches in Edge/Chrome standalone `--app` window mode without browser toolbars, tabs, or address bars.
  - `Start_SBI_Kiosk_POS.vbs`: Launches silently in the background without terminal popups.
  - `Create_Desktop_Shortcut.bat`: Places a clean `SBI Kiosk POS` shortcut directly on the user's Windows Desktop.
- **100% Offline & Private**: All data is stored locally on the operator's machine using `localStorage`. No cloud dependency or recurring server costs.

### 2. Multi-User Authentication & Backend Isolation
- **Create Account (Sign Up / Register)**: Direct registration tab for multiple operators (`➕ Create Account`). Each operator creates their unique username, 4-digit PIN, full name, shop name, and mobile number.
- **100% Data Isolation**: Each operator has their own completely isolated records:
  - Separate Cash Opening and Closing balances.
  - Separate BC Wallet and Bank Account balances.
  - Separate Note Denominations (opening notes, drawer counts).
  - Separate Daily Transaction Registers.
  - Separate Drawer Cashflow Activity Logs.
  - Separate Customer Khatabook ledgers.
- **Python Multi-User Backend Server (`server.py`)**:
  - Zero third-party pip dependencies (uses Python 3 standard library `http.server`, `socketserver`, `json`, `hashlib`).
  - Master User Register saved to `data/users.json`.
  - Operator data isolated in `data/users/<username>.json`.
  - Dual-layer persistence: syncs seamlessly with Python backend on disk when running via `Start_SBI_Kiosk_POS.bat` or `Start_Server.bat`, and maintains client-side partitioning (`sbi_u_<user>_*`) when run offline.
- **Clean Interface**: Streamlined login form with Username, PIN, Captcha, and direct Login action.
- **Default Credentials**: Username `operator` | PIN `1234`.
- **Customizable**: Operators can update their details and PINs in Settings.
- **Quick Lock**: Operators can instantly lock the terminal with `Alt + L` or `F10`.

### 3. Fast Counter Keyboard Shortcuts
- `Alt + 1`: Cash Withdrawal (AEPS / mATM)
- `Alt + 2`: Cash Deposit & DMT
- `Alt + 3`: Cash Denominations & Note Counter
- `Alt + 4`: Daily CSP Register & Reports
- `Alt + 5`: Online Money (UPI Cash In / Cash Out)
- `Alt + 6`: Day Closing & Reconciliation
- `Alt + 7`: Khatabook (Customer Udhar)
- `Alt + L` / `F10`: Lock / Logout
- `Esc`: Dismiss any modal or popup

### 4. Official Header & Live 3-Balance Tracking (Interlinked Engine)
- **💵 CASH IN HAND**: Live physical cash in counter drawer:
  $$\text{Cash In Hand} = \text{Cash Opening} + \text{Deposits} - \text{Withdrawals} + \text{Manual Inflow} - \text{Wallet In} + \text{Wallet Out}$$
- **🌐 BC WALLET**: Live digital BC portal clearing balance for AEPS & mATM:
  $$\text{BC Wallet} = \text{BC Wallet Opening} - \text{Deposits} + \text{Withdrawals} + \text{Wallet In} - \text{Wallet Out}$$
  - **Interlinked Synchrony**: When cash is withdrawn from Cash In Hand, money is automatically added to BC Wallet! When cash is deposited into Cash In Hand, money is automatically deducted from BC Wallet!
  - **`+ Cash In` & `− Cash Out` Buttons**: Direct buttons on the BC Wallet pill to transfer funds between counter cash and BC portal wallet with instant live balance previews.
- **🏦 BANK A/C**: Dedicated settlement bank account balance for UPI digital operations.

---

### 5. The 7 Core Business Modules

1. **Module 1: Cash Withdrawal (AEPS / mATM / Aadhaar Pay)**
   - Interactive denomination calculator (₹500, ₹200, ₹100, ₹50, ₹20, ₹10).
   - Cash In Hand reduces (−DR), BC Wallet increases (+DR).
   - Disbursed note counts directly update the Denomination Summary Table.

2. **Module 2: Cash Deposit & DMT (Domestic Money Transfer)**
   - Interactive denomination counter for notes received from customers.
   - Cash In Hand increases (+CR), BC Wallet decreases (−CR).
   - Received note counts directly update the Denomination Summary Table.

3. **Module 3: Cash Denominations (Counter, Summary Table & Vault Report)**
   - Physical note counter for drawer inventory.
   - **`+ Add Manual Cash`**: Add cash from bank/home with specific note counts.
   - **Notes Inflow & Outflow Summary Table**: Real-time breakdown of Opening Notes, Deposits, Manual Inflow, Withdrawals, Net Flow, Current Drawer Notes, and Total Values.
   - **Daily Cash Denomination & Vault Audit Report**: Printable slip with words in English and Hindi and signature blocks.
   - **Drawer Activity Ledger**: Chronological transaction register with color-coded note tags.

4. **Module 4: Daily CSP Register & Report**
   - KPI Cards: Total Transactions, Total Cash Out, Total Cash In, Total Commission.
   - Clean transaction register with instant thermal slip printing and Excel CSV export.
   - Excel CSV Export (with UTF-8 BOM encoding) and Thermal Receipt printing.

5. **Module 5: Online Money (UPI Cash In & Cash Out)**
   - Direct 1:1 NPCI UPI Settlement without GST/surcharge friction.
   - UPI Cash In (Cash to UPI) and UPI Cash Out (Scan QR & Get Cash).
   - Instant thermal receipt slips and turnover tracking.

6. **Module 6: Day Open & Close Reconciliation**
   - Morning Opening Balances for Cash, BC Wallet, and Bank A/C.
   - Real-time reconciliation formula:
     $$\text{Expected Cash} = \text{Cash Opening} + \text{Deposits Today} - \text{Withdrawals Today}$$
   - Variance detection for physical drawer vs system records.

7. **Module 7: Customer Khatabook (Udhar & Advance)**
   - Customer credit and debit ledger.
   - Search by customer name and phone.
   - WhatsApp payment reminder generator.

---

### 6. Full Data Management
- **Export Full Backup (.JSON)**: Complete backup of all transactions, customers, registers, denominations, and settings with one click.
- **Restore from Backup**: Load past JSON backup on any computer.
- **Clear Demo Data (Start Fresh)**: Reset sample data to zero while preserving operator details and password.
- **Excel Export**: All CSV exports include UTF-8 BOM (`\uFEFF`) to prevent Indian Rupee (`₹`) symbol corruption in Excel.

---

## 🚀 How to Run

1. **Option 1 (Recommended)**: Double-click `Create_Desktop_Shortcut.bat` to add a shortcut to your Windows Desktop, then click that shortcut.
2. **Option 2**: Double-click `Start_SBI_Kiosk_POS.bat` in this folder.
3. **Option 3**: Double-click `index.html` in any web browser.
