# 📘 SBI Kiosk & BC Point POS - Complete User Guide (उपयोगकर्ता मार्गदर्शिका)

Welcome to the **SBI Kiosk & BC Point Counter POS** application. This software is tailor-made for Banking Correspondents (BC Points), CSP Operators, Digital Seva Kendras, and Cyber Cafes to manage their daily cash, AEPS withdrawals, money transfers, customer ledger, and vault reconciliation with 100% accuracy.

---

## 🚀 1. Quick Start & How to Open (सॉफ्टवेयर कैसे शुरू करें)

### Method A: One-Click Desktop Shortcut (अनुशंसित - डेस्कटॉप शॉर्टकट)
1. Navigate to the application folder:
   `C:\Users\TAMANNA\.gemini\antigravity\scratch\sbi-kiosk-app\`
2. Double-click on **`Create_Desktop_Shortcut.bat`**.
3. A shortcut icon named **`SBI Kiosk POS`** will appear on your Windows Desktop.
4. Double-click that desktop icon anytime to start the app in a distraction-free, full-screen desktop window (without browser toolbars or tabs).

### Method B: Direct Batch Launcher
- Double-click on **`Start_SBI_Kiosk_POS.bat`** inside the folder. It will launch the app in Microsoft Edge or Google Chrome standalone app mode.

### Method C: Browser File
- Double-click **`index.html`** in any web browser (Chrome, Edge, Brave, Firefox).

---

## 🔐 2. Multi-User Authentication & Create Account (मल्टी-यूज़र लॉगिन और खाता निर्माण)

इस एप्लीकेशन में **Multi-User (बहु-उपयोगकर्ता) सपोर्ट** उपलब्ध है। यदि एक ही काउंटर पर या अलग-अलग समय पर एक से अधिक ऑपरेटर काम करते हैं, तो हर ऑपरेटर का अपना अलग अकाउंट होगा और उनका डेटा (लेन-देन, कैश ओपनिंग/क्लोजिंग, नोटों की गड्डी, और ग्राहक खाता) पूरी तरह अलग और सुरक्षित रहेगा।

### A. New User Registration (नया ऑपरेटर खाता कैसे बनाएं):
1. लॉगिन स्क्रीन के ऊपर **`➕ Create Account`** टैब पर क्लिक करें (या नीचे **`+ New User? Register`** लिंक पर क्लिक करें)।
2. निम्नलिखित आसान विवरण भरें:
   - **Unique Username** (जैसे: `balaji`, `priya`, `rahul`) - यह लॉगिन करने के लिए आईडी होगी।
   - **Kiosk / Shop Name** (वैकल्पिक - अपनी दुकान या केंद्र का नाम)।
   - **Create 4-Digit PIN** और **Confirm PIN** (जैसे: `5678`)।
   - **Security Captcha** कोड दर्ज करें।
3. **`Create Account & Start Counter`** हरे बटन पर क्लिक करें।
4. आपका नया खाता तुरंत सक्रिय हो जाएगा और आपका काउंटर बिल्कुल नए और ₹0.00 बैलेंस के साथ खुलेगा!

### B. Daily Operator Login (दैनिक लॉगिन):
1. **`🔐 Operator Login`** टैब पर जाएं।
2. अपना **Username** और **4-Digit PIN** दर्ज करें।
3. स्क्रीन पर दिख रहा 5-अक्षरों का **Captcha** दर्ज करें।
4. **`Login to Kiosk`** पर क्लिक करें या Enter दबाएं।
5. हेडर में आपका नाम (`👤 Priya Sharma`) दिखाई देगा और केवल आपका अपना काउंटर खुलेगा।

> **💡 Default Account**:
> सिस्टम में पहले से एक डिफ़ॉल्ट ऑपरेटर मौजूद है:
> - **Username**: `operator`
> - **PIN**: `1234`

---

## 🗄️ 2.1 Backend Data Storage & Multi-Device LAN (डेटा स्टोरेज और बैकएंड)

- **ऑटोमेटिक बैकएंड सेव**: जब आप `Start_SBI_Kiosk_POS.bat` या `Start_Server.bat` चलाते हैं, तो Python बैकएंड सर्वर बैकग्राउंड में पोर्ट 8000 पर सक्रिय रहता है।
- **अलग-अलग फ़ाइलें (Per-User JSON Files)**:
  - सभी ऑपरेटरों की मास्टर सूची: `data/users.json`
  - हर यूजर का संपूर्ण व्यक्तिगत डेटा: `data/users/<username>.json` (उदा. `data/users/priya.json`)
- **100% डेटा पृथक्करण (Complete Isolation)**: ऑपरेटर A का कोई भी लेन-देन या कैश बैलेंस ऑपरेटर B के खाते में कभी भी नहीं दिखेगा।
- **नेटवर्क / LAN पर उपयोग**: आप अपनी दुकान या केंद्र के अन्य कंप्यूटरों या लैपटॉप से भी `http://<IP-Address>:8000` खोलकर अलग-अलग ऑपरेटरों को एक ही समय पर लॉगिन करवा सकते हैं।

---

## ⚡ 3. Fast Keyboard Shortcuts (कीबोर्ड शॉर्टकट्स)

Work faster at the counter without touching the mouse:

| Key Combination | Function |
| :--- | :--- |
| **Alt + 1** | Open **Withdrawal (AEPS / mATM)** |
| **Alt + 2** | Open **Deposit & DMT (Money Transfer)** |
| **Alt + 3** | Open **Denominations & Note Counter** |
| **Alt + 4** | Open **Daily CSP Register & Reports** |
| **Alt + 5** | Open **Online Money (UPI In / Out)** |
| **Alt + 6** | Open **Day Closing & Reconciliation** |
| **Alt + 7** | Open **Khatabook (Customer Udhar)** |
| **Alt + L** or **F10** | **Lock / Logout Screen** instantly |
| **Esc (Escape)** | **Close any open Popup / Dialog** |

---

## 💼 4. Daily Counter Routine (दैनिक काउंटर कार्यप्रणाली)

### Morning Routine (सुबह दुकान खोलते समय):
1. **Open Day Closing Module (`Alt + 6`)**:
   - Count your physical cash notes in your cash drawer.
   - Enter your **Morning Cash Opening Balance** (e.g. ₹50,000).
   - Enter your **BC Portal Wallet Balance** (as visible on your SBI Kiosk portal login).
   - Enter your **Bank Account Balance**.
   - Click **Save Day Opening**.
2. **Denominations Module (`Alt + 3`)**:
   - If you want exact piece-by-piece note tracking, enter your initial note counts (₹500, ₹200, ₹100, etc.) in the note counter and click **Save Cash Drawer Count**.

---

### During The Day (दिन भर के लेन-देन):

#### 1. Cash Withdrawal (AEPS / mATM / Aadhaar Pay) - `Alt + 1`
- When a customer withdraws cash:
  - Enter the Amount (e.g. ₹3,000).
  - Select transaction type (AEPS, ATM, Aadhaar Pay).
  - Select or enter notes given (e.g. 6 notes of ₹500).
  - Click **Disburse Cash & Save**.
- **What happens automatically**:
  - `Cash In Hand` decreases by ₹3,000 (money left the drawer).
  - `BC Wallet` increases by ₹3,000 (money credited to your SBI portal wallet).
  - Denomination table tracks that 6 notes of ₹500 were disbursed.
  - Transaction is recorded in the official Daily Register.

#### 2. Cash Deposit / DMT (Money Transfer) - `Alt + 2`
- When a customer deposits cash or sends money:
  - Enter Customer Mobile and Amount (e.g. ₹5,000).
  - Enter notes received from customer (e.g. 10 notes of ₹500).
  - Click **Accept Cash & Record**.
- **What happens automatically**:
  - `Cash In Hand` increases by ₹5,000 (cash entered the drawer).
  - `BC Wallet` decreases by ₹5,000 (portal debited to send money).
  - Denomination table tracks that 10 notes of ₹500 entered the drawer.

#### 3. Manual Cash Inflow (`+ Add Manual Cash` in Denominations) - `Alt + 3`
- If you bring extra cash from your home or bank branch:
  - Click **+ Add Manual Cash**.
  - Enter the notes (e.g., 400 notes of ₹500 = ₹2,00,000).
  - Click **Save Manual Cash Inflow**.
  - It instantly reflects in the **Notes Inflow & Outflow Summary Table** under `Manual Cash Added (+)` and updates your drawer total!

#### 4. Customer Khatabook / Udhar Register - `Alt + 7`
- Keep track of credit (उधार) or advance balances for regular customers, village clients, or merchants.
- Search customer by name or phone.
- Record `Cash Given (Udhar)` or `Payment Received (Jama)`.
- One-click friendly WhatsApp reminder generator.

---

### Evening Routine (शाम को दुकान बंद करते समय):
1. Go to **Day Closing Module (`Alt + 6`)**.
2. Review the automated audit tally:
   - **Morning Cash Opening**
   - **+ Total Deposits Accepted**
   - **− Total Withdrawals Disbursed**
   - **= Expected Cash In Drawer**
3. Enter your **Actual Physical Cash Counted** at night.
4. The system calculates **Variance (अंतर)**:
   - If Variance is ₹0.00, your books match 100%!
5. Click **Print Day Closing Report** for your physical file.
6. Click **Lock / Logout (`Alt + L`)**.

---

## 💾 5. Data Safety, Backup & Excel Export (डेटा सुरक्षा और बैकअप)

All your data is saved automatically and securely inside your local computer browser storage (`localStorage`). No internet connection is required to record transactions!

### How to Take a Full Backup:
1. Click **⚙️ Settings** (top header).
2. Under **Data Management**, click **Export Full Backup (.JSON)**.
3. A file named `SBI_Kiosk_POS_Backup_<date>.json` will download to your Downloads folder.
4. **Tip**: Save a copy of this file to a USB Pen Drive or Google Drive weekly.

### How to Restore Backup on Another Computer:
1. On the new computer, open the app.
2. Go to **⚙️ Settings** -> click **Choose File** next to **Restore from Backup File**.
3. Select your `.json` backup file. All your transactions, customers, registers, and settings will load instantly!

### How to Start Fresh (Clear Demo Data):
- When you first start using the app for your real business, go to **⚙️ Settings** and click **Clear Demo Transactions (Start Fresh)**.
- It will clear all sample transactions and reset counters to 0, while keeping your shop name, operator info, and PIN intact!

### Exporting to Microsoft Excel:
- In **Daily CSP Register** or **Drawer Activity Ledger**, click **Export to Excel / CSV**.
- All files are UTF-8 BOM formatted, so ₹ symbols and dates open cleanly in Microsoft Excel without character distortion.

---

## 🛠️ Summary of Files in Application Folder

| File Name | Purpose |
| :--- | :--- |
| `index.html` | The main user interface and layout |
| `styles.css` | All styling, banking blue themes, cards, tables, and print styles |
| `app.js` | Complete offline business logic, interlinked balances, and storage |
| `server.py` | Python Multi-User Backend Server (zero pip dependencies) |
| `Start_Server.bat` | Starts the backend server on port 8000 with console window |
| `Start_SBI_Kiosk_POS.bat` | 1-Click launcher in Chrome/Edge App Mode with auto-server |
| `Start_SBI_Kiosk_POS.vbs` | Silent launcher without command prompt window |
| `Create_Desktop_Shortcut.bat`| Creates the desktop icon on your Windows Desktop |
| `data/users.json` | Master user registry with securely hashed PINs |
| `data/users/<user>.json` | Isolated data file for each operator's ledger and vault |
| `USER_GUIDE.md` | This complete guide |
| `README.md` | Technical documentation and architecture |

---
*Developed for SBI Kiosk & BC Point Business Operators. For questions or modifications, all source files are modular and standard web standards (HTML5/CSS3/Vanilla JS).*
