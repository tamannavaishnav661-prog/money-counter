// ==========================================
// SBI BUSINESS CORRESPONDENT (BC POINT) POS KIOSK
// OFFICIAL WEB APPLICATION - SMART CSC TOOLS
// ==========================================

// 1. CURRENCY & NUMBER UTILITIES
const CurrencyUtil = {
  formatINR(val) {
    if (val === undefined || val === null || isNaN(val)) return '₹ 0.00';
    return '₹ ' + Number(val).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  },

  numberToWords(num) {
    if (!num || isNaN(num) || num === 0) return 'Zero Rupees Only';
    const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ',
      'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function inWords(n) {
      if (n < 20) return a[n];
      let dig = n % 10;
      return b[Math.floor(n / 10)] + (dig ? ' ' + a[dig] : '');
    }

    let n = Math.floor(num);
    let str = '';
    const cr = Math.floor(n / 10000000); n %= 10000000;
    const lk = Math.floor(n / 100000); n %= 100000;
    const th = Math.floor(n / 1000); n %= 1000;
    const hd = Math.floor(n / 100); n %= 100;

    if (cr > 0) str += inWords(cr) + 'Crore ';
    if (lk > 0) str += inWords(lk) + 'Lakh ';
    if (th > 0) str += inWords(th) + 'Thousand ';
    if (hd > 0) str += inWords(hd) + 'Hundred ';
    if (n > 0) {
      if (str !== '') str += 'and ';
      str += inWords(n);
    }
    return str.trim() + ' Rupees Only';
  },

  numberToHindi(num) {
    if (!num || isNaN(num) || num === 0) return 'शून्य रुपये मात्र';
    const units = ['', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', 'दस',
      'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस'];
    const tens = ['', '', 'बीस', 'तीस', 'चालीस', 'पचास', 'साठ', 'सत्तर', 'अस्सी', 'नब्बे'];

    let n = Math.floor(num);
    let parts = [];
    const cr = Math.floor(n / 10000000); n %= 10000000;
    const lk = Math.floor(n / 100000); n %= 100000;
    const th = Math.floor(n / 1000); n %= 1000;
    const hd = Math.floor(n / 100); n %= 100;

    if (cr > 0) parts.push(`${cr} करोड़`);
    if (lk > 0) parts.push(`${lk} लाख`);
    if (th > 0) parts.push(`${th} हज़ार`);
    if (hd > 0) parts.push(`${hd} सौ`);
    if (n > 0) {
      if (n < 20) parts.push(units[n]);
      else parts.push(`${tens[Math.floor(n / 10)]} ${units[n % 10]}`);
    }
    return parts.join(' ').trim() + ' रुपये मात्र';
  }
};

// 2. AUDIO SYNTHESIS
const AudioSynth = {
  ctx: null,
  soundEnabled: true,

  init() {
    try {
      window.AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    } catch (e) {
      this.soundEnabled = false;
    }
  },

  play(freq = 600, duration = 0.05, type = 'sine') {
    if (!this.soundEnabled) return;
    try {
      if (!this.ctx) this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {}
  },

  success() {
    this.play(523.25, 0.08, 'sine');
    setTimeout(() => this.play(659.25, 0.08, 'sine'), 80);
    setTimeout(() => this.play(783.99, 0.12, 'sine'), 160);
  },

  error() {
    this.play(200, 0.12, 'sawtooth');
    setTimeout(() => this.play(150, 0.18, 'sawtooth'), 120);
  }
};

// 3. TOAST MESSAGES
const Toast = {
  show(title, message, type = 'info') {
    const box = document.getElementById('toastBox');
    if (!box) return;
    const toast = document.createElement('div');
    toast.className = `toast-msg toast-${type}`;
    const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️';
    toast.innerHTML = `
      <div style="font-size:1.2rem;">${icon}</div>
      <div>
        <div style="font-weight:800; font-size:0.85rem; margin-bottom:2px;">${title}</div>
        <div style="font-size:0.75rem; color:#475569;">${message}</div>
      </div>
    `;
    box.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }
};

// 4. MULTI-USER PARTITIONED STORAGE & BACKEND ENGINE
const Storage = {
  KEYS: {
    SETTINGS: 'settings',
    IS_LOGGED_IN: 'sbi_kiosk_pos_logged_in',
    CURRENT_USER: 'sbi_kiosk_current_user',
    USERS_MASTER: 'sbi_users_master'
  },

  getCurrentUser() {
    try {
      return (localStorage.getItem(this.KEYS.CURRENT_USER) || 'operator').toLowerCase();
    } catch (e) {
      return 'operator';
    }
  },

  setCurrentUser(username) {
    try {
      localStorage.setItem(this.KEYS.CURRENT_USER, (username || 'operator').toLowerCase());
    } catch (e) {}
  },

  getUserKey(key) {
    const user = this.getCurrentUser();
    return `sbi_u_${user}_${key}`;
  },

  getUsersList() {
    try {
      const u = localStorage.getItem(this.KEYS.USERS_MASTER);
      if (u) return JSON.parse(u);
    } catch (e) {}
    const defaultUsers = {
      'operator': {
        username: 'operator',
        fullName: 'Main Operator',
        kioskName: 'Maa Vaishno Digital Seva & Bank CSP Point',
        mobile: '9876543210',
        branchName: 'Civil Lines Kanpur Branch (SBIN0000123)',
        koCode: 'KO3910842',
        pin: '1234',
        createdAt: '2026-11-24T18:00:00Z'
      }
    };
    try {
      localStorage.setItem(this.KEYS.USERS_MASTER, JSON.stringify(defaultUsers));
    } catch (e) {}
    return defaultUsers;
  },

  saveUsersList(users) {
    try {
      localStorage.setItem(this.KEYS.USERS_MASTER, JSON.stringify(users));
    } catch (e) {}
  },

  addUser(acc) {
    const users = this.getUsersList();
    const uname = acc.username.toLowerCase();
    users[uname] = acc;
    this.saveUsersList(users);

    // Initialize user's settings profile
    const userSettings = {
      kioskName: acc.kioskName || 'Digital Banking Point',
      koCode: acc.koCode || ('KO' + String(Date.now()).slice(-7)),
      operatorName: acc.fullName,
      branchName: acc.branchName || 'Civil Lines Branch',
      bcPartner: 'CSC e-Governance Services India Ltd.',
      operatorPin: acc.pin
    };
    this.saveSettings(userSettings);

    // Sync new account with backend server
    this.syncAccountToBackend(acc);
  },

  async syncAccountToBackend(acc) {
    if (window.location.protocol === 'file:') return;
    try {
      await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(acc)
      });
    } catch (e) {}
  },

  async syncUserDataToBackend() {
    if (window.location.protocol === 'file:') return;
    const user = this.getCurrentUser();
    const payload = {
      username: user,
      data: {
        cashOpening: this.getCashOpening(),
        bcWalletOpening: this.getBcWalletOpening(),
        bcWalletBal: this.getBcWalletBalance(),
        bankOpening: this.getBankOpening(),
        onlineWalletBal: this.getOnlineWalletBalance(),
        openingDenoms: this.getOpeningDenominations(),
        counterDenoms: this.getCounterDenominations(),
        bcTxns: this.getBcTransactions(),
        drawerLogs: this.getDrawerLogs(),
        onlineTxns: this.getOnlineTransactions(),
        walletTransfers: this.getWalletTransfers(),
        khataCustomers: this.getKhataCustomers(),
        khataEntries: this.getKhataEntries(),
        settings: this.getSettings()
      }
    };
    try {
      await fetch('/api/user/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (e) {}
  },

  async loadUserDataFromBackend(username) {
    if (window.location.protocol === 'file:') return;
    try {
      const resp = await fetch(`/api/user/data?username=${encodeURIComponent(username)}`);
      if (resp.ok) {
        const json = await resp.json();
        if (json.success && json.data) {
          const d = json.data;
          if (d.settings) localStorage.setItem(this.getUserKey('settings'), JSON.stringify(d.settings));
          if (d.cashOpening !== undefined) localStorage.setItem(this.getUserKey('cash_open'), d.cashOpening);
          if (d.bcWalletOpening !== undefined) localStorage.setItem(this.getUserKey('bc_wallet_opening'), d.bcWalletOpening);
          if (d.bcWalletBal !== undefined) localStorage.setItem(this.getUserKey('bc_wallet_bal'), d.bcWalletBal);
          if (d.bankOpening !== undefined) localStorage.setItem(this.getUserKey('bank_opening'), d.bankOpening);
          if (d.onlineWalletBal !== undefined) localStorage.setItem(this.getUserKey('online_wallet_bal'), d.onlineWalletBal);
          if (d.openingDenoms) localStorage.setItem(this.getUserKey('opening_denoms'), JSON.stringify(d.openingDenoms));
          if (d.counterDenoms) localStorage.setItem(this.getUserKey('counter_denoms'), JSON.stringify(d.counterDenoms));
          if (d.bcTxns) localStorage.setItem(this.getUserKey('bc_txns'), JSON.stringify(d.bcTxns));
          if (d.drawerLogs) localStorage.setItem(this.getUserKey('drawer_logs'), JSON.stringify(d.drawerLogs));
          if (d.onlineTxns) localStorage.setItem(this.getUserKey('online_txns'), JSON.stringify(d.onlineTxns));
          if (d.walletTransfers) localStorage.setItem(this.getUserKey('wallet_transfers'), JSON.stringify(d.walletTransfers));
          if (d.khataCustomers) localStorage.setItem(this.getUserKey('khata_customers'), JSON.stringify(d.khataCustomers));
          if (d.khataEntries) localStorage.setItem(this.getUserKey('khata_entries'), JSON.stringify(d.khataEntries));
        }
      }
    } catch (e) {}
  },

  getSettings() {
    try {
      const s = localStorage.getItem(this.getUserKey('settings'));
      if (s) return JSON.parse(s);
    } catch (e) {}
    const user = this.getCurrentUser();
    const users = this.getUsersList();
    const u = users[user] || users['operator'];
    return {
      kioskName: u ? u.kioskName : 'Maa Vaishno Digital Seva & Bank CSP Point',
      koCode: u ? u.koCode : 'KO3910842',
      operatorName: u ? u.fullName : 'Ramesh Kumar Verma',
      branchName: u ? u.branchName : 'Civil Lines Kanpur Branch (SBIN0000123)',
      bcPartner: 'CSC e-Governance Services India Ltd.',
      operatorPin: u ? u.pin : '1234'
    };
  },

  saveSettings(data) {
    try {
      localStorage.setItem(this.getUserKey('settings'), JSON.stringify(data));
      // update master user profile name/pin if changed
      const users = this.getUsersList();
      const u = this.getCurrentUser();
      if (users[u]) {
        if (data.operatorName) users[u].fullName = data.operatorName;
        if (data.kioskName) users[u].kioskName = data.kioskName;
        if (data.operatorPin) users[u].pin = data.operatorPin;
        this.saveUsersList(users);
      }
      this.syncUserDataToBackend();
    } catch (e) {}
  },

  isLoggedIn() {
    try {
      return localStorage.getItem(this.KEYS.IS_LOGGED_IN) === 'true';
    } catch (e) {
      return false;
    }
  },

  setLoggedIn(val) {
    try {
      localStorage.setItem(this.KEYS.IS_LOGGED_IN, val ? 'true' : 'false');
    } catch (e) {}
  },

  getCashOpening() {
    try {
      const v = localStorage.getItem(this.getUserKey('cash_open'));
      return v !== null ? (parseFloat(v) || 0) : 0;
    } catch (e) {
      return 0;
    }
  },

  saveCashOpening(amt) {
    localStorage.setItem(this.getUserKey('cash_open'), amt);
    this.syncUserDataToBackend();
  },

  getBcWalletOpening() {
    try {
      const v = localStorage.getItem(this.getUserKey('bc_wallet_opening'));
      return v !== null ? (parseFloat(v) || 0) : 0;
    } catch (e) {
      return 0;
    }
  },

  saveBcWalletOpening(amt) {
    localStorage.setItem(this.getUserKey('bc_wallet_opening'), amt);
    this.syncUserDataToBackend();
  },

  getBcWalletBalance() {
    try {
      const v = localStorage.getItem(this.getUserKey('bc_wallet_bal'));
      return v !== null ? (parseFloat(v) || 0) : 0;
    } catch (e) {
      return 0;
    }
  },

  saveBcWalletBalance(amt) {
    localStorage.setItem(this.getUserKey('bc_wallet_bal'), amt);
    this.syncUserDataToBackend();
  },

  getWalletTransfers() {
    try {
      const d = localStorage.getItem(this.getUserKey('wallet_transfers'));
      return d ? JSON.parse(d) : [];
    } catch (e) {
      return [];
    }
  },

  saveWalletTransfers(list) {
    localStorage.setItem(this.getUserKey('wallet_transfers'), JSON.stringify(list));
    this.syncUserDataToBackend();
  },

  addWalletTransfer(txn) {
    const list = this.getWalletTransfers();
    list.unshift(txn);
    this.saveWalletTransfers(list);
  },

  getOpeningDenominations() {
    try {
      const d = localStorage.getItem(this.getUserKey('opening_denoms'));
      return d ? JSON.parse(d) : { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 };
    } catch (e) {
      return { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 };
    }
  },

  saveOpeningDenominations(map) {
    localStorage.setItem(this.getUserKey('opening_denoms'), JSON.stringify(map));
    this.syncUserDataToBackend();
  },

  getCounterDenominations() {
    try {
      const d = localStorage.getItem(this.getUserKey('counter_denoms'));
      return d ? JSON.parse(d) : { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 };
    } catch (e) {
      return { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 };
    }
  },

  saveCounterDenominations(map) {
    try {
      localStorage.setItem(this.getUserKey('counter_denoms'), JSON.stringify(map));
      this.syncUserDataToBackend();
    } catch (e) {}
  },

  getOnlineWalletBalance() {
    try {
      const v = localStorage.getItem(this.getUserKey('online_wallet_bal'));
      return v !== null ? (parseFloat(v) || 0) : 0;
    } catch (e) {
      return 0;
    }
  },

  saveOnlineWalletBalance(amt) {
    localStorage.setItem(this.getUserKey('online_wallet_bal'), amt);
    this.syncUserDataToBackend();
  },

  getBankOpening() {
    try {
      const v = localStorage.getItem(this.getUserKey('bank_opening'));
      return v !== null ? (parseFloat(v) || 0) : 0;
    } catch (e) {
      return 0;
    }
  },

  saveBankOpening(amt) {
    localStorage.setItem(this.getUserKey('bank_opening'), amt);
    this.syncUserDataToBackend();
  },

  getDrawerLogs() {
    try {
      const d = localStorage.getItem(this.getUserKey('drawer_logs'));
      return d ? JSON.parse(d) : [];
    } catch (e) {
      return [];
    }
  },

  saveDrawerLogs(logs) {
    localStorage.setItem(this.getUserKey('drawer_logs'), JSON.stringify(logs));
    this.syncUserDataToBackend();
  },

  addDrawerLog(log) {
    const logs = this.getDrawerLogs();
    log.id = logs.length + 1;
    logs.push(log);
    this.saveDrawerLogs(logs);
  },

  getBcTransactions() {
    try {
      const t = localStorage.getItem(this.getUserKey('bc_txns'));
      return t ? JSON.parse(t) : [];
    } catch (e) {
      return [];
    }
  },

  saveBcTransactions(list) {
    localStorage.setItem(this.getUserKey('bc_txns'), JSON.stringify(list));
    this.syncUserDataToBackend();
  },

  addBcTransaction(txn) {
    const list = this.getBcTransactions();
    list.unshift(txn);
    this.saveBcTransactions(list);
  },

  getOnlineTransactions() {
    try {
      const t = localStorage.getItem(this.getUserKey('online_txns'));
      return t ? JSON.parse(t) : [];
    } catch (e) {
      return [];
    }
  },

  saveOnlineTransactions(list) {
    localStorage.setItem(this.getUserKey('online_txns'), JSON.stringify(list));
    this.syncUserDataToBackend();
  },

  addOnlineTransaction(txn) {
    const list = this.getOnlineTransactions();
    list.unshift(txn);
    this.saveOnlineTransactions(list);
  },

  getKhataCustomers() {
    try {
      const c = localStorage.getItem(this.getUserKey('khata_customers'));
      return c ? JSON.parse(c) : [];
    } catch (e) {
      return [];
    }
  },

  saveKhataCustomers(list) {
    localStorage.setItem(this.getUserKey('khata_customers'), JSON.stringify(list));
    this.syncUserDataToBackend();
  },

  addKhataCustomer(cust) {
    const list = this.getKhataCustomers();
    list.unshift(cust);
    this.saveKhataCustomers(list);
  },

  deleteKhataCustomer(id) {
    let list = this.getKhataCustomers();
    list = list.filter(c => c.id !== id);
    this.saveKhataCustomers(list);

    let entries = this.getKhataEntries();
    entries = entries.filter(e => e.customerId !== id);
    this.saveKhataEntries(entries);
  },

  getKhataEntries() {
    try {
      const e = localStorage.getItem(this.getUserKey('khata_entries'));
      return e ? JSON.parse(e) : [];
    } catch (e) {
      return [];
    }
  },

  saveKhataEntries(list) {
    localStorage.setItem(this.getUserKey('khata_entries'), JSON.stringify(list));
    this.syncUserDataToBackend();
  },

  addKhataEntry(entry) {
    const entries = this.getKhataEntries();
    entry.id = entries.length > 0 ? Math.max(...entries.map(x => x.id || 0)) + 1 : 101;
    entries.unshift(entry);
    this.saveKhataEntries(entries);
  },

  deleteKhataEntry(id) {
    let entries = this.getKhataEntries();
    entries = entries.filter(e => e.id !== id);
    this.saveKhataEntries(entries);
  },

  resetAllToZero() {
    this.saveCashOpening(0);
    this.saveBcWalletOpening(0);
    this.saveBcWalletBalance(0);
    this.saveBankOpening(0);
    this.saveOnlineWalletBalance(0);
    this.saveOpeningDenominations({ 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 });
    this.saveCounterDenominations({ 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 });
    this.saveBcTransactions([]);
    this.saveDrawerLogs([]);
    this.saveOnlineTransactions([]);
    this.saveWalletTransfers([]);
    this.saveKhataCustomers([]);
    this.saveKhataEntries([]);
  }
};

// 5. DENOMINATIONS DATA & HELPER
const DenomState = {
  opening:  { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 },
  withdraw: { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 },
  deposit:  { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 },
  counter:  { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 },
  manual:   { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 }
};

// Helper: decomposes any cash amount into note counts
function decomposeAmountToNotes(amt) {
  const denoms = [500, 200, 100, 50, 20, 10];
  const res = { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 };
  let rem = Math.floor(amt);
  for (const d of denoms) {
    if (rem >= d) {
      const count = Math.floor(rem / d);
      res[d] = count;
      rem %= d;
    }
  }
  return res;
}

function renderDenomMatrix(blockKey, recalcFnName) {
  const container = document.getElementById(`${blockKey}DenomContainer`);
  if (!container) return;

  const denoms = [500, 200, 100, 50, 20, 10];
  container.innerHTML = denoms.map(val => `
    <div class="denom-row" id="${blockKey}_row_${val}">
      <div style="display:flex; align-items:center; gap:10px;">
        <span class="denom-chip note-${val}">₹${val}</span>
        <span style="font-size:0.8rem; font-weight:700; color:#334155;">₹${val} Note</span>
      </div>
      <div class="denom-stepper-wrap">
        <button type="button" class="btn-stepper" onclick="App.stepDenom('${blockKey}', ${val}, -1, '${recalcFnName}')">−</button>
        <input type="number" min="0" class="input-count" id="${blockKey}_inp_${val}" value="0" placeholder="0" oninput="App.directDenomInput('${blockKey}', ${val}, this.value, '${recalcFnName}')">
        <button type="button" class="btn-stepper" onclick="App.stepDenom('${blockKey}', ${val}, 1, '${recalcFnName}')">+</button>
        <button type="button" class="date-pill-btn" style="padding:2px 8px; font-size:0.72rem;" onclick="App.stepDenom('${blockKey}', ${val}, 5, '${recalcFnName}')">+5</button>
        <button type="button" class="date-pill-btn" style="padding:2px 8px; font-size:0.72rem;" onclick="App.stepDenom('${blockKey}', ${val}, 10, '${recalcFnName}')">+10</button>
        <button type="button" class="date-pill-btn" style="padding:2px 8px; font-size:0.72rem;" onclick="App.stepDenom('${blockKey}', ${val}, 50, '${recalcFnName}')">+50</button>
        <button type="button" class="date-pill-btn" style="padding:2px 8px; font-size:0.72rem;" onclick="App.stepDenom('${blockKey}', ${val}, 100, '${recalcFnName}')">+100</button>
      </div>
      <div class="denom-subtotal" id="${blockKey}_sub_${val}">₹ 0.00</div>
    </div>
  `).join('');
}

// ==========================================
// 6. MAIN CONTROLLER
// ==========================================
const App = {
  currentTab: 'daily_register',
  registerFilter: {
    search: '',
    date: 'TODAY',
    service: 'ALL',
    bank: 'ALL'
  },
  onlineEngine: {
    mode: 'UPI_CASH_IN',
    channel: 'UPI',
    baseAmount: 0,
    fee: 0,
    gst: 0,
    totalDebit: 0
  },
  walletTransferMode: 'IN',

  // ==========================================
  // MULTI-USER AUTHENTICATION & LOGIN SYSTEM
  // ==========================================
  authMode: 'login',
  currentCaptcha: '',
  currentRegCaptcha: '',

  switchAuthMode(mode) {
    this.authMode = mode;
    const loginView = document.getElementById('authViewLogin');
    const regView = document.getElementById('authViewRegister');
    const tabLogin = document.getElementById('authTabBtnLogin');
    const tabReg = document.getElementById('authTabBtnRegister');

    if (mode === 'register') {
      if (loginView) loginView.style.display = 'none';
      if (regView) regView.style.display = 'block';
      if (tabLogin) tabLogin.classList.remove('active');
      if (tabReg) tabReg.classList.add('active');
      this.generateRegCaptcha();
      setTimeout(() => document.getElementById('regUsernameInp')?.focus(), 50);
    } else {
      if (loginView) loginView.style.display = 'block';
      if (regView) regView.style.display = 'none';
      if (tabLogin) tabLogin.classList.add('active');
      if (tabReg) tabReg.classList.remove('active');
      this.generateLoginCaptcha();
      setTimeout(() => document.getElementById('loginKoCodeInp')?.focus(), 50);
    }
  },

  generateLoginCaptcha() {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    this.currentCaptcha = code;
    const el = document.getElementById('loginCaptchaText');
    if (el) el.innerText = code;
    const inp = document.getElementById('loginCaptchaInp');
    if (inp) inp.value = '';
  },

  generateRegCaptcha() {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    this.currentRegCaptcha = code;
    const el = document.getElementById('regCaptchaText');
    if (el) el.innerText = code;
    const inp = document.getElementById('regCaptchaInp');
    if (inp) inp.value = '';
  },

  togglePasswordVisibility(fieldId = 'loginPasswordInp', btn = null) {
    const inp = document.getElementById(fieldId);
    if (!inp) return;
    if (inp.type === 'password') {
      inp.type = 'text';
      if (btn) btn.innerText = '🙈';
    } else {
      inp.type = 'password';
      if (btn) btn.innerText = '👁️';
    }
  },

  initLoginSystem() {
    this.generateLoginCaptcha();
    this.generateRegCaptcha();
    const koInp = document.getElementById('loginKoCodeInp');
    if (koInp) koInp.value = '';

    // ALWAYS show Login Screen on startup
    this.showLoginScreen();
  },

  showAppScreen() {
    const loginView = document.getElementById('kioskLoginView');
    const appWrapper = document.getElementById('kioskAppWrapper');
    if (loginView) loginView.style.display = 'none';
    if (appWrapper) appWrapper.style.display = 'block';
  },

  showLoginScreen() {
    const loginView = document.getElementById('kioskLoginView');
    const appWrapper = document.getElementById('kioskAppWrapper');
    if (loginView) loginView.style.display = 'flex';
    if (appWrapper) appWrapper.style.display = 'none';
    this.switchAuthMode('login');
    const koInp = document.getElementById('loginKoCodeInp');
    if (koInp) koInp.value = '';
    const pwdInp = document.getElementById('loginPasswordInp');
    if (pwdInp) pwdInp.value = '';
  },

  async submitRegister(e) {
    if (e) e.preventDefault();
    const username = document.getElementById('regUsernameInp')?.value.trim().toLowerCase() || '';
    const kioskName = document.getElementById('regKioskNameInp')?.value.trim() || '';
    const pin = document.getElementById('regPinInp')?.value.trim() || '';
    const pinConfirm = document.getElementById('regPinConfirmInp')?.value.trim() || '';
    const capVal = document.getElementById('regCaptchaInp')?.value.trim().toUpperCase() || '';

    if (!username || username.length < 2) {
      AudioSynth.error();
      Toast.show('Invalid Username', 'Username must be at least 2 characters', 'warning');
      document.getElementById('regUsernameInp')?.focus();
      return;
    }

    if (!pin || pin.length < 4) {
      AudioSynth.error();
      Toast.show('Invalid PIN', 'Please create a 4-digit PIN', 'warning');
      document.getElementById('regPinInp')?.focus();
      return;
    }

    if (pin !== pinConfirm) {
      AudioSynth.error();
      Toast.show('PIN Mismatch', 'PIN and Confirm PIN do not match', 'error');
      document.getElementById('regPinConfirmInp')?.focus();
      return;
    }

    if (!capVal || capVal !== this.currentRegCaptcha) {
      AudioSynth.error();
      Toast.show('Invalid Captcha', 'Security captcha code does not match. New captcha generated.', 'error');
      this.generateRegCaptcha();
      document.getElementById('regCaptchaInp')?.focus();
      return;
    }

    const existingUsers = Storage.getUsersList();
    if (existingUsers[username]) {
      AudioSynth.error();
      Toast.show('User Exists', `Username '${username}' is already taken. Please choose another username.`, 'error');
      document.getElementById('regUsernameInp')?.focus();
      return;
    }

    const displayName = username.charAt(0).toUpperCase() + username.slice(1);
    const shopName = kioskName || (displayName + ' Banking Point');
    const autoKoCode = 'KO' + String(Date.now()).slice(-7);

    // Register Account
    const newAcc = {
      username: username,
      fullName: displayName,
      kioskName: shopName,
      mobile: '',
      branchName: 'Civil Lines Branch',
      koCode: autoKoCode,
      pin: pin,
      createdAt: new Date().toISOString()
    };

    Storage.addUser(newAcc);
    Storage.setCurrentUser(username);
    Storage.resetAllToZero();
    Storage.setLoggedIn(true);

    AudioSynth.success();
    Toast.show('Account Created', `Welcome, ${displayName}! Your isolated counter is ready.`, 'success');

    this.showAppScreen();
    this.refreshAllModulesForUser();
  },

  async submitLogin(e) {
    if (e) e.preventDefault();
    const koVal = document.getElementById('loginKoCodeInp')?.value.trim().toLowerCase() || '';
    const pwdVal = document.getElementById('loginPasswordInp')?.value.trim() || '';
    const capVal = document.getElementById('loginCaptchaInp')?.value.trim().toUpperCase() || '';

    if (!koVal) {
      AudioSynth.error();
      Toast.show('Missing Username', 'Please enter your Username', 'warning');
      document.getElementById('loginKoCodeInp')?.focus();
      return;
    }

    if (!pwdVal) {
      AudioSynth.error();
      Toast.show('Missing PIN', 'Please enter your Operator PIN or Password', 'warning');
      document.getElementById('loginPasswordInp')?.focus();
      return;
    }

    if (!capVal || capVal !== this.currentCaptcha) {
      AudioSynth.error();
      Toast.show('Invalid Captcha', 'Security captcha code does not match. New captcha generated.', 'error');
      this.generateLoginCaptcha();
      document.getElementById('loginCaptchaInp')?.focus();
      return;
    }

    const users = Storage.getUsersList();
    let matchedUser = users[koVal];

    if (!matchedUser) {
      for (const u of Object.values(users)) {
        if (u.koCode && u.koCode.toLowerCase() === koVal) {
          matchedUser = u;
          break;
        }
      }
    }

    let isValid = false;
    if (matchedUser) {
      isValid = (pwdVal === matchedUser.pin) || (koVal === 'operator' && (pwdVal === '1234' || pwdVal === 'admin123'));
    } else if (koVal === 'operator' && (pwdVal === '1234' || pwdVal === 'admin123')) {
      matchedUser = users['operator'];
      isValid = true;
    }

    if (!isValid) {
      AudioSynth.error();
      Toast.show('Authentication Failed', 'Invalid Username or PIN / Password.', 'error');
      this.generateLoginCaptcha();
      const pwdInp = document.getElementById('loginPasswordInp');
      if (pwdInp) {
        pwdInp.value = '';
        pwdInp.focus();
      }
      return;
    }

    const activeUsername = matchedUser ? matchedUser.username : 'operator';
    Storage.setCurrentUser(activeUsername);
    Storage.setLoggedIn(true);

    // Try sync from backend if server is active
    await Storage.loadUserDataFromBackend(activeUsername);

    AudioSynth.success();
    this.showAppScreen();
    this.refreshAllModulesForUser();
    Toast.show('Login Successful', `Welcome, ${matchedUser.fullName || activeUsername}!`, 'success');
  },

  logout() {
    AudioSynth.play(400, 0.08);
    Storage.setLoggedIn(false);
    this.showLoginScreen();
    Toast.show('Session Ended', 'Operator logged out securely. Terminal locked.', 'info');
  },

  openHelpdeskModal() {
    AudioSynth.play(600, 0.03);
    const m = document.getElementById('loginHelpModal');
    if (m) m.classList.add('show');
  },

  closeHelpdeskModal() {
    AudioSynth.play(450, 0.03);
    const m = document.getElementById('loginHelpModal');
    if (m) m.classList.remove('show');
  },

  refreshAllModulesForUser() {
    const s = Storage.getSettings();
    const user = Storage.getCurrentUser();

    // Update active operator in header
    const userBadge = document.getElementById('headerActiveUserDisplay');
    if (userBadge) userBadge.innerText = `${s.operatorName || user}`;

    const kioskHeading = document.getElementById('kioskNameHeading');
    if (kioskHeading) kioskHeading.innerText = s.kioskName;

    // Sync input defaults
    const bcInp = document.getElementById('inpBcWalletBal');
    if (bcInp) bcInp.value = Storage.getBcWalletOpening() || 0;
    const cashInp = document.getElementById('inpCashOpeningBal');
    if (cashInp) cashInp.value = Storage.getCashOpening() || 0;
    const bankInp = document.getElementById('inpBankOpeningBal');
    if (bankInp) bankInp.value = Storage.getBankOpening() || 0;

    // Reset and load denomination counters for this user
    const savedCounter = Storage.getCounterDenominations();
    for (const [d, count] of Object.entries(savedCounter)) {
      DenomState.counter[d] = count;
      const inp = document.getElementById(`counter_inp_${d}`);
      if (inp) inp.value = count;
    }
    this.recalcNoteCounter();

    // Recalculate balances & re-render all modules
    this.updateHeaderBalances();
    this.renderDailyRegister();
    this.recalculateOnlineEngine();
    this.renderOnlineTransactions();
    this.recalculateDayTally();
    this.renderDrawerLedger();
    this.renderDenomSummaryTable();
    this.renderKhataBook();
  },

  init() {
    AudioSynth.init();

    // Auto-wipe demo data so all opening/closing details start at 0
    if (localStorage.getItem('sbi_kiosk_fresh_zero_v5') !== 'true') {
      Storage.resetAllToZero();
      localStorage.setItem('sbi_kiosk_fresh_zero_v5', 'true');
    }

    this.startClock();
    this.loadHeaderSettings();

    // Render interactive denomination matrices
    renderDenomMatrix('opening', 'recalcOpeningCash');
    renderDenomMatrix('withdraw', 'recalcWithdrawal');
    renderDenomMatrix('deposit', 'recalcDeposit');
    renderDenomMatrix('counter', 'recalcNoteCounter');
    renderDenomMatrix('manual', 'recalcManualCash');

    // Restore saved opening denominations
    const savedOpening = Storage.getOpeningDenominations();
    if (savedOpening) {
      for (const [d, count] of Object.entries(savedOpening)) {
        DenomState.opening[d] = count;
        const inp = document.getElementById(`opening_inp_${d}`);
        if (inp) inp.value = count;
      }
    }
    let openTotal = 0;
    for (const [d, count] of Object.entries(DenomState.opening)) {
      openTotal += parseInt(d, 10) * count;
    }
    const currentCashOpening = Storage.getCashOpening();
    if (openTotal === 0 && currentCashOpening > 0) {
      const decomp = decomposeAmountToNotes(currentCashOpening);
      for (const [d, count] of Object.entries(decomp)) {
        DenomState.opening[d] = count;
        const inp = document.getElementById(`opening_inp_${d}`);
        if (inp) inp.value = count;
      }
      Storage.saveOpeningDenominations(decomp);
    }
    this.recalcOpeningCash();

    // Restore saved note counter counts
    const savedCounter = Storage.getCounterDenominations();
    if (savedCounter) {
      for (const [d, count] of Object.entries(savedCounter)) {
        DenomState.counter[d] = count;
        const inp = document.getElementById(`counter_inp_${d}`);
        if (inp) inp.value = count;
      }
    }
    this.recalcNoteCounter();

    // Populate balances & calculations
    this.updateHeaderBalances();
    this.renderDailyRegister();
    this.recalculateOnlineEngine();
    this.renderOnlineTransactions();
    this.recalculateDayTally();
    this.renderDrawerLedger();
    this.renderDenomSummaryTable();
    this.renderKhataBook();
    this.initLoginSystem();
    this.initKeyboardShortcuts();

    // Sync input defaults
    const bcInp = document.getElementById('inpBcWalletBal');
    if (bcInp) bcInp.value = Storage.getBcWalletOpening();
    const cashInp = document.getElementById('inpCashOpeningBal');
    if (cashInp) cashInp.value = Storage.getCashOpening();
    const bankInp = document.getElementById('inpBankOpeningBal');
    if (bankInp) bankInp.value = Storage.getBankOpening();
  },

  formatDenomsText(denoms) {
    if (!denoms) return '-';
    const parts = [];
    for (const [d, count] of Object.entries(denoms)) {
      if (count > 0) {
        const plural = count === 1 ? 'Note' : 'Notes';
        parts.push(`${count} ${plural} of ₹${d}`);
      }
    }
    return parts.length > 0 ? parts.join(', ') : '-';
  },

  formatDenomsHTML(denoms) {
    if (!denoms) return '<span style="color:#94a3b8;">-</span>';
    const parts = [];
    for (const [d, count] of Object.entries(denoms)) {
      if (count > 0) {
        const plural = count === 1 ? 'Note' : 'Notes';
        parts.push(`<span class="note-pill-tag note-${d}"><strong>${count}</strong> ${plural} of ₹${d}</span>`);
      }
    }
    return parts.length > 0 ? parts.join(' ') : '<span style="color:#94a3b8;">-</span>';
  },

  startClock() {
    // Clock in header removed as requested
  },

  loadHeaderSettings() {
    const s = Storage.getSettings();
    const kioskEl = document.getElementById('kioskNameHeading');
    if (kioskEl) kioskEl.innerText = s.kioskName;
  },

  openSettingsModal() {
    AudioSynth.play(500, 0.04);
    const s = Storage.getSettings();
    document.getElementById('setKioskName').value = s.kioskName;
    document.getElementById('setKoCode').value = s.koCode;
    document.getElementById('setOperatorName').value = s.operatorName;
    document.getElementById('setBranchName').value = s.branchName;
    document.getElementById('setBcPartner').value = s.bcPartner;
    const pinInp = document.getElementById('setOperatorPin');
    if (pinInp) pinInp.value = s.operatorPin || '1234';
    document.getElementById('settingsModal').classList.add('show');
  },

  closeSettingsModal() {
    AudioSynth.play(400, 0.04);
    document.getElementById('settingsModal').classList.remove('show');
  },

  saveSettings() {
    const data = {
      kioskName: document.getElementById('setKioskName').value.trim() || 'Maa Vaishno Digital Seva & Bank CSP Point',
      koCode: document.getElementById('setKoCode').value.trim() || 'KO3910842',
      operatorName: document.getElementById('setOperatorName').value.trim() || 'Ramesh Kumar Verma',
      branchName: document.getElementById('setBranchName').value.trim() || 'Civil Lines Kanpur Branch (SBIN0000123)',
      bcPartner: document.getElementById('setBcPartner').value.trim() || 'CSC e-Governance Services India Ltd.',
      operatorPin: document.getElementById('setOperatorPin')?.value.trim() || '1234'
    };
    Storage.saveSettings(data);
    this.loadHeaderSettings();
    const koInp = document.getElementById('loginKoCodeInp');
    if (koInp) koInp.value = s.koCode;

    const helpKo = document.getElementById('helpKoDisplay');
    if (helpKo) helpKo.innerText = s.koCode;
    this.closeSettingsModal();
    AudioSynth.success();
    Toast.show('Settings Saved', 'Kiosk profile updated successfully!', 'success');
  },

  switchTab(tabId, btn) {
    AudioSynth.play(600, 0.04);
    this.currentTab = tabId;
    document.querySelectorAll('.nav-tab-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    document.querySelectorAll('.kiosk-view-section').forEach(v => v.classList.remove('active-view'));
    const target = document.getElementById(`view_${tabId}`);
    if (target) target.classList.add('active-view');

    this.updateHeaderBalances();

    if (tabId === 'daily_register') {
      this.renderDailyRegister();
    } else if (tabId === 'online_money') {
      this.recalculateOnlineEngine();
      this.renderOnlineTransactions();
    } else if (tabId === 'day_open_close') {
      this.recalculateDayTally();
    } else if (tabId === 'note_counter') {
      this.renderDenomSummaryTable();
      this.renderDrawerLedger();
    } else if (tabId === 'khatabook') {
      this.renderKhataBook();
    }
  },

  // Calculate live interlinked balances
  updateHeaderBalances() {
    const cashOpening = Storage.getCashOpening();
    const bcWalletOpening = Storage.getBcWalletOpening();
    const bankOpening = Storage.getBankOpening();
    const today = new Date().toISOString().split('T')[0];
    const txns = Storage.getBcTransactions().filter(t => t.date === today);

    let depositsToday = 0;
    let withdrawalsToday = 0;

    txns.forEach(t => {
      depositsToday += (t.cr || 0);
      withdrawalsToday += (t.dr || 0);
    });

    // Manual drawer cash inflows
    const drawerLogs = Storage.getDrawerLogs().filter(l => !l.date || l.date === today || l.date.startsWith(today));
    let manualCashIn = 0;
    drawerLogs.forEach(l => {
      if (l.type === 'MANUAL_CASH_IN') manualCashIn += (l.cr || 0);
    });

    // BC Wallet Transfers (Move cash between Cash In Hand drawer and BC Wallet)
    const walletTransfers = Storage.getWalletTransfers().filter(t => !t.date || t.date === today || t.date.startsWith(today));
    let walletCashIn = 0;  // moved from drawer to wallet
    let walletCashOut = 0; // moved from wallet to drawer
    walletTransfers.forEach(wt => {
      if (wt.type === 'IN') walletCashIn += (wt.amount || 0);
      else if (wt.type === 'OUT') walletCashOut += (wt.amount || 0);
    });

    // INTERLINKED CALCULATION:
    // - Cash Withdrawal: Cash in Hand decreases (-dr), BC Wallet increases (+dr)
    // - Cash Deposit: Cash in Hand increases (+cr), BC Wallet decreases (-cr)
    // - BC Wallet Cash In: Cash in Hand decreases (-walletCashIn), BC Wallet increases (+walletCashIn)
    // - BC Wallet Cash Out: BC Wallet decreases (-walletCashOut), Cash in Hand increases (+walletCashOut)
    const currentCashInHand = cashOpening + depositsToday - withdrawalsToday + manualCashIn - walletCashIn + walletCashOut;
    const currentBcWallet = bcWalletOpening - depositsToday + withdrawalsToday + walletCashIn - walletCashOut;

    Storage.saveBcWalletBalance(currentBcWallet);

    // Bank Account Balance = Bank Opening Balance + (UPI Cash Out QR Inflow) - (UPI Cash In Outflow)
    const onlineTxns = Storage.getOnlineTransactions().filter(t => t.date === today);
    let bankNetFlow = 0;
    onlineTxns.forEach(t => {
      if (t.mode === 'UPI_CASH_OUT' || (t.service && t.service.includes('Cash Out'))) {
        bankNetFlow += (t.baseAmount || t.totalPaid);
      } else {
        bankNetFlow -= (t.baseAmount || t.totalPaid);
      }
    });
    const currentBankBalance = bankOpening + bankNetFlow;

    const elCash = document.getElementById('headerCashInHandDisplay');
    if (elCash) elCash.innerText = CurrencyUtil.formatINR(currentCashInHand);

    const elBc = document.getElementById('headerBcWalletDisplay');
    if (elBc) elBc.innerText = CurrencyUtil.formatINR(currentBcWallet);

    const elBank = document.getElementById('headerBankAccountDisplay');
    if (elBank) elBank.innerText = CurrencyUtil.formatINR(currentBankBalance);

    const dispLiveBc = document.getElementById('dispLiveBcWallet');
    if (dispLiveBc) dispLiveBc.innerText = CurrencyUtil.formatINR(currentBcWallet);

    const expCounterDisp = document.getElementById('counterExpectedCashDisp');
    if (expCounterDisp) expCounterDisp.innerText = CurrencyUtil.formatINR(currentCashInHand);

    return {
      currentCashInHand,
      currentBcWallet,
      bcWallet: currentBcWallet,
      currentBankBalance,
      bankOpening,
      bankNetFlow,
      depositsToday,
      withdrawalsToday,
      cashOpening,
      bcWalletOpening,
      manualCashIn,
      walletCashIn,
      walletCashOut
    };
  },

  saveBcWalletBalance() {
    const val = parseFloat(document.getElementById('inpBcWalletBal').value);
    if (isNaN(val) || val < 0) {
      AudioSynth.error();
      Toast.show('Invalid Amount', 'Please enter a valid BC wallet balance', 'error');
      return;
    }
    Storage.saveBcWalletOpening(val);
    this.updateHeaderBalances();
    this.recalculateDayTally();
    this.renderDenomSummaryTable();
    AudioSynth.success();
    Toast.show('Wallet Opening Saved', `BC Wallet Opening Balance: ${CurrencyUtil.formatINR(val)}`, 'success');
  },

  saveCashOpeningBalance() {
    let openingSum = 0;
    for (const [d, count] of Object.entries(DenomState.opening)) {
      openingSum += (parseInt(d, 10) * count);
    }

    const cashInp = document.getElementById('inpCashOpeningBal');
    let val = cashInp ? parseFloat(cashInp.value) : NaN;
    if (isNaN(val) || val < 0) {
      val = openingSum;
    }

    let finalOpeningDenoms = { ...DenomState.opening };
    if (openingSum === 0 && val > 0) {
      finalOpeningDenoms = decomposeAmountToNotes(val);
      for (const [d, count] of Object.entries(finalOpeningDenoms)) {
        DenomState.opening[d] = count;
        const inp = document.getElementById(`opening_inp_${d}`);
        if (inp) inp.value = count;
      }
    } else if (val !== openingSum && val > 0 && openingSum > 0) {
      finalOpeningDenoms = decomposeAmountToNotes(val);
      for (const [d, count] of Object.entries(finalOpeningDenoms)) {
        DenomState.opening[d] = count;
        const inp = document.getElementById(`opening_inp_${d}`);
        if (inp) inp.value = count;
      }
    } else if (openingSum > 0) {
      val = openingSum;
      if (cashInp) cashInp.value = val;
    }

    Storage.saveCashOpening(val);
    Storage.saveOpeningDenominations(finalOpeningDenoms);

    const balInfo = this.updateHeaderBalances();
    this.recalculateDayTally();

    const now = new Date();
    Storage.addDrawerLog({
      id: Date.now(),
      time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).toLowerCase(),
      date: now.toISOString().split('T')[0],
      type: 'OPENING_CASH',
      badgeClass: 'badge-drawer-open',
      badgeText: '🌅 Opening Cash',
      desc: `Cash Drawer Morning Opening Balance Set`,
      denominations: finalOpeningDenoms,
      denomsText: this.formatDenomsText(finalOpeningDenoms),
      cr: val,
      dr: 0,
      balance: balInfo.currentCashInHand
    });
    this.renderDrawerLedger();
    this.renderDenomSummaryTable();

    this.updateOpeningPreview(val, finalOpeningDenoms);

    AudioSynth.success();
    Toast.show('Cash Opening Saved', `Morning cash opening set to ${CurrencyUtil.formatINR(val)} with note breakdown!`, 'success');
  },

  openOpeningCashModal() {
    AudioSynth.play(550, 0.04);
    const m = document.getElementById('openingCashModal');
    if (!m) return;
    for (const [d, count] of Object.entries(DenomState.opening)) {
      const inp = document.getElementById(`opening_inp_${d}`);
      if (inp) inp.value = count;
    }
    this.recalcOpeningCash();
    m.classList.add('show');
  },

  closeOpeningCashModal() {
    AudioSynth.play(400, 0.04);
    const m = document.getElementById('openingCashModal');
    if (m) m.classList.remove('show');
  },

  saveOpeningCashFromModal() {
    this.saveCashOpeningBalance();
    this.closeOpeningCashModal();
  },

  updateOpeningPreview(total, denoms) {
    const preview = document.getElementById('openingNotesSummaryPreview');
    if (!preview) return;
    let pieces = 0;
    const parts = [];
    const map = denoms || DenomState.opening;
    for (const [d, count] of Object.entries(map)) {
      pieces += count;
      if (count > 0) parts.push(`₹${d}: ${count}`);
    }
    const breakdownStr = parts.length > 0 ? parts.join(' | ') : 'No notes entered';
    preview.innerHTML = `<strong>${pieces} Notes Total (${CurrencyUtil.formatINR(total)})</strong>: <span style="font-weight:600; color:#334155;">${breakdownStr}</span>`;
  },

  recalcOpeningCash() {
    let total = 0;
    let pieces = 0;
    for (const [d, count] of Object.entries(DenomState.opening)) {
      const denom = parseInt(d, 10);
      const sub = count * denom;
      total += sub;
      pieces += count;

      const subEl = document.getElementById(`opening_sub_${denom}`);
      const rowEl = document.getElementById(`opening_row_${denom}`);
      if (subEl) subEl.innerText = CurrencyUtil.formatINR(sub);
      if (rowEl) {
        if (count > 0) rowEl.classList.add('has-count');
        else rowEl.classList.remove('has-count');
      }
    }

    const cashInp = document.getElementById('inpCashOpeningBal');
    if (cashInp) cashInp.value = total;

    const modalDispTotal = document.getElementById('modalOpeningCashTotalDisp');
    if (modalDispTotal) modalDispTotal.innerText = CurrencyUtil.formatINR(total);
    const modalDispPcs = document.getElementById('modalOpeningCashPieces');
    if (modalDispPcs) modalDispPcs.innerText = `${pieces} Notes Total`;
    const modalWordsEn = document.getElementById('modalOpeningWordsEn');
    if (modalWordsEn) modalWordsEn.innerText = CurrencyUtil.numberToWords(total);

    Storage.saveOpeningDenominations(DenomState.opening);
    Storage.saveCashOpening(total);

    this.updateOpeningPreview(total, DenomState.opening);
    this.updateHeaderBalances();
    this.recalculateDayTally();
    this.renderDenomSummaryTable();
  },

  saveBankOpeningBalance() {
    const inp = document.getElementById('inpBankOpeningBal');
    const val = inp ? parseFloat(inp.value) : NaN;
    if (isNaN(val) || val < 0) {
      AudioSynth.error();
      Toast.show('Invalid Amount', 'Please enter a valid bank opening balance', 'error');
      return;
    }
    Storage.saveBankOpening(val);
    this.updateHeaderBalances();
    this.renderOnlineTransactions();
    AudioSynth.success();
    Toast.show('Bank Opening Saved', `Bank Account Opening: ${CurrencyUtil.formatINR(val)}`, 'success');
  },

  openBankOpeningModal() {
    AudioSynth.play(550, 0.04);
    const m = document.getElementById('bankOpeningModal');
    const inp = document.getElementById('modalInpBankOpening');
    if (inp) inp.value = Storage.getBankOpening();
    if (m) m.classList.add('show');
  },

  closeBankOpeningModal() {
    AudioSynth.play(400, 0.04);
    const m = document.getElementById('bankOpeningModal');
    if (m) m.classList.remove('show');
  },

  saveBankOpeningFromModal() {
    const inp = document.getElementById('modalInpBankOpening');
    const val = inp ? parseFloat(inp.value) : NaN;
    if (isNaN(val) || val < 0) {
      AudioSynth.error();
      Toast.show('Invalid Amount', 'Please enter a valid bank opening balance', 'error');
      return;
    }
    Storage.saveBankOpening(val);
    const inpPage = document.getElementById('inpBankOpeningBal');
    if (inpPage) inpPage.value = val;
    this.updateHeaderBalances();
    this.renderOnlineTransactions();
    this.closeBankOpeningModal();
    AudioSynth.success();
    Toast.show('Bank Opening Updated', `Bank Account Opening: ${CurrencyUtil.formatINR(val)}`, 'success');
  },

  stepDenom(blockKey, val, delta, recalcFn) {
    AudioSynth.play(750, 0.03);
    const map = DenomState[blockKey];
    let count = (map[val] || 0) + delta;
    if (count < 0) count = 0;
    map[val] = count;
    const inp = document.getElementById(`${blockKey}_inp_${val}`);
    if (inp) inp.value = count;
    if (blockKey === 'counter') {
      Storage.saveCounterDenominations(DenomState.counter);
    } else if (blockKey === 'opening') {
      Storage.saveOpeningDenominations(DenomState.opening);
    }
    if (typeof this[recalcFn] === 'function') {
      this[recalcFn]();
    }
  },

  directDenomInput(blockKey, val, inputVal, recalcFn) {
    let count = parseInt(inputVal, 10);
    if (isNaN(count) || count < 0) count = 0;
    DenomState[blockKey][val] = count;
    if (blockKey === 'counter') {
      Storage.saveCounterDenominations(DenomState.counter);
    } else if (blockKey === 'opening') {
      Storage.saveOpeningDenominations(DenomState.opening);
    }
    if (typeof this[recalcFn] === 'function') {
      this[recalcFn]();
    }
  },

  recalcManualCash() {
    let total = 0;
    let pieces = 0;
    for (const [d, count] of Object.entries(DenomState.manual)) {
      const denom = parseInt(d, 10);
      const sub = count * denom;
      total += sub;
      pieces += count;

      const subEl = document.getElementById(`manual_sub_${denom}`);
      const rowEl = document.getElementById(`manual_row_${denom}`);
      if (subEl) subEl.innerText = CurrencyUtil.formatINR(sub);
      if (rowEl) {
        if (count > 0) rowEl.classList.add('has-count');
        else rowEl.classList.remove('has-count');
      }
    }
    const inpAmt = document.getElementById('modalManualCashAmt');
    if (inpAmt) inpAmt.value = total > 0 ? total : '';
    const dispPcs = document.getElementById('modalManualCashPieces');
    if (dispPcs) dispPcs.innerText = `${pieces} Notes Total`;
    const dispTotal = document.getElementById('modalManualCashTotalDisp');
    if (dispTotal) dispTotal.innerText = CurrencyUtil.formatINR(total);
  },

  resetDenominations(blockKey) {
    AudioSynth.play(400, 0.06);
    const map = DenomState[blockKey];
    for (const d in map) {
      map[d] = 0;
      const inp = document.getElementById(`${blockKey}_inp_${d}`);
      if (inp) inp.value = 0;
    }
    if (blockKey === 'counter') {
      Storage.saveCounterDenominations({ 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 });
    }
    if (blockKey === 'withdraw') this.recalcWithdrawal();
    else if (blockKey === 'deposit') this.recalcDeposit();
    else if (blockKey === 'counter') this.recalcNoteCounter();
    else if (blockKey === 'manual') this.recalcManualCash();
  },

  // ==========================================
  // DATA BACKUP, RESTORE & SYSTEM RESET
  // ==========================================
  exportFullBackup() {
    AudioSynth.play(650, 0.05);
    const backupData = {
      app: 'SBI_Kiosk_BC_POS',
      version: '4.2',
      exportedAt: new Date().toISOString(),
      keys: {}
    };
    for (const [name, key] of Object.entries(Storage.KEYS)) {
      backupData.keys[key] = localStorage.getItem(key);
    }
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const filename = `SBI_Kiosk_POS_Backup_${dateStr}.json`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    AudioSynth.success();
    Toast.show('Backup Downloaded', `Full shop data backup saved as ${filename}`, 'success');
  },

  importBackup(fileInput) {
    const file = fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (!data.keys) {
          throw new Error('Invalid backup file format');
        }
        for (const [key, value] of Object.entries(data.keys)) {
          if (value !== null && value !== undefined) {
            localStorage.setItem(key, value);
          }
        }
        AudioSynth.success();
        Toast.show('Data Restored Successfully', 'All transactions, customer khata, and settings restored! Reloading...', 'success');
        setTimeout(() => window.location.reload(), 1200);
      } catch (err) {
        AudioSynth.error();
        Toast.show('Restore Failed', 'Corrupt or invalid backup file: ' + err.message, 'error');
      }
    };
    reader.readAsText(file);
  },

  resetToFresh() {
    AudioSynth.play(400, 0.08);
    const confirmed = confirm('⚠️ Start Fresh for Real Business?\n\nThis will clear sample/demo transactions, ledger logs, and reset customer balances so you can start recording real customer transactions from Day 1.\n\nYour shop name, KO code, and login PIN will be preserved.\n\nDo you wish to proceed?');
    if (!confirmed) return;

    localStorage.removeItem(Storage.KEYS.BC_TXNS);
    localStorage.removeItem(Storage.KEYS.DRAWER_LOGS);
    localStorage.removeItem(Storage.KEYS.ONLINE_TXNS);
    localStorage.removeItem(Storage.KEYS.WALLET_TRANSFERS);
    localStorage.removeItem(Storage.KEYS.KHATABOOK_ENTRIES);
    localStorage.setItem(Storage.KEYS.CASH_OPENING, '0');
    localStorage.setItem(Storage.KEYS.BC_WALLET_BAL, '0');
    localStorage.setItem(Storage.KEYS.BC_WALLET_OPENING, '0');
    localStorage.setItem(Storage.KEYS.BANK_OPENING, '0');
    localStorage.setItem(Storage.KEYS.OPENING_DENOMS, JSON.stringify({ 500:0, 200:0, 100:0, 50:0, 20:0, 10:0 }));
    localStorage.setItem(Storage.KEYS.COUNTER_DENOMS, JSON.stringify({ 500:0, 200:0, 100:0, 50:0, 20:0, 10:0 }));

    AudioSynth.success();
    Toast.show('Fresh Business Ready', 'Demo transactions cleared. Please set your Morning Opening Cash to begin!', 'success');
    setTimeout(() => window.location.reload(), 1200);
  },

  initKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      // Escape closes any active modal
      if (e.key === 'Escape') {
        const openModal = document.querySelector('.modal-backdrop-wrap.show, .modal-backdrop-overlay.show');
        if (openModal) {
          openModal.classList.remove('show');
          AudioSynth.play(400, 0.03);
          return;
        }
      }

      // Alt+L or F10: Logout / Lock
      if ((e.altKey && (e.key === 'l' || e.key === 'L')) || e.key === 'F10') {
        e.preventDefault();
        this.logout();
        return;
      }

      // Alt + Number navigation
      if (e.altKey && ['1','2','3','4','5','6','7'].includes(e.key)) {
        e.preventDefault();
        const tabMap = {
          '1': 'cash_withdrawal',
          '2': 'cash_deposit',
          '3': 'note_counter',
          '4': 'daily_register',
          '5': 'online_money',
          '6': 'day_open_close',
          '7': 'khatabook'
        };
        const targetTab = tabMap[e.key];
        if (targetTab) {
          this.switchTab(targetTab);
        }
      }
    });
  },

  // MODULE 1: CASH WITHDRAWAL (AEPS / mATM)
  recalcWithdrawal() {
    let total = 0;
    let pieces = 0;
    for (const [d, count] of Object.entries(DenomState.withdraw)) {
      const denom = parseInt(d, 10);
      const sub = count * denom;
      total += sub;
      pieces += count;

      const subEl = document.getElementById(`withdraw_sub_${denom}`);
      const rowEl = document.getElementById(`withdraw_row_${denom}`);
      if (subEl) subEl.innerText = CurrencyUtil.formatINR(sub);
      if (rowEl) {
        if (count > 0) rowEl.classList.add('has-count');
        else rowEl.classList.remove('has-count');
      }
    }

    document.getElementById('withdrawTotalDisplay').innerText = CurrencyUtil.formatINR(total);
    document.getElementById('withdrawPiecesDisplay').innerText = `${pieces} Notes Total`;

    let comm = 0;
    if (total >= 100 && total <= 1000) comm = 2.0;
    else if (total > 1000 && total <= 3000) comm = 6.0;
    else if (total > 3000) comm = 10.0;
    document.getElementById('withdrawCommDisplay').innerText = `+ ${CurrencyUtil.formatINR(comm)}`;

    const btn = document.getElementById('withdrawSubmitBtn');
    if (btn) btn.disabled = total <= 0;
  },

  submitCashWithdrawal() {
    let total = 0;
    for (const [d, c] of Object.entries(DenomState.withdraw)) {
      total += (parseInt(d, 10) * c);
    }
    if (total <= 0) {
      AudioSynth.error();
      Toast.show('Select Notes', 'Please enter note count breakdown', 'error');
      return;
    }

    const name = document.getElementById('withdrawCustomerName').value.trim() || 'Customer';
    const mobile = document.getElementById('withdrawCustomerMobile').value.trim() || '9876543210';
    const bank = document.getElementById('withdrawBank').value;
    const maskedAcc = document.getElementById('withdrawMaskedAcc').value.trim() || 'XXXX-XXXX-6112';
    const serviceType = document.getElementById('withdrawServiceType').value;

    let serviceBadge = 'A_AEPS_CASH';
    let serviceCode = 'AEPS_CASH';
    if (serviceType.includes('Micro ATM')) {
      serviceBadge = 'M_MICRO_ATM';
      serviceCode = 'MICRO_ATM';
    }

    let comm = 0;
    if (total >= 100 && total <= 1000) comm = 2.0;
    else if (total > 1000 && total <= 3000) comm = 6.0;
    else if (total > 3000) comm = 10.0;

    const now = new Date();
    const txn = {
      id: Date.now(),
      time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).toLowerCase(),
      date: now.toISOString().split('T')[0],
      rrn: '26100' + Math.floor(1000000 + Math.random() * 9000000),
      stan: '0' + Math.floor(10000 + Math.random() * 90000),
      serviceBadge: serviceBadge,
      serviceCode: serviceCode,
      customerName: name,
      customerMobile: '+91 ' + mobile,
      maskedAccount: maskedAcc,
      bank: bank,
      dr: total,
      cr: 0,
      commission: comm,
      denominations: { ...DenomState.withdraw }
    };

    Storage.addBcTransaction(txn);
    const balInfo = this.updateHeaderBalances();

    Storage.addDrawerLog({
      id: 0,
      time: txn.time,
      date: txn.date,
      type: 'CASH_WITHDRAWAL',
      badgeClass: 'badge-drawer-wdr',
      badgeText: '📤 Cash Out',
      desc: `${txn.customerName} (${txn.serviceCode === 'MICRO_ATM' ? 'mATM' : 'AEPS'} Withdrawal)`,
      denominations: { ...DenomState.withdraw },
      denomsText: this.formatDenomsText(txn.denominations),
      cr: 0,
      dr: txn.dr,
      balance: balInfo.currentCashInHand
    });

    AudioSynth.success();
    this.showReceiptSlip(txn);
    Toast.show('Withdrawal Successful', `${CurrencyUtil.formatINR(total)} successfully dispensed to customer!`, 'success');

    this.resetDenominations('withdraw');
    this.renderDailyRegister();
    this.renderDrawerLedger();
    this.renderDenomSummaryTable();
    this.recalculateDayTally();
  },

  // MODULE 2: CASH DEPOSIT (AEPS / DMT)
  recalcDeposit() {
    let total = 0;
    let pieces = 0;
    for (const [d, count] of Object.entries(DenomState.deposit)) {
      const denom = parseInt(d, 10);
      const sub = count * denom;
      total += sub;
      pieces += count;

      const subEl = document.getElementById(`deposit_sub_${denom}`);
      const rowEl = document.getElementById(`deposit_row_${denom}`);
      if (subEl) subEl.innerText = CurrencyUtil.formatINR(sub);
      if (rowEl) {
        if (count > 0) rowEl.classList.add('has-count');
        else rowEl.classList.remove('has-count');
      }
    }

    document.getElementById('depositTotalDisplay').innerText = CurrencyUtil.formatINR(total);
    document.getElementById('depositPiecesDisplay').innerText = `${pieces} Notes Total`;

    let comm = total >= 1000 ? 8.0 : 4.0;
    document.getElementById('depositCommDisplay').innerText = `+ ${CurrencyUtil.formatINR(comm)}`;

    const btn = document.getElementById('depositSubmitBtn');
    if (btn) btn.disabled = total <= 0;
  },

  submitCashDeposit() {
    let total = 0;
    for (const [d, c] of Object.entries(DenomState.deposit)) {
      total += (parseInt(d, 10) * c);
    }
    if (total <= 0) {
      AudioSynth.error();
      Toast.show('Select Notes', 'Please enter note count breakdown', 'error');
      return;
    }

    const name = document.getElementById('depositCustomerName').value.trim() || 'Depositor';
    const mobile = document.getElementById('depositCustomerMobile').value.trim() || '9889455216';
    const bank = document.getElementById('depositBank').value;
    const acc = document.getElementById('depositAccountNo').value.trim() || '38894552169';
    const serviceType = document.getElementById('depositServiceType').value;

    let serviceBadge = 'A_AEPS_DEPOSIT';
    let serviceCode = 'AEPS_DEPOSIT';
    if (serviceType.includes('DMT') || serviceType.includes('Money Transfer')) {
      serviceBadge = 'DMT_TRANSFER';
      serviceCode = 'DMT_TRANSFER';
    } else if (serviceType.includes('Micro ATM') || serviceType.includes('ATM')) {
      serviceBadge = 'M_MATM_DEP';
      serviceCode = 'MICRO_ATM_DEP';
    }

    let comm = total >= 1000 ? 8.0 : 4.0;
    const now = new Date();

    const txn = {
      id: Date.now(),
      time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).toLowerCase(),
      date: now.toISOString().split('T')[0],
      rrn: '26100' + Math.floor(1000000 + Math.random() * 9000000),
      stan: '0' + Math.floor(10000 + Math.random() * 90000),
      serviceBadge: serviceBadge,
      serviceCode: serviceCode,
      customerName: name,
      customerMobile: '+91 ' + mobile,
      maskedAccount: acc,
      bank: bank,
      dr: 0,
      cr: total,
      commission: comm,
      denominations: { ...DenomState.deposit }
    };

    Storage.addBcTransaction(txn);
    const balInfo = this.updateHeaderBalances();

    Storage.addDrawerLog({
      id: 0,
      time: txn.time,
      date: txn.date,
      type: 'CASH_DEPOSIT',
      badgeClass: 'badge-drawer-dep',
      badgeText: '📥 Cash In',
      desc: `${txn.customerName} (${txn.serviceCode === 'DMT_TRANSFER' ? 'DMT' : 'AEPS'} Deposit)`,
      denominations: { ...DenomState.deposit },
      denomsText: this.formatDenomsText(txn.denominations),
      cr: txn.cr,
      dr: 0,
      balance: balInfo.currentCashInHand
    });

    AudioSynth.success();
    this.showReceiptSlip(txn);
    Toast.show('Deposit Successful', `${CurrencyUtil.formatINR(total)} received and deposited!`, 'success');

    this.resetDenominations('deposit');
    this.renderDailyRegister();
    this.renderDrawerLedger();
    this.renderDenomSummaryTable();
    this.recalculateDayTally();
  },

  // MODULE 3: NOTE COUNTER
  recalcNoteCounter() {
    let total = 0;
    let pieces = 0;
    for (const [d, count] of Object.entries(DenomState.counter)) {
      const denom = parseInt(d, 10);
      const sub = count * denom;
      total += sub;
      pieces += count;

      const subEl = document.getElementById(`counter_sub_${denom}`);
      const rowEl = document.getElementById(`counter_row_${denom}`);
      if (subEl) subEl.innerText = CurrencyUtil.formatINR(sub);
      if (rowEl) {
        if (count > 0) rowEl.classList.add('has-count');
        else rowEl.classList.remove('has-count');
      }
    }

    document.getElementById('counterTotalDisplay').innerText = CurrencyUtil.formatINR(total);
    document.getElementById('counterPiecesDisplay').innerText = `${pieces} Notes Total`;
    document.getElementById('counterWordsEn').innerText = CurrencyUtil.numberToWords(total);
    document.getElementById('counterWordsHi').innerText = CurrencyUtil.numberToHindi(total);

    const balInfo = this.updateHeaderBalances();
    const expDisp = document.getElementById('counterExpectedCashDisp');
    if (expDisp) expDisp.innerText = CurrencyUtil.formatINR(balInfo.currentCashInHand);

    const varDisp = document.getElementById('counterVarianceDisp');
    if (varDisp) {
      if (total > 0) {
        const diff = total - balInfo.currentCashInHand;
        if (diff === 0) {
          varDisp.innerText = '₹ 0.00 (Balanced / Matched)';
          varDisp.style.color = '#16a34a';
        } else if (diff > 0) {
          varDisp.innerText = `+${CurrencyUtil.formatINR(diff)} (Surplus Cash)`;
          varDisp.style.color = '#2563eb';
        } else {
          varDisp.innerText = `${CurrencyUtil.formatINR(diff)} (Shortage)`;
          varDisp.style.color = '#dc2626';
        }
      } else {
        varDisp.innerText = 'Count notes to reconcile';
        varDisp.style.color = '#64748b';
      }
    }

    // Immediately reflect counter changes in the summary table
    this.renderDenomSummaryTable();
  },

  addCounterNotesToCashIn() {
    let total = 0;
    let pieces = 0;
    for (const [d, count] of Object.entries(DenomState.counter)) {
      total += (parseInt(d, 10) * count);
      pieces += count;
    }
    if (total <= 0) {
      AudioSynth.error();
      Toast.show('Empty Counter', 'Please enter note quantities on the counter first', 'warning');
      return;
    }

    const denomsCopy = { ...DenomState.counter };
    const denomsFormatted = this.formatDenomsText(denomsCopy);
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).toLowerCase();
    const dateStr = now.toISOString().split('T')[0];

    const prevBalances = this.updateHeaderBalances();
    const newCashInHand = prevBalances.currentCashInHand + total;

    Storage.addDrawerLog({
      id: Date.now(),
      time: timeStr,
      date: dateStr,
      type: 'MANUAL_CASH_IN',
      badgeClass: 'badge-drawer-manual',
      badgeText: '➕ Cash Added',
      desc: `Direct Notes Inflow to Drawer (${denomsFormatted})`,
      denominations: denomsCopy,
      denomsText: denomsFormatted,
      cr: total,
      dr: 0,
      balance: newCashInHand
    });

    this.updateHeaderBalances();
    this.renderDrawerLedger();
    this.renderDenomSummaryTable();
    this.recalculateDayTally();

    AudioSynth.success();
    Toast.show('Notes Added to Table & Drawer', `Added +${pieces} Notes (${CurrencyUtil.formatINR(total)}) directly into drawer!`, 'success');
  },

  saveCashDrawerCount() {
    let total = 0;
    let pieces = 0;
    for (const [d, c] of Object.entries(DenomState.counter)) {
      total += (parseInt(d, 10) * c);
      pieces += c;
    }
    if (total <= 0) {
      AudioSynth.error();
      Toast.show('Empty Count', 'Please enter note quantities first', 'error');
      return;
    }
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).toLowerCase();
    const dateStr = now.toISOString().split('T')[0];

    Storage.saveCounterDenominations({ ...DenomState.counter });

    Storage.addDrawerLog({
      id: Date.now(),
      time: timeStr,
      date: dateStr,
      type: 'DRAWER_COUNT',
      badgeClass: 'badge-drawer-count',
      badgeText: '💾 Drawer Count',
      desc: `Physical Cash Drawer Count Saved (${this.formatDenomsText(DenomState.counter)})`,
      denominations: { ...DenomState.counter },
      denomsText: this.formatDenomsText(DenomState.counter),
      cr: 0,
      dr: 0,
      balance: total
    });

    this.renderDrawerLedger();
    this.renderDenomSummaryTable();
    this.recalculateDayTally();
    AudioSynth.success();
    Toast.show('Drawer Count Saved', `Physical cash count of ${CurrencyUtil.formatINR(total)} (${pieces} Notes) saved!`, 'success');
  },

  openManualCashModal() {
    AudioSynth.play(550, 0.04);
    this.resetDenominations('manual');
    const inpAmt = document.getElementById('modalManualCashAmt');
    const inpRemark = document.getElementById('modalManualCashRemark');
    if (inpAmt) inpAmt.value = '';
    if (inpRemark) inpRemark.value = '';
    const m = document.getElementById('manualCashModal');
    if (m) m.classList.add('show');
  },

  closeManualCashModal() {
    AudioSynth.play(400, 0.04);
    const m = document.getElementById('manualCashModal');
    if (m) m.classList.remove('show');
  },

  onManualCashAmountInput(val) {
    const amt = parseFloat(val);
    if (isNaN(amt) || amt <= 0) {
      this.resetDenominations('manual');
      return;
    }
    const denoms = decomposeAmountToNotes(amt);
    DenomState.manual = { ...denoms };
    let pieces = 0;
    for (const d of [500, 200, 100, 50, 20, 10]) {
      const count = denoms[d] || 0;
      pieces += count;
      const inp = document.getElementById(`manual_inp_${d}`);
      const sub = document.getElementById(`manual_sub_${d}`);
      const row = document.getElementById(`manual_row_${d}`);
      if (inp) inp.value = count;
      if (sub) sub.innerText = CurrencyUtil.formatINR(count * d);
      if (row) {
        if (count > 0) row.classList.add('has-count');
        else row.classList.remove('has-count');
      }
    }
    const dispPcs = document.getElementById('modalManualCashPieces');
    if (dispPcs) dispPcs.innerText = `${pieces} Notes Total`;
    const dispTotal = document.getElementById('modalManualCashTotalDisp');
    if (dispTotal) dispTotal.innerText = CurrencyUtil.formatINR(amt);
  },

  saveManualCashIn() {
    let noteTotal = 0;
    for (const [d, count] of Object.entries(DenomState.manual)) {
      noteTotal += (parseInt(d, 10) * count);
    }

    const amtInp = document.getElementById('modalManualCashAmt');
    let amt = noteTotal > 0 ? noteTotal : (amtInp ? parseFloat(amtInp.value) : 0);

    if (isNaN(amt) || amt <= 0) {
      AudioSynth.error();
      Toast.show('Invalid Amount', 'Please select note quantities or enter a valid amount', 'error');
      return;
    }

    // If no specific notes chosen on steppers, auto-decompose the amount into notes
    let manualDenoms = { ...DenomState.manual };
    if (noteTotal <= 0) {
      manualDenoms = decomposeAmountToNotes(amt);
    }
    const denomsFormatted = this.formatDenomsText(manualDenoms);

    const reason = document.getElementById('modalManualCashReason')?.value || 'Manual Cash Addition';
    const remark = document.getElementById('modalManualCashRemark')?.value.trim() || '';

    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).toLowerCase();
    const dateStr = now.toISOString().split('T')[0];

    // Compute updated balances
    const prevBalances = this.updateHeaderBalances();
    const newCashInHand = prevBalances.currentCashInHand + amt;

    Storage.addDrawerLog({
      id: Date.now(),
      time: timeStr,
      date: dateStr,
      type: 'MANUAL_CASH_IN',
      badgeClass: 'badge-drawer-manual',
      badgeText: '➕ Cash Added',
      desc: `${reason}${remark ? ' (' + remark + ')' : ''}`,
      denominations: manualDenoms,
      denomsText: denomsFormatted !== '-' ? denomsFormatted : `Cash Addition: +${CurrencyUtil.formatINR(amt)}`,
      cr: amt,
      dr: 0,
      balance: newCashInHand
    });

    if (amtInp) amtInp.value = '';
    this.resetDenominations('manual');
    this.closeManualCashModal();

    this.updateHeaderBalances();
    this.renderDrawerLedger();
    this.renderDenomSummaryTable();
    this.recalculateDayTally();

    AudioSynth.success();
    Toast.show('Cash Added to Drawer', `Added ${CurrencyUtil.formatINR(amt)} (${denomsFormatted}) into drawer & report!`, 'success');
  },

  // BC WALLET INTERLINKED TRANSFER (CASH IN / CASH OUT)
  openWalletTransferModal(mode = 'IN') {
    AudioSynth.play(600, 0.04);
    this.walletTransferMode = mode;
    const modal = document.getElementById('walletTransferModal');
    if (!modal) return;

    const balInfo = this.updateHeaderBalances();
    const title = document.getElementById('walletModalTitle');
    const subtitle = document.getElementById('walletModalSubtitle');
    const header = document.getElementById('walletModalHeader');
    const explainer = document.getElementById('walletModalExplainer');
    const amtLabel = document.getElementById('modalWalletAmtLabel');
    const btnConfirm = document.getElementById('btnConfirmWalletTransfer');
    const selectReason = document.getElementById('modalWalletReason');
    const inpAmt = document.getElementById('modalWalletAmt');
    const inpRemark = document.getElementById('modalWalletRemark');

    if (inpAmt) inpAmt.value = '';
    if (inpRemark) inpRemark.value = '';

    document.getElementById('modalDispCurCash').innerText = CurrencyUtil.formatINR(balInfo.currentCashInHand);
    document.getElementById('modalDispCurWallet').innerText = CurrencyUtil.formatINR(balInfo.currentBcWallet);
    document.getElementById('modalDispNextCash').innerText = `After: ${CurrencyUtil.formatINR(balInfo.currentCashInHand)}`;
    document.getElementById('modalDispNextWallet').innerText = `After: ${CurrencyUtil.formatINR(balInfo.currentBcWallet)}`;

    if (mode === 'IN') {
      if (title) title.innerHTML = '<span>➕</span> BC Wallet Cash In (Move Cash to Wallet)';
      if (subtitle) subtitle.innerText = 'Deduct physical cash from drawer and deposit into BC Portal Wallet';
      if (header) header.style.background = '#f0fdf4';
      if (explainer) {
        explainer.innerHTML = `
          <strong style="color:#166534;">Impact of Cash In:</strong><br>
          • <strong>Cash In Hand (Drawer):</strong> <span style="color:#dc2626;">Decreases (− Amount)</span> as physical cash is transferred.<br>
          • <strong>BC Portal Wallet:</strong> <span style="color:#16a34a;">Increases (+ Amount)</span> as funds are topped up into your portal.
        `;
      }
      if (amtLabel) amtLabel.innerText = 'Cash In Amount to Load (₹):';
      if (btnConfirm) {
        btnConfirm.innerHTML = '📥 Confirm Cash In (+ to Wallet)';
        btnConfirm.style.background = 'linear-gradient(135deg, #15803d 0%, #166534 100%)';
      }
      if (selectReason) selectReason.value = 'Drawer Cash to BC Wallet Load';
    } else {
      if (title) title.innerHTML = '<span>➖</span> BC Wallet Cash Out (Withdraw to Drawer)';
      if (subtitle) subtitle.innerText = 'Withdraw settlement funds from BC Portal Wallet into physical cash drawer';
      if (header) header.style.background = '#fef2f2';
      if (explainer) {
        explainer.innerHTML = `
          <strong style="color:#991b1b;">Impact of Cash Out:</strong><br>
          • <strong>BC Portal Wallet:</strong> <span style="color:#dc2626;">Decreases (− Amount)</span> as portal balance is settled.<br>
          • <strong>Cash In Hand (Drawer):</strong> <span style="color:#16a34a;">Increases (+ Amount)</span> as physical cash enters your drawer.
        `;
      }
      if (amtLabel) amtLabel.innerText = 'Cash Out Amount to Withdraw (₹):';
      if (btnConfirm) {
        btnConfirm.innerHTML = '📤 Confirm Cash Out (− from Wallet)';
        btnConfirm.style.background = 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)';
      }
      if (selectReason) selectReason.value = 'BC Portal Settlement Cash Draw';
    }

    modal.classList.add('show');
  },

  closeWalletTransferModal() {
    AudioSynth.play(400, 0.04);
    const modal = document.getElementById('walletTransferModal');
    if (modal) modal.classList.remove('show');
  },

  setWalletModalPreset(amt) {
    AudioSynth.play(700, 0.03);
    const inp = document.getElementById('modalWalletAmt');
    if (inp) {
      inp.value = amt;
      this.onWalletModalAmountChange(amt);
    }
  },

  onWalletModalAmountChange(val) {
    const amt = parseFloat(val) || 0;
    const balInfo = this.updateHeaderBalances();
    const mode = this.walletTransferMode || 'IN';

    let nextCash = balInfo.currentCashInHand;
    let nextWallet = balInfo.currentBcWallet;

    if (mode === 'IN') {
      nextCash -= amt;
      nextWallet += amt;
    } else {
      nextCash += amt;
      nextWallet -= amt;
    }

    const dispNextCash = document.getElementById('modalDispNextCash');
    const dispNextWallet = document.getElementById('modalDispNextWallet');

    if (dispNextCash) {
      dispNextCash.innerText = `After: ${CurrencyUtil.formatINR(nextCash)}`;
      dispNextCash.style.color = nextCash < 0 ? '#dc2626' : '#166534';
    }
    if (dispNextWallet) {
      dispNextWallet.innerText = `After: ${CurrencyUtil.formatINR(nextWallet)}`;
      dispNextWallet.style.color = nextWallet < 0 ? '#dc2626' : '#0369a1';
    }
  },

  saveWalletTransfer() {
    const amtInput = document.getElementById('modalWalletAmt');
    const amt = amtInput ? parseFloat(amtInput.value) : 0;
    const mode = this.walletTransferMode || 'IN';
    const reason = document.getElementById('modalWalletReason')?.value || (mode === 'IN' ? 'Drawer Cash to BC Wallet Load' : 'BC Portal Settlement Cash Draw');
    const remark = document.getElementById('modalWalletRemark')?.value.trim() || '';

    if (isNaN(amt) || amt <= 0) {
      AudioSynth.error();
      Toast.show('Invalid Amount', 'Please enter a valid transfer amount greater than 0', 'error');
      return;
    }

    const balInfo = this.updateHeaderBalances();
    if (mode === 'IN' && amt > balInfo.currentCashInHand) {
      AudioSynth.error();
      Toast.show('Insufficient Cash', `Cannot transfer ${CurrencyUtil.formatINR(amt)}. Available cash in drawer is ${CurrencyUtil.formatINR(balInfo.currentCashInHand)}`, 'error');
      return;
    }

    if (mode === 'OUT' && amt > balInfo.currentBcWallet) {
      AudioSynth.error();
      Toast.show('Insufficient Wallet Balance', `Cannot withdraw ${CurrencyUtil.formatINR(amt)}. Available BC wallet balance is ${CurrencyUtil.formatINR(balInfo.currentBcWallet)}`, 'error');
      return;
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).toLowerCase();
    const dateStr = now.toISOString().split('T')[0];

    // Record wallet transfer
    Storage.addWalletTransfer({
      id: Date.now(),
      type: mode,
      amount: amt,
      reason: reason,
      remark: remark,
      time: timeStr,
      date: dateStr
    });

    const nextBalances = this.updateHeaderBalances();
    if (mode === 'IN') {
      Storage.addDrawerLog({
        id: Date.now(),
        time: timeStr,
        date: dateStr,
        type: 'WALLET_CASH_IN',
        badgeClass: 'badge-drawer-wdr',
        badgeText: '📤 Cash to Wallet',
        desc: `BC Wallet Top-up: ${reason}${remark ? ' (' + remark + ')' : ''}`,
        denominations: decomposeAmountToNotes(amt),
        denomsText: `Cash Inflow to Wallet: ${CurrencyUtil.formatINR(amt)}`,
        cr: 0,
        dr: amt,
        balance: nextBalances.currentCashInHand
      });
    } else {
      Storage.addDrawerLog({
        id: Date.now(),
        time: timeStr,
        date: dateStr,
        type: 'WALLET_CASH_OUT',
        badgeClass: 'badge-drawer-dep',
        badgeText: '📥 Cash from Wallet',
        desc: `BC Wallet Draw: ${reason}${remark ? ' (' + remark + ')' : ''}`,
        denominations: decomposeAmountToNotes(amt),
        denomsText: `Cash Received from Wallet: ${CurrencyUtil.formatINR(amt)}`,
        cr: amt,
        dr: 0,
        balance: nextBalances.currentCashInHand
      });
    }

    this.closeWalletTransferModal();
    this.updateHeaderBalances();
    this.renderDrawerLedger();
    this.renderDenomSummaryTable();
    this.recalculateDayTally();

    AudioSynth.success();
    Toast.show(
      mode === 'IN' ? 'BC Wallet Cash In Successful' : 'BC Wallet Cash Out Successful',
      `${CurrencyUtil.formatINR(amt)} interlinked transfer completed`,
      'success'
    );
  },

  // RENDER DRAWER LEDGER
  renderDrawerLedger() {
    const logs = Storage.getDrawerLogs();
    const balInfo = this.updateHeaderBalances();
    const tbody = document.getElementById('drawerLedgerTableBody');

    const expDisp = document.getElementById('counterExpectedCashDisp');
    if (expDisp) expDisp.innerText = CurrencyUtil.formatINR(balInfo.currentCashInHand);

    let countedTotal = 0;
    for (const [d, c] of Object.entries(DenomState.counter)) {
      countedTotal += (parseInt(d, 10) * c);
    }

    const varDisp = document.getElementById('counterVarianceDisp');
    if (varDisp) {
      if (countedTotal > 0) {
        const diff = countedTotal - balInfo.currentCashInHand;
        if (diff === 0) {
          varDisp.innerText = '₹ 0.00 (Balanced / Matched)';
          varDisp.style.color = '#16a34a';
        } else if (diff > 0) {
          varDisp.innerText = `+${CurrencyUtil.formatINR(diff)} (Surplus Cash)`;
          varDisp.style.color = '#2563eb';
        } else {
          varDisp.innerText = `${CurrencyUtil.formatINR(diff)} (Shortage)`;
          varDisp.style.color = '#dc2626';
        }
      } else {
        varDisp.innerText = 'Count notes to reconcile';
        varDisp.style.color = '#64748b';
      }
    }

    if (!tbody) return;

    if (logs.length === 0) {
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:18px; color:#64748b;">No drawer transactions recorded today</td></tr>`;
      return;
    }

    const reversed = [...logs].reverse();
    tbody.innerHTML = reversed.map((entry, idx) => {
      const safeEntry = JSON.stringify(entry).replace(/"/g, '&quot;');
      const denomsDisplay = entry.denominations ? this.formatDenomsHTML(entry.denominations) : (entry.denomsText || '-');

      return `
        <tr>
          <td style="font-weight:700; color:#64748b;">${logs.length - idx}</td>
          <td><strong>${entry.time}</strong><br><small style="color:#64748b;">${entry.date}</small></td>
          <td><span class="badge-service-chip ${entry.badgeClass}">${entry.badgeText}</span></td>
          <td><strong>${entry.desc}</strong></td>
          <td>${denomsDisplay}</td>
          <td style="text-align:right; font-weight:700; color:#16a34a;">${entry.cr > 0 ? '+ ' + CurrencyUtil.formatINR(entry.cr) : '-'}</td>
          <td style="text-align:right; font-weight:700; color:#dc2626;">${entry.dr > 0 ? '− ' + CurrencyUtil.formatINR(entry.dr) : '-'}</td>
          <td style="text-align:right; font-weight:900; color:#0f172a;">${CurrencyUtil.formatINR(entry.balance)}</td>
          <td style="text-align:center;">
            <button type="button" class="btn-slip-action" onclick="App.showDrawerVoucherSlip(${safeEntry})">
              🖨️ Voucher
            </button>
          </td>
        </tr>
      `;
    }).join('');
  },

  exportDrawerCSV() {
    AudioSynth.play(700, 0.05);
    const logs = Storage.getDrawerLogs();
    let csv = `PHYSICAL CASH DRAWER & DENOMINATION LEDGER\n\n`;
    csv += `#,Date,Time,Type,Description,Notes Breakdown,Cash In (CR),Cash Out (DR),Drawer Balance\n`;
    logs.forEach((t, i) => {
      csv += `${i+1},"${t.date}","${t.time}","${t.badgeText}","${t.desc}","${t.denomsText}",${t.cr || 0},${t.dr || 0},${t.balance}\n`;
    });
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Cash_Drawer_Ledger_${Date.now()}.csv`;
    a.click();
    Toast.show('CSV Exported', 'Cash drawer activity ledger downloaded!', 'success');
  },

  // TABULAR NOTES SUMMARY TABLE (WITHDRAWALS, DEPOSITS & MANUAL CASH BREAKDOWN)
  renderDenomSummaryTable() {
    const tbody = document.getElementById('denomSummaryTableBody');
    if (!tbody) return;

    const denominations = [500, 200, 100, 50, 20, 10];
    let openingDenoms = Storage.getOpeningDenominations() || {};

    let openNotesSum = 0;
    for (const [d, count] of Object.entries(openingDenoms)) {
      openNotesSum += (parseInt(d, 10) * (parseInt(count, 10) || 0));
    }
    const currentOpeningCash = Storage.getCashOpening() || 0;
    if (openNotesSum === 0 && currentOpeningCash > 0) {
      openingDenoms = decomposeAmountToNotes(currentOpeningCash);
      Storage.saveOpeningDenominations(openingDenoms);
      for (const [d, count] of Object.entries(openingDenoms)) {
        DenomState.opening[d] = count;
        const inp = document.getElementById(`opening_inp_${d}`);
        if (inp) inp.value = count;
      }
    }

    const now = new Date();
    const todayISO = now.toISOString().split('T')[0];
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const localToday = `${year}-${month}-${day}`;
    const isToday = (dStr) => {
      if (!dStr) return true;
      const clean = String(dStr).trim();
      return clean === todayISO || clean === localToday || clean.startsWith(todayISO) || clean.startsWith(localToday);
    };

    const txns = Storage.getBcTransactions().filter(t => isToday(t.date));

    const depMap = { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 };
    const manualMap = { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 };
    const wdrMap = { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 };

    txns.forEach(t => {
      let denoms = t.denominations;
      const hasDenoms = denoms && Object.values(denoms).some(v => parseInt(v, 10) > 0);
      if (!hasDenoms) {
        const amt = t.cr > 0 ? t.cr : (t.dr > 0 ? t.dr : 0);
        if (amt > 0) denoms = decomposeAmountToNotes(amt);
      }
      if (denoms) {
        for (const [d, count] of Object.entries(denoms)) {
          const denomVal = parseInt(d, 10);
          const pcs = parseInt(count, 10) || 0;
          if (t.cr > 0 && depMap[denomVal] !== undefined) {
            depMap[denomVal] += pcs;
          } else if (t.dr > 0 && wdrMap[denomVal] !== undefined) {
            wdrMap[denomVal] += pcs;
          }
        }
      }
    });

    const drawerLogs = Storage.getDrawerLogs().filter(l => isToday(l.date));
    drawerLogs.forEach(l => {
      if (l.type === 'MANUAL_CASH_IN' || l.type === 'WALLET_CASH_OUT' || (l.cr > 0 && l.type !== 'CASH_DEPOSIT' && l.type !== 'OPENING_CASH')) {
        let denoms = l.denominations;
        if (!denoms || Object.values(denoms).every(v => !v || v === 0)) {
          if (l.cr > 0) denoms = decomposeAmountToNotes(l.cr);
        }
        if (denoms) {
          for (const [d, count] of Object.entries(denoms)) {
            const denomVal = parseInt(d, 10);
            const pcs = parseInt(count, 10) || 0;
            if (manualMap[denomVal] !== undefined) {
              manualMap[denomVal] += pcs;
            }
          }
        }
      } else if (l.type === 'WALLET_CASH_IN' || (l.dr > 0 && l.type !== 'CASH_WITHDRAWAL')) {
        let denoms = l.denominations;
        if (!denoms || Object.values(denoms).every(v => !v || v === 0)) {
          if (l.dr > 0) denoms = decomposeAmountToNotes(l.dr);
        }
        if (denoms) {
          for (const [d, count] of Object.entries(denoms)) {
            const denomVal = parseInt(d, 10);
            const pcs = parseInt(count, 10) || 0;
            if (wdrMap[denomVal] !== undefined) {
              wdrMap[denomVal] += pcs;
            }
          }
        }
      }
    });

    let totalOpenPcs = 0;
    let totalOpenAmt = 0;
    let totalDepPcs = 0;
    let totalDepAmt = 0;
    let totalAddedPcs = 0;
    let totalAddedAmt = 0;
    let totalOutflowPcs = 0;
    let totalOutflowAmt = 0;
    let totalExpectedPcs = 0;
    let totalExpectedAmt = 0;
    let totalCountedPcs = 0;
    let totalCountedAmt = 0;

    tbody.innerHTML = denominations.map(d => {
      const openPcs = parseInt(openingDenoms[d], 10) || 0;
      const openAmt = openPcs * d;

      const depPcs = depMap[d] || 0;
      const depAmt = depPcs * d;

      const manualPcs = manualMap[d] || 0;
      const manualAmt = manualPcs * d;

      const wdrPcs = wdrMap[d] || 0;
      const wdrAmt = wdrPcs * d;

      // Net Expected Notes in Drawer = Opening + Deposited + Added - Withdrawn
      const expectedPcs = openPcs + depPcs + manualPcs - wdrPcs;
      const expectedAmt = expectedPcs * d;

      // Live physical count from Note Counter above
      const counterPcs = parseInt(DenomState.counter[d], 10) || 0;
      const counterAmt = counterPcs * d;

      // Variance per denomination = Counter Physical Count - Expected Notes
      const diffPcs = counterPcs - expectedPcs;
      const diffAmt = diffPcs * d;

      totalOpenPcs += openPcs;
      totalOpenAmt += openAmt;
      totalDepPcs += depPcs;
      totalDepAmt += depAmt;
      totalAddedPcs += manualPcs;
      totalAddedAmt += manualAmt;
      totalOutflowPcs += wdrPcs;
      totalOutflowAmt += wdrAmt;
      totalExpectedPcs += expectedPcs;
      totalExpectedAmt += expectedAmt;
      totalCountedPcs += counterPcs;
      totalCountedAmt += counterAmt;

      let statusBadge = '';
      if (counterPcs === 0 && expectedPcs === 0) {
        statusBadge = `<span style="font-size:0.75rem; color:#94a3b8; font-weight:700;">0 Notes</span>`;
      } else if (diffPcs === 0) {
        statusBadge = `<span style="display:inline-block; background:#dcfce7; color:#15803d; font-weight:800; padding:3px 8px; border-radius:4px; font-size:0.75rem; border:1px solid #86efac;">✓ Matched</span>`;
      } else if (diffPcs > 0) {
        statusBadge = `<span style="display:inline-block; background:#dbeafe; color:#1d4ed8; font-weight:800; padding:3px 8px; border-radius:4px; font-size:0.75rem; border:1px solid #93c5fd;">+${diffPcs} Excess<br><small>+${CurrencyUtil.formatINR(diffAmt)}</small></span>`;
      } else {
        statusBadge = `<span style="display:inline-block; background:#fee2e2; color:#b91c1c; font-weight:800; padding:3px 8px; border-radius:4px; font-size:0.75rem; border:1px solid #fca5a5;">${diffPcs} Short<br><small>${CurrencyUtil.formatINR(diffAmt)}</small></span>`;
      }

      return `
        <tr>
          <td style="padding:10px 12px;">
            <span class="denom-chip note-${d}" style="font-size:0.9rem; padding:4px 10px;">₹${d} Note</span>
          </td>
          <td style="padding:10px 12px; text-align:center;">
            <span class="cell-pieces" style="color:#1e293b;">${openPcs} Notes</span>
            <span class="cell-amount" style="color:#64748b;">${CurrencyUtil.formatINR(openAmt)}</span>
          </td>
          <td style="padding:10px 12px; text-align:center; background:#f0fdf4;">
            <span class="cell-pieces" style="color:#16a34a;">${depPcs > 0 ? `+${depPcs} Notes` : '0 Notes'}</span>
            <span class="cell-amount" style="color:#16a34a;">${depAmt > 0 ? `+ ${CurrencyUtil.formatINR(depAmt)}` : '₹ 0.00'}</span>
          </td>
          <td style="padding:10px 12px; text-align:center; background:#eff6ff;">
            <span class="cell-pieces" style="color:#2563eb; font-weight:900;">${manualPcs > 0 ? `+${manualPcs} Notes` : '0 Notes'}</span>
            <span class="cell-amount" style="color:#2563eb; font-weight:800;">${manualAmt > 0 ? `+ ${CurrencyUtil.formatINR(manualAmt)}` : '₹ 0.00'}</span>
          </td>
          <td style="padding:10px 12px; text-align:center; background:#fef2f2;">
            <span class="cell-pieces" style="color:#dc2626;">${wdrPcs > 0 ? `−${wdrPcs} Notes` : '0 Notes'}</span>
            <span class="cell-amount" style="color:#dc2626;">${wdrAmt > 0 ? `− ${CurrencyUtil.formatINR(wdrAmt)}` : '₹ 0.00'}</span>
          </td>
          <td style="padding:10px 12px; text-align:center; background:#e0e7ff;">
            <span class="cell-pieces" style="color:#3730a3; font-weight:900;">${expectedPcs} Notes</span>
            <span class="cell-amount" style="color:#4338ca; font-weight:800;">${CurrencyUtil.formatINR(expectedAmt)}</span>
          </td>
          <td style="padding:10px 12px; text-align:center; background:#f0f9ff;">
            <span class="cell-pieces" style="color:#0369a1; font-weight:900;">${counterPcs} Notes</span>
            <span class="cell-amount" style="color:#0369a1; font-weight:800;">${CurrencyUtil.formatINR(counterAmt)}</span>
          </td>
          <td style="padding:10px 12px; text-align:center; background:#f8fafc;">
            ${statusBadge}
          </td>
        </tr>
      `;
    }).join('');

    // Update Footer Totals
    const elFootOpen = document.getElementById('tfootOpeningCol');
    const elFootDep = document.getElementById('tfootDepCol');
    const elFootAdded = document.getElementById('tfootAddedCol');
    const elFootOutflow = document.getElementById('tfootOutflowCol');
    const elFootExpected = document.getElementById('tfootExpectedCol');
    const elFootPhysical = document.getElementById('tfootPhysicalCol');
    const elFootVariance = document.getElementById('tfootVarianceCol');

    if (elFootOpen) {
      elFootOpen.innerHTML = `<span style="font-size:0.95rem; font-weight:900; color:#1e293b;">${totalOpenPcs} Notes</span><br><small style="color:#64748b; font-weight:700;">${CurrencyUtil.formatINR(totalOpenAmt)}</small>`;
    }
    if (elFootDep) {
      elFootDep.innerHTML = `<span style="font-size:0.95rem; font-weight:900; color:#16a34a;">+${totalDepPcs} Notes</span><br><small style="color:#16a34a; font-weight:700;">+ ${CurrencyUtil.formatINR(totalDepAmt)}</small>`;
    }
    if (elFootAdded) {
      elFootAdded.innerHTML = `<span style="font-size:0.95rem; font-weight:900; color:#2563eb;">+${totalAddedPcs} Notes</span><br><small style="color:#2563eb; font-weight:700;">+ ${CurrencyUtil.formatINR(totalAddedAmt)}</small>`;
    }
    if (elFootOutflow) {
      elFootOutflow.innerHTML = `<span style="font-size:0.95rem; font-weight:900; color:#dc2626;">−${totalOutflowPcs} Notes</span><br><small style="color:#dc2626; font-weight:700;">− ${CurrencyUtil.formatINR(totalOutflowAmt)}</small>`;
    }
    if (elFootExpected) {
      elFootExpected.innerHTML = `<span style="font-size:0.95rem; font-weight:900; color:#3730a3;">${totalExpectedPcs} Notes</span><br><small style="color:#4338ca; font-weight:700;">${CurrencyUtil.formatINR(totalExpectedAmt)}</small>`;
    }
    if (elFootPhysical) {
      elFootPhysical.innerHTML = `<span style="font-size:1.05rem; font-weight:900; color:#0369a1;">${totalCountedPcs} Notes</span><br><small style="color:#0369a1; font-weight:800; font-size:0.85rem;">${CurrencyUtil.formatINR(totalCountedAmt)}</small>`;
    }
    if (elFootVariance) {
      const grandDiffAmt = totalCountedAmt - totalExpectedAmt;
      const grandDiffPcs = totalCountedPcs - totalExpectedPcs;
      if (grandDiffAmt === 0 && grandDiffPcs === 0) {
        elFootVariance.innerHTML = `<span style="color:#16a34a; font-weight:900; font-size:0.9rem;">✓ Balanced</span><br><small style="color:#16a34a; font-weight:700;">₹ 0.00</small>`;
      } else if (grandDiffAmt > 0) {
        elFootVariance.innerHTML = `<span style="color:#1d4ed8; font-weight:900; font-size:0.85rem;">+${grandDiffPcs} Excess</span><br><small style="color:#1d4ed8; font-weight:700;">+${CurrencyUtil.formatINR(grandDiffAmt)}</small>`;
      } else {
        elFootVariance.innerHTML = `<span style="color:#b91c1c; font-weight:900; font-size:0.85rem;">${grandDiffPcs} Short</span><br><small style="color:#b91c1c; font-weight:700;">${CurrencyUtil.formatINR(grandDiffAmt)}</small>`;
      }
    }
  },

  // NOTE DENOMINATION REPORT & VOUCHER SLIPS
  openDenomReportModal() {
    AudioSynth.play(600, 0.04);
    const m = document.getElementById('denomReportModal');
    const area = document.getElementById('denomReportPrintArea');
    if (!m || !area) return;

    const s = Storage.getSettings();
    const denominations = [500, 200, 100, 50, 20, 10];
    let openingDenoms = Storage.getOpeningDenominations() || {};

    let openNotesSum = 0;
    for (const [d, count] of Object.entries(openingDenoms)) {
      openNotesSum += (parseInt(d, 10) * (parseInt(count, 10) || 0));
    }
    const currentOpeningCash = Storage.getCashOpening() || 0;
    if (openNotesSum === 0 && currentOpeningCash > 0) {
      openingDenoms = decomposeAmountToNotes(currentOpeningCash);
    }

    const now = new Date();
    const todayISO = now.toISOString().split('T')[0];
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const localToday = `${year}-${month}-${day}`;
    const isToday = (dStr) => {
      if (!dStr) return true;
      const clean = String(dStr).trim();
      return clean === todayISO || clean === localToday || clean.startsWith(todayISO) || clean.startsWith(localToday);
    };

    const txns = Storage.getBcTransactions().filter(t => isToday(t.date));

    const depMap = { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 };
    const manualMap = { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 };
    const wdrMap = { 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0 };

    txns.forEach(t => {
      let denoms = t.denominations;
      const hasDenoms = denoms && Object.values(denoms).some(v => parseInt(v, 10) > 0);
      if (!hasDenoms) {
        const amt = t.cr > 0 ? t.cr : (t.dr > 0 ? t.dr : 0);
        if (amt > 0) denoms = decomposeAmountToNotes(amt);
      }
      if (denoms) {
        for (const [d, count] of Object.entries(denoms)) {
          const denomVal = parseInt(d, 10);
          const pcs = parseInt(count, 10) || 0;
          if (t.cr > 0 && depMap[denomVal] !== undefined) {
            depMap[denomVal] += pcs;
          } else if (t.dr > 0 && wdrMap[denomVal] !== undefined) {
            wdrMap[denomVal] += pcs;
          }
        }
      }
    });

    const drawerLogs = Storage.getDrawerLogs().filter(l => isToday(l.date));
    drawerLogs.forEach(l => {
      if (l.type === 'MANUAL_CASH_IN' || l.type === 'WALLET_CASH_OUT' || (l.cr > 0 && l.type !== 'CASH_DEPOSIT' && l.type !== 'OPENING_CASH')) {
        let denoms = l.denominations;
        if (!denoms || Object.values(denoms).every(v => !v || v === 0)) {
          if (l.cr > 0) denoms = decomposeAmountToNotes(l.cr);
        }
        if (denoms) {
          for (const [d, count] of Object.entries(denoms)) {
            const denomVal = parseInt(d, 10);
            const pcs = parseInt(count, 10) || 0;
            if (manualMap[denomVal] !== undefined) {
              manualMap[denomVal] += pcs;
            }
          }
        }
      } else if (l.type === 'WALLET_CASH_IN' || (l.dr > 0 && l.type !== 'CASH_WITHDRAWAL')) {
        let denoms = l.denominations;
        if (!denoms || Object.values(denoms).every(v => !v || v === 0)) {
          if (l.dr > 0) denoms = decomposeAmountToNotes(l.dr);
        }
        if (denoms) {
          for (const [d, count] of Object.entries(denoms)) {
            const denomVal = parseInt(d, 10);
            const pcs = parseInt(count, 10) || 0;
            if (wdrMap[denomVal] !== undefined) {
              wdrMap[denomVal] += pcs;
            }
          }
        }
      }
    });

    let totalOpenPcs = 0;
    let totalOpenVal = 0;
    let totalDepPcs = 0;
    let totalDepVal = 0;
    let totalAddedPcs = 0;
    let totalAddedVal = 0;
    let totalOutflowPcs = 0;
    let totalOutflowVal = 0;
    let totalExpectedPcs = 0;
    let totalExpectedVal = 0;
    let totalCountedPcs = 0;
    let totalCountedVal = 0;

    const rowsHTML = denominations.map(d => {
      const openPcs = parseInt(openingDenoms[d], 10) || 0;
      const openVal = openPcs * d;

      const depPcs = depMap[d] || 0;
      const depVal = depPcs * d;

      const manualPcs = manualMap[d] || 0;
      const manualVal = manualPcs * d;

      const wdrPcs = wdrMap[d] || 0;
      const wdrVal = wdrPcs * d;

      const expectedPcs = openPcs + depPcs + manualPcs - wdrPcs;
      const expectedVal = expectedPcs * d;

      const counterPcs = parseInt(DenomState.counter[d], 10) || 0;
      const counterVal = counterPcs * d;

      const diffPcs = counterPcs - expectedPcs;
      const diffVal = diffPcs * d;

      totalOpenPcs += openPcs;
      totalOpenVal += openVal;
      totalDepPcs += depPcs;
      totalDepVal += depVal;
      totalAddedPcs += manualPcs;
      totalAddedVal += manualVal;
      totalOutflowPcs += wdrPcs;
      totalOutflowVal += wdrVal;
      totalExpectedPcs += expectedPcs;
      totalExpectedVal += expectedVal;
      totalCountedPcs += counterPcs;
      totalCountedVal += counterVal;

      let statusBadge = '';
      if (diffPcs === 0) {
        statusBadge = `<strong style="color:#16a34a;">✓ Matched</strong>`;
      } else if (diffPcs > 0) {
        statusBadge = `<strong style="color:#2563eb;">+${diffPcs} Excess</strong>`;
      } else {
        statusBadge = `<strong style="color:#dc2626;">${diffPcs} Short</strong>`;
      }

      return `
        <tr style="border-bottom:1px solid #e2e8f0;">
          <td style="padding:8px 10px; font-weight:800; color:#0f172a;"><span class="denom-chip note-${d}">₹${d} Note</span></td>
          <td style="padding:8px 10px; text-align:center;">
            <strong>${openPcs} Notes</strong><br><small style="color:#64748b;">${CurrencyUtil.formatINR(openVal)}</small>
          </td>
          <td style="padding:8px 10px; text-align:center; color:#16a34a; background:#f0fdf4;">
            <strong>${depPcs > 0 ? `+${depPcs} Notes` : '0 Notes'}</strong><br><small>${depVal > 0 ? `+ ${CurrencyUtil.formatINR(depVal)}` : '₹ 0.00'}</small>
          </td>
          <td style="padding:8px 10px; text-align:center; color:#2563eb; background:#eff6ff;">
            <strong>${manualPcs > 0 ? `+${manualPcs} Notes` : '0 Notes'}</strong><br><small>${manualVal > 0 ? `+ ${CurrencyUtil.formatINR(manualVal)}` : '₹ 0.00'}</small>
          </td>
          <td style="padding:8px 10px; text-align:center; color:#dc2626; background:#fef2f2;">
            <strong>${wdrPcs > 0 ? `−${wdrPcs} Notes` : '0 Notes'}</strong><br><small>${wdrVal > 0 ? `− ${CurrencyUtil.formatINR(wdrVal)}` : '₹ 0.00'}</small>
          </td>
          <td style="padding:8px 10px; text-align:center; background:#e0e7ff; color:#3730a3;">
            <strong>${expectedPcs} Notes</strong><br><small>${CurrencyUtil.formatINR(expectedVal)}</small>
          </td>
          <td style="padding:8px 10px; text-align:center; color:#0369a1; background:#f0f9ff;">
            <strong>${counterPcs} Notes</strong><br><small>${CurrencyUtil.formatINR(counterVal)}</small>
          </td>
          <td style="padding:8px 10px; text-align:center; background:#f8fafc;">
            ${statusBadge}
          </td>
        </tr>
      `;
    }).join('');

    const grandDiffVal = totalCountedVal - totalExpectedVal;
    const grandDiffPcs = totalCountedPcs - totalExpectedPcs;
    let grandStatusText = '✓ Perfect Balance (No Shortage / Surplus)';
    if (grandDiffVal > 0) grandStatusText = `+${grandDiffPcs} Excess Notes (+${CurrencyUtil.formatINR(grandDiffVal)})`;
    else if (grandDiffVal < 0) grandStatusText = `${grandDiffPcs} Short Notes (${CurrencyUtil.formatINR(grandDiffVal)})`;

    area.innerHTML = `
      <div style="font-family:'Segoe UI',sans-serif; color:#0f172a; padding:15px;">
        <div style="text-align:center; border-bottom:2px solid #0f172a; padding-bottom:10px; margin-bottom:12px;">
          <h2 style="margin:0; font-size:1.3rem; color:var(--csp-navy); font-weight:900;">${s.kioskName}</h2>
          <p style="margin:2px 0; font-size:0.85rem; color:#475569;">State Bank of India | KO Code: <strong>${s.koCode}</strong> | BC: ${s.bcPartner}</p>
          <div style="font-size:0.8rem; color:#64748b; margin-top:4px;">Date: <strong>${now.toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}</strong> • Time: <strong>${now.toLocaleTimeString('en-IN')}</strong></div>
          <div style="display:inline-block; background:#0f172a; color:#fff; font-size:0.8rem; font-weight:800; padding:4px 14px; border-radius:4px; margin-top:6px; letter-spacing:0.5px;">
            DAILY CASH DRAWER &amp; DENOMINATION AUDIT CERTIFICATE
          </div>
        </div>

        <table style="width:100%; border-collapse:collapse; font-size:0.82rem; margin-bottom:16px;">
          <thead>
            <tr style="background:#0f172a; color:#ffffff; font-size:0.8rem;">
              <th style="padding:8px 10px; text-align:left;">Denomination</th>
              <th style="padding:8px 10px; text-align:center; background:#1e293b;">Opening Notes</th>
              <th style="padding:8px 10px; text-align:center; background:#064e3b; color:#4ade80;">Customer Dep (+)</th>
              <th style="padding:8px 10px; text-align:center; background:#1e3a8a; color:#38bdf8;">Notes Added (+)</th>
              <th style="padding:8px 10px; text-align:center; background:#7f1d1d; color:#f87171;">Customer Wdr (−)</th>
              <th style="padding:8px 10px; text-align:center; background:#312e81; color:#c7d2fe;">Expected In Drawer</th>
              <th style="padding:8px 10px; text-align:center; background:#0369a1; color:#ffffff;">Counter Physical</th>
              <th style="padding:8px 10px; text-align:center; background:#334155; color:#ffffff;">Status</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHTML}
          </tbody>
          <tfoot>
            <tr style="background:#f1f5f9; font-weight:900; border-top:2.5px solid #0f172a;">
              <td style="padding:9px 10px; font-weight:900;">GRAND TOTAL</td>
              <td style="padding:9px 10px; text-align:center;">
                <strong>${totalOpenPcs} Notes</strong><br><small style="color:#64748b;">${CurrencyUtil.formatINR(totalOpenVal)}</small>
              </td>
              <td style="padding:9px 10px; text-align:center; color:#16a34a; background:#f0fdf4;">
                <strong>+${totalDepPcs} Notes</strong><br><small>+ ${CurrencyUtil.formatINR(totalDepVal)}</small>
              </td>
              <td style="padding:9px 10px; text-align:center; color:#2563eb; background:#eff6ff;">
                <strong>+${totalAddedPcs} Notes</strong><br><small>+ ${CurrencyUtil.formatINR(totalAddedVal)}</small>
              </td>
              <td style="padding:9px 10px; text-align:center; color:#dc2626; background:#fef2f2;">
                <strong>−${totalOutflowPcs} Notes</strong><br><small>− ${CurrencyUtil.formatINR(totalOutflowVal)}</small>
              </td>
              <td style="padding:9px 10px; text-align:center; background:#e0e7ff; color:#3730a3;">
                <strong>${totalExpectedPcs} Notes</strong><br><small>${CurrencyUtil.formatINR(totalExpectedVal)}</small>
              </td>
              <td style="padding:9px 10px; text-align:center; color:#0369a1; background:#f0f9ff;">
                <strong>${totalCountedPcs} Notes</strong><br><small>${CurrencyUtil.formatINR(totalCountedVal)}</small>
              </td>
              <td style="padding:9px 10px; text-align:center;">
                <span style="font-size:0.8rem; font-weight:900; color:${grandDiffVal === 0 ? '#16a34a' : (grandDiffVal > 0 ? '#2563eb' : '#dc2626')};">
                  ${grandDiffVal === 0 ? '✓ Balanced' : (grandDiffVal > 0 ? `+${grandDiffPcs}` : `${grandDiffPcs}`)}
                </span>
              </td>
            </tr>
          </tfoot>
        </table>

        <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:6px; padding:12px; margin-bottom:14px; font-size:0.82rem;">
          <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
            <span>Expected Drawer Physical Cash:</span>
            <strong>${CurrencyUtil.formatINR(totalExpectedVal)}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
            <span>Actual Counted Physical Cash:</span>
            <strong style="color:#0369a1;">${CurrencyUtil.formatINR(totalCountedVal)}</strong>
          </div>
          <div style="display:flex; justify-content:space-between; border-top:1px dashed #cbd5e1; padding-top:4px;">
            <span>Cash Drawer Variance:</span>
            <strong style="color:${grandDiffVal === 0 ? '#16a34a' : (grandDiffVal > 0 ? '#2563eb' : '#dc2626')};">${grandStatusText}</strong>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; margin-top:28px; padding-top:10px; border-top:1px dashed #94a3b8; font-size:0.8rem; color:#475569;">
          <div>
            <div>_____________________________</div>
            <div style="margin-top:4px; font-weight:700;">Cashier / Operator Signature</div>
          </div>
          <div style="text-align:right;">
            <div>_____________________________</div>
            <div style="margin-top:4px; font-weight:700;">Branch Manager / Auditor</div>
          </div>
        </div>
      </div>
    `;

    m.classList.add('show');
  },

        <div style="display:flex; justify-content:space-between; margin-top:25px; padding-top:15px; border-top:1px dashed #94a3b8; font-size:0.8rem;">
          <div>
            <p style="margin:0;">Operator Signature: _______________________</p>
            <p style="margin:2px 0; color:#64748b; font-size:0.75rem;">(${s.operatorName} - CSP Agent)</p>
          </div>
          <div style="text-align:right;">
            <p style="margin:0;">Branch Officer / Auditor: _______________________</p>
            <p style="margin:2px 0; color:#64748b; font-size:0.75rem;">(SBI Link Branch Kanpur)</p>
          </div>
        </div>
      </div>
    `;

    m.classList.add('show');
  },

  closeDenomReportModal() {
    AudioSynth.play(400, 0.04);
    const m = document.getElementById('denomReportModal');
    if (m) m.classList.remove('show');
  },

  printNoteVoucher() {
    this.openDenomReportModal();
  },

  showDrawerVoucherSlip(entry) {
    const s = Storage.getSettings();
    const container = document.getElementById('receiptContent');
    const modal = document.getElementById('receiptModal');
    if (!container || !modal) return;

    let denomDetails = '';
    let denoms = entry.denominations;
    if (!denoms || Object.values(denoms).every(v => !v || v === 0)) {
      if (entry.cr > 0) denoms = decomposeAmountToNotes(entry.cr);
      else if (entry.dr > 0) denoms = decomposeAmountToNotes(entry.dr);
    }

    if (denoms) {
      for (const [d, count] of Object.entries(denoms)) {
        if (count > 0) {
          const plural = count === 1 ? 'Note' : 'Notes';
          denomDetails += `<tr><td>${count} ${plural} of ₹${d} Note</td><td style="text-align:center;">${count} pcs</td><td style="text-align:right;">₹${(parseInt(d, 10) * count).toFixed(2)}</td></tr>`;
        }
      }
    }

    container.innerHTML = `
      <div style="text-align:center; border-bottom:1.5px dashed #000; padding-bottom:10px; margin-bottom:10px;">
        <h3 style="font-size:1.05rem; margin-bottom:2px;">${s.kioskName.toUpperCase()}</h3>
        <p style="font-size:0.75rem; font-weight:bold; letter-spacing:0.5px;">PHYSICAL CASH DRAWER ACTIVITY VOUCHER</p>
        <p style="font-size:0.7rem; color:#475569;">${s.branchName}</p>
      </div>

      <div style="font-size:0.76rem; display:flex; flex-direction:column; gap:4px; border-bottom:1px dashed #64748b; padding-bottom:8px; margin-bottom:10px;">
        <div style="display:flex; justify-content:space-between;"><span>DATE &amp; TIME:</span><strong>${entry.date} ${entry.time}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span>OPERATION:</span><strong style="color:#0284c7;">${entry.badgeText}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span>DESCRIPTION:</span><strong>${entry.desc}</strong></div>
      </div>

      ${denomDetails ? `
        <p style="font-size:0.72rem; font-weight:bold; margin-bottom:4px;">PHYSICAL NOTES BREAKDOWN:</p>
        <table style="width:100%; font-size:0.74rem; border-collapse:collapse; margin-bottom:8px;">
          <thead><tr style="border-bottom:1px solid #000;"><th>Note Denomination</th><th style="text-align:center;">Quantity</th><th style="text-align:right;">Subtotal</th></tr></thead>
          <tbody>${denomDetails}</tbody>
        </table>
      ` : `<div style="font-size:0.75rem; margin-bottom:8px;"><strong>Breakdown:</strong> ${entry.denomsText || '-'}</div>`}

      <div style="border-top:1.5px solid #000; border-bottom:1.5px solid #000; padding:8px 0; margin:10px 0; display:flex; justify-content:space-between; font-weight:900; font-size:1.05rem;">
        <span>${entry.cr > 0 ? 'CASH INFLOW (RECEIVED):' : 'CASH OUTFLOW (DISBURSED):'}</span>
        <span>${CurrencyUtil.formatINR(entry.cr > 0 ? entry.cr : entry.dr)}</span>
      </div>

      <div style="display:flex; justify-content:space-between; font-size:0.8rem; font-weight:800; margin-bottom:10px; color:#1e1b4b;">
        <span>UPDATED DRAWER BALANCE:</span>
        <span>${CurrencyUtil.formatINR(entry.balance)}</span>
      </div>

      <div style="text-align:center; font-size:0.7rem; color:#475569; border-top:1px dashed #64748b; padding-top:8px;">
        <p>KO Code: ${s.koCode} | Agent: ${s.operatorName}</p>
        <p>*** Cash Verification Slip ***</p>
      </div>
    `;

    modal.classList.add('show');
  },

  // MODULE 4: DAILY BC TRANSACTION REGISTER
  setRegisterDateFilter(filterType, btn) {
    AudioSynth.play(700, 0.03);
    this.registerFilter.date = filterType;
    document.querySelectorAll('#regDatePillGroup .date-pill-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    this.renderDailyRegister();
  },

  setRegisterCustomDate(dateVal) {
    if (!dateVal) return;
    AudioSynth.play(700, 0.03);
    this.registerFilter.date = dateVal;
    document.querySelectorAll('#regDatePillGroup .date-pill-btn').forEach(b => b.classList.remove('active'));
    this.renderDailyRegister();
  },

  applyRegisterFilters() {
    this.registerFilter.search = document.getElementById('regSearchInput')?.value.trim().toLowerCase() || '';
    this.registerFilter.service = document.getElementById('regServiceFilter')?.value || 'ALL';
    this.registerFilter.bank = document.getElementById('regBankFilter')?.value || 'ALL';
    this.renderDailyRegister();
  },

  renderDailyRegister() {
    const list = Storage.getBcTransactions();
    const today = new Date().toISOString().split('T')[0];

    const filtered = list.filter(t => {
      if (this.registerFilter.date === 'TODAY' && t.date !== today) return false;
      if (this.registerFilter.date !== 'TODAY' && this.registerFilter.date !== 'ALL' && t.date !== this.registerFilter.date) return false;

      if (this.registerFilter.service !== 'ALL' && t.serviceCode !== this.registerFilter.service) return false;
      if (this.registerFilter.bank !== 'ALL' && !t.bank.toLowerCase().includes(this.registerFilter.bank.toLowerCase())) return false;

      if (this.registerFilter.search) {
        const q = this.registerFilter.search;
        const inName = t.customerName.toLowerCase().includes(q);
        const inRrn = t.rrn.includes(q);
        const inMobile = t.customerMobile.includes(q);
        const inAcc = t.maskedAccount.includes(q);
        if (!inName && !inRrn && !inMobile && !inAcc) return false;
      }
      return true;
    });

    let totalDr = 0;
    let totalCr = 0;
    let totalComm = 0;
    let withdrawalsCount = 0;
    let depositsCount = 0;

    filtered.forEach(t => {
      totalDr += t.dr;
      totalCr += t.cr;
      totalComm += t.commission;
      if (t.dr > 0) withdrawalsCount++;
      if (t.cr > 0) depositsCount++;
    });

    const totalCount = filtered.length;

    // Update 4 KPI Cards
    document.getElementById('kpiTotalTxnCount').innerText = totalCount;
    document.getElementById('kpiTxnBreakdown').innerText = `${withdrawalsCount} Debits • ${depositsCount} Credits`;
    document.getElementById('kpiTotalCashOut').innerText = CurrencyUtil.formatINR(totalDr);
    document.getElementById('kpiTotalCashIn').innerText = CurrencyUtil.formatINR(totalCr);
    document.getElementById('kpiTotalCommission').innerText = CurrencyUtil.formatINR(totalComm);

    // Update Grand Total Row
    document.getElementById('regGrandTotalDr').innerText = CurrencyUtil.formatINR(totalDr);
    document.getElementById('regGrandTotalCr').innerText = CurrencyUtil.formatINR(totalCr);
    // regGrandTotalComm removed from table

    // Render Table Rows
    const tbody = document.getElementById('dailyRegisterTableBody');
    if (!tbody) return;

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="10" style="text-align:center; padding:24px; color:#64748b;">No transactions recorded today.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((t, idx) => {
      let badgeClass = 'badge-aeps-cash';
      let badgeLabel = t.serviceBadge || 'A_AEPS_CASH';
      if (t.serviceCode === 'AEPS_DEPOSIT') badgeClass = 'badge-aeps-deposit';
      else if (t.serviceCode === 'MICRO_ATM' || t.serviceCode === 'MICRO_ATM_DEP') badgeClass = 'badge-micro-atm';
      else if (t.serviceCode === 'DMT_TRANSFER') badgeClass = 'badge-money-transfer';

      return `
        <tr>
          <td><strong>${idx + 1}</strong></td>
          <td>
            <strong>${t.time}</strong><br>
            <small style="color:#64748b;">${t.date}</small>
          </td>
          <td>
            <strong>${t.rrn}</strong><br>
            <small style="color:#64748b;">Stan: ${t.stan}</small>
          </td>
          <td>
            <span class="badge-service-chip ${badgeClass}">${badgeLabel}</span>
          </td>
          <td>
            <strong>${t.customerName}</strong><br>
            <small style="color:#64748b;">${t.customerMobile}</small>
          </td>
          <td><code>${t.maskedAccount}</code></td>
          <td>${t.bank}</td>
          <td class="amt-dr">${t.dr > 0 ? CurrencyUtil.formatINR(t.dr) : '−'}</td>
          <td class="amt-cr">${t.cr > 0 ? CurrencyUtil.formatINR(t.cr) : '−'}</td>
          <td style="text-align:center;">
            <button type="button" class="btn-slip-action" onclick="App.showReceiptSlip(${JSON.stringify(t).replace(/"/g, '&quot;')})">
              📄 Slip
            </button>
          </td>
        </tr>
      `;
    }).join('');


  },

  exportRegisterCSV() {
    AudioSynth.play(700, 0.05);
    const list = Storage.getBcTransactions();
    let csv = `STATE BANK OF INDIA - BC DAILY TRANSACTION REGISTER\n\n`;
    csv += `#,Time,Date,RRN,STAN,Service,Customer Name,Mobile,Account,Bank,Debit (DR),Credit (CR)\n`;
    list.forEach((t, i) => {
      csv += `${i+1},"${t.time}","${t.date}","${t.rrn}","${t.stan}","${t.serviceCode}","${t.customerName}","${t.customerMobile}","${t.maskedAccount}","${t.bank}",${t.dr},${t.cr}\n`;
    });
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SBI_CSP_Register_${Date.now()}.csv`;
    a.click();
    Toast.show('CSV Download', 'Daily register exported successfully!', 'success');
  },

  printDailyRegister() {
    window.print();
  },

  // MODULE 5: ONLINE MONEY MANAGEMENT (ISOLATED UPI CASH IN / CASH OUT)
  selectUpiMode(mode) {
    AudioSynth.play(600, 0.04);
    this.onlineEngine.mode = mode;

    const cardIn = document.getElementById('modeCardCashIn');
    const cardOut = document.getElementById('modeCardCashOut');
    const selectCat = document.getElementById('onlineServiceCategory');

    if (mode === 'UPI_CASH_IN') {
      if (cardIn) cardIn.classList.add('active', 'mode-cashin');
      if (cardOut) cardOut.classList.remove('active', 'mode-cashout');
      if (selectCat) selectCat.value = 'UPI Cash In (Cash Received ➔ Transfer UPI)';
    } else {
      if (cardIn) cardIn.classList.remove('active', 'mode-cashin');
      if (cardOut) cardOut.classList.add('active', 'mode-cashout');
      if (selectCat) selectCat.value = 'UPI Cash Out (Scan QR ➔ Dispense Cash)';
    }

    this.recalculateOnlineEngine();
  },

  onServiceCategoryChange(val) {
    AudioSynth.play(650, 0.04);
    const cardIn = document.getElementById('modeCardCashIn');
    const cardOut = document.getElementById('modeCardCashOut');

    if (val && val.includes('Cash Out')) {
      this.onlineEngine.mode = 'UPI_CASH_OUT';
      if (cardIn) cardIn.classList.remove('active', 'mode-cashin');
      if (cardOut) cardOut.classList.add('active', 'mode-cashout');
    } else {
      this.onlineEngine.mode = 'UPI_CASH_IN';
      if (cardIn) cardIn.classList.add('active', 'mode-cashin');
      if (cardOut) cardOut.classList.remove('active', 'mode-cashout');
    }

    this.recalculateOnlineEngine();
  },

  selectOnlineChannel(channel, btn) {
    AudioSynth.play(600, 0.04);
    this.onlineEngine.channel = channel;
    document.querySelectorAll('.channel-chip-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    this.recalculateOnlineEngine();
  },

  recalculateOnlineEngine() {
    const baseInput = document.getElementById('onlineBaseAmount');
    const base = baseInput ? (parseFloat(baseInput.value) || 0) : 2500;
    const mode = this.onlineEngine.mode || 'UPI_CASH_IN';

    this.onlineEngine.baseAmount = base;
    this.onlineEngine.fee = 0;
    this.onlineEngine.gst = 0;
    this.onlineEngine.totalDebit = base;

    const elTitle = document.getElementById('onlineCalcSheetTitle');
    const elLblBase = document.getElementById('lblOnlineBase');
    const elLblTotal = document.getElementById('lblOnlineTotalDebit');
    const elBannerSub = document.getElementById('dispOnlineBannerSub');
    const elBtn = document.getElementById('btnProcessOnline');

    if (mode === 'UPI_CASH_OUT') {
      if (elTitle) elTitle.innerText = 'Digital Settlement Sheet (UPI Cash Out)';
      if (elLblBase) elLblBase.innerText = 'Scanned QR Amount:';
      if (elLblTotal) elLblTotal.innerText = 'Cash Paid to Customer:';
      if (elBannerSub) elBannerSub.innerText = 'Digital Settlement Received into Bank A/C';
      if (elBtn) {
        elBtn.innerHTML = '<span>📤</span> Process UPI Cash Out &amp; Print Slip';
        elBtn.style.background = 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)';
      }
    } else {
      if (elTitle) elTitle.innerText = 'Digital Settlement Sheet (UPI Cash In)';
      if (elLblBase) elLblBase.innerText = 'Base UPI Transfer Amount:';
      if (elLblTotal) elLblTotal.innerText = 'Cash Received from Customer:';
      if (elBannerSub) elBannerSub.innerText = 'Direct Instant NPCI VPA Settlement';
      if (elBtn) {
        elBtn.innerHTML = '<span>📥</span> Process UPI Cash In &amp; Print Slip';
        elBtn.style.background = 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)';
      }
    }

    const dispBase = document.getElementById('dispOnlineBase');
    const dispTotal = document.getElementById('dispOnlineTotalDebit');
    const dispBig = document.getElementById('dispOnlineNetBig');

    if (dispBase) dispBase.innerText = CurrencyUtil.formatINR(base);
    if (dispTotal) dispTotal.innerText = CurrencyUtil.formatINR(base);
    if (dispBig) dispBig.innerText = CurrencyUtil.formatINR(base);
  },

  processOnlineTransaction() {
    const name = document.getElementById('onlinePayerName')?.value.trim() || 'UPI Customer';
    const mobile = document.getElementById('onlinePayerMobile')?.value.trim() || '9876501234';
    const upiId = document.getElementById('onlineUpiId')?.value.trim() || (mobile + '@upi');
    const service = document.getElementById('onlineServiceCategory')?.value || 'UPI Cash In';
    const base = this.onlineEngine.baseAmount;
    const mode = this.onlineEngine.mode || 'UPI_CASH_IN';

    if (base <= 0) {
      AudioSynth.error();
      Toast.show('Invalid Amount', 'Please enter a valid transaction amount', 'error');
      return;
    }

    AudioSynth.success();
    const now = new Date();
    const txn = {
      id: Date.now(),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: now.toISOString().split('T')[0],
      txnId: 'TXN-UPI-' + Math.floor(100000 + Math.random() * 900000),
      utr: `UPI/${Math.floor(100000000000 + Math.random() * 900000000000)}/SBIN`,
      mode: mode,
      channel: 'UPI',
      customerName: name,
      customerMobile: mobile,
      upiId: upiId,
      service: service,
      baseAmount: base,
      fee: 0,
      gst: 0,
      totalPaid: base,
      type: mode === 'UPI_CASH_OUT' ? 'CASH_OUT' : 'CASH_IN'
    };

    Storage.addOnlineTransaction(txn);

    let curBal = Storage.getOnlineWalletBalance();
    if (mode === 'UPI_CASH_OUT') {
      curBal += base;
    } else {
      curBal -= base;
    }
    Storage.saveOnlineWalletBalance(curBal);

    this.showOnlineReceiptSlip(txn);
    Toast.show(
      mode === 'UPI_CASH_OUT' ? 'UPI Cash Out Successful' : 'UPI Cash In Successful',
      `Digital settlement of ${CurrencyUtil.formatINR(base)} completed`,
      'success'
    );

    this.renderOnlineTransactions();
  },

  renderOnlineTransactions() {
    const list = Storage.getOnlineTransactions();
    const bankOpening = Storage.getBankOpening();

    let turnover = 0;
    let bankNetFlow = 0;

    list.forEach(t => {
      turnover += (t.baseAmount || t.totalPaid);
      if (t.mode === 'UPI_CASH_OUT' || (t.service && t.service.includes('Cash Out'))) {
        bankNetFlow += (t.baseAmount || t.totalPaid);
      } else {
        bankNetFlow -= (t.baseAmount || t.totalPaid);
      }
    });

    const currentBankBalance = bankOpening + bankNetFlow;

    const wBalDisp = document.getElementById('onlineWalletBalanceDisplay');
    const toDisp = document.getElementById('onlineTodayTurnoverDisplay');
    const countDisp = document.getElementById('onlineTodayCount');

    if (wBalDisp) wBalDisp.innerText = CurrencyUtil.formatINR(currentBankBalance);
    if (toDisp) toDisp.innerText = CurrencyUtil.formatINR(turnover);
    if (countDisp) countDisp.innerText = list.length;

    const dispBankOpen = document.getElementById('dispBankOpeningSub');
    if (dispBankOpen) dispBankOpen.innerText = CurrencyUtil.formatINR(bankOpening);

    const dispBankFlow = document.getElementById('dispBankNetFlowSub');
    if (dispBankFlow) {
      const sign = bankNetFlow >= 0 ? '+' : '−';
      dispBankFlow.innerText = `${sign}${CurrencyUtil.formatINR(Math.abs(bankNetFlow))}`;
      dispBankFlow.style.color = bankNetFlow >= 0 ? '#16a34a' : '#dc2626';
    }

    const headerBankDisp = document.getElementById('headerBankAccountDisplay');
    if (headerBankDisp) headerBankDisp.innerText = CurrencyUtil.formatINR(currentBankBalance);

    const inpBankOpen = document.getElementById('inpBankOpeningBal');
    if (inpBankOpen && !inpBankOpen.value) inpBankOpen.value = bankOpening;

    const tbody = document.getElementById('onlineTransactionsTableBody');
    if (!tbody) return;

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:18px; color:#64748b;">No online transactions recorded yet</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(t => {
      const isOut = t.mode === 'UPI_CASH_OUT' || (t.service && t.service.includes('Cash Out'));
      const badgeClass = isOut ? 'badge-upi-out' : 'badge-upi-in';
      const badgeText = isOut ? '📤 UPI Cash Out' : '📥 UPI Cash In';
      const safeTxn = JSON.stringify(t).replace(/"/g, '&quot;');

      return `
        <tr>
          <td><strong>${t.time}</strong><br><small style="color:#64748b;">${t.date}</small></td>
          <td><strong>${t.txnId}</strong><br><small style="color:#4338ca; font-weight:600;">${t.utr}</small></td>
          <td><span class="badge-service-chip ${badgeClass}">${badgeText}</span></td>
          <td><strong>${t.customerName}</strong><br><small style="color:#64748b;">${t.customerMobile} ${t.upiId ? '• ' + t.upiId : ''}</small></td>
          <td style="font-size:0.8rem;">${t.service}</td>
          <td style="text-align:right; font-weight:800; color:${isOut ? '#dc2626' : '#15803d'};">${CurrencyUtil.formatINR(t.baseAmount || t.totalPaid)}</td>
          <td style="text-align:center;">
            <button type="button" class="btn-slip-action" onclick="App.showOnlineReceiptSlip(${safeTxn})">
              📄 Slip
            </button>
          </td>
        </tr>
      `;
    }).join('');
  },

  exportOnlineCSV() {
    AudioSynth.play(700, 0.05);
    const list = Storage.getOnlineTransactions();
    let csv = `ONLINE DIGITAL TRANSACTIONS REGISTER (UPI CASH IN / CASH OUT)\n\n`;
    csv += `Date,Time,Txn ID,UTR,Mode,Customer Name,Mobile,UPI ID,Service,Transfer Amount\n`;
    list.forEach(t => {
      csv += `"${t.date}","${t.time}","${t.txnId}","${t.utr}","${t.mode || ''}","${t.customerName}","${t.customerMobile}","${t.upiId || ''}","${t.service}",${t.baseAmount || t.totalPaid}\n`;
    });
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `UPI_Online_Ledger_${Date.now()}.csv`;
    a.click();
    Toast.show('CSV Download', 'Online ledger exported successfully!', 'success');
  },

  // MODULE 6: DAY CASH RECONCILIATION TALLY
  recalculateDayTally() {
    const balances = this.updateHeaderBalances();
    const expected = balances.currentCashInHand;

    document.getElementById('tallyDayOpeningDisp').innerText = CurrencyUtil.formatINR(balances.cashOpening);
    document.getElementById('tallyDepositsDisp').innerText = `+ ${CurrencyUtil.formatINR(balances.depositsToday)}`;
    document.getElementById('tallyWithdrawalsDisp').innerText = `− ${CurrencyUtil.formatINR(balances.withdrawalsToday)}`;
    document.getElementById('tallyExpectedDisp').innerText = CurrencyUtil.formatINR(expected);

    document.getElementById('tallyVarianceText').innerText = '✅ Balanced';
    document.getElementById('tallyVarianceAmt').innerText = 'Physical drawer cash matches system books';
  },

  // THERMAL RECEIPT SLIPS
  showReceiptSlip(txn) {
    const s = Storage.getSettings();
    const container = document.getElementById('receiptContent');
    const modal = document.getElementById('receiptModal');
    if (!container || !modal) return;

    let denomRows = '';
    if (txn.denominations) {
      for (const [d, count] of Object.entries(txn.denominations)) {
        if (count > 0) {
          const plural = count === 1 ? 'Note' : 'Notes';
          denomRows += `<tr><td>${count} ${plural} of ₹${d}</td><td style="text-align:center;">${count}</td><td style="text-align:right;">₹${(parseInt(d, 10) * count).toFixed(2)}</td></tr>`;
        }
      }
    }

    container.innerHTML = `
      <div style="text-align:center; border-bottom:1.5px dashed #000; padding-bottom:10px; margin-bottom:10px;">
        <h3 style="font-size:1.05rem; margin-bottom:2px;">${s.kioskName.toUpperCase()}</h3>
        <p style="font-size:0.75rem; font-weight:bold;">BUSINESS CORRESPONDENT CUSTOMER RECEIPT</p>
        <p style="font-size:0.7rem; color:#475569;">${s.branchName}</p>
      </div>

      <div style="font-size:0.76rem; display:flex; flex-direction:column; gap:4px; border-bottom:1px dashed #64748b; padding-bottom:8px; margin-bottom:10px;">
        <div style="display:flex; justify-content:space-between;"><span>RRN:</span><strong>${txn.rrn}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span>STAN:</span><strong>${txn.stan}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span>DATE &amp; TIME:</span><span>${txn.date} ${txn.time}</span></div>
        <div style="display:flex; justify-content:space-between;"><span>SERVICE:</span><strong style="color:#0284c7;">${txn.serviceBadge || txn.serviceCode}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span>CUSTOMER:</span><strong>${txn.customerName}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span>ACCOUNT:</span><span>${txn.maskedAccount}</span></div>
        <div style="display:flex; justify-content:space-between;"><span>BANK:</span><strong>${txn.bank}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span>STATUS:</span><strong style="color:#16a34a;">SUCCESS / COMPLETED</strong></div>
      </div>

      ${denomRows ? `
        <p style="font-size:0.72rem; font-weight:bold; margin-bottom:4px;">PHYSICAL NOTES BREAKDOWN:</p>
        <table style="width:100%; font-size:0.74rem; border-collapse:collapse; margin-bottom:8px;">
          <thead><tr style="border-bottom:1px solid #000;"><th>Denomination</th><th style="text-align:center;">Count</th><th style="text-align:right;">Subtotal</th></tr></thead>
          <tbody>${denomRows}</tbody>
        </table>
      ` : ''}

      <div style="border-top:1.5px solid #000; border-bottom:1.5px solid #000; padding:8px 0; margin:10px 0; display:flex; justify-content:space-between; font-weight:900; font-size:1.05rem;">
        <span>${txn.dr > 0 ? 'CASH DISBURSED (PAID):' : 'CASH RECEIVED (DEPOSIT):'}</span>
        <span>${CurrencyUtil.formatINR(txn.dr > 0 ? txn.dr : txn.cr)}</span>
      </div>

      <p style="font-size:0.72rem; font-style:italic; margin-bottom:8px;">
        AMOUNT IN WORDS: ${CurrencyUtil.numberToWords(txn.dr > 0 ? txn.dr : txn.cr)}
      </p>

      <div style="text-align:center; font-size:0.7rem; color:#475569; border-top:1px dashed #64748b; padding-top:8px;">
        <p>KO Code: ${s.koCode} | Agent: ${s.operatorName}</p>
        <p>*** Please keep this slip for your transaction records ***</p>
      </div>
    `;
    modal.classList.add('show');
  },

  showOnlineReceiptSlip(txn) {
    const s = Storage.getSettings();
    const container = document.getElementById('receiptContent');
    const modal = document.getElementById('receiptModal');
    if (!container || !modal) return;

    const isOut = txn.mode === 'UPI_CASH_OUT' || (txn.service && txn.service.includes('Cash Out'));
    const modeTitle = isOut ? 'UPI CASH OUT (QR SCAN WITHDRAWAL)' : 'UPI CASH IN (DIRECT TRANSFER)';
    const headerColor = isOut ? '#991b1b' : '#15803d';

    container.innerHTML = `
      <div style="text-align:center; border-bottom:1.5px dashed ${headerColor}; padding-bottom:10px; margin-bottom:10px;">
        <h3 style="font-size:1.05rem; color:#1e1b4b;">${s.kioskName.toUpperCase()}</h3>
        <p style="font-size:0.75rem; font-weight:bold; color:${headerColor}; letter-spacing:0.5px;">${modeTitle}</p>
        <p style="font-size:0.7rem; color:#64748b;">BANK ACCOUNT / NPCI UPI SETTLEMENT</p>
      </div>

      <div style="font-size:0.76rem; display:flex; flex-direction:column; gap:4px; border-bottom:1px dashed #64748b; padding-bottom:8px; margin-bottom:10px;">
        <div style="display:flex; justify-content:space-between;"><span>TXN ID:</span><strong>${txn.txnId}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span>NPCI UTR:</span><strong style="color:#1e1b4b;">${txn.utr}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span>CUSTOMER NAME:</span><strong>${txn.customerName}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span>MOBILE NO:</span><span>${txn.customerMobile}</span></div>
        ${txn.upiId ? `<div style="display:flex; justify-content:space-between;"><span>UPI ID / VPA:</span><strong>${txn.upiId}</strong></div>` : ''}
        <div style="display:flex; justify-content:space-between;"><span>PAYMENT MODE:</span><strong>${isOut ? 'UPI QR SCAN (CASH OUT)' : 'CASH TO UPI (CASH IN)'}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span>DATE &amp; TIME:</span><span>${txn.date} ${txn.time}</span></div>
      </div>

      <div style="border-top:1.5px solid #1e1b4b; border-bottom:1.5px solid #1e1b4b; padding:8px 0; margin:10px 0; display:flex; justify-content:space-between; font-weight:900; font-size:1.05rem; color:${headerColor};">
        <span>${isOut ? 'CASH PAID TO CUSTOMER:' : 'TOTAL CASH RECEIVED:'}</span>
        <span>${CurrencyUtil.formatINR(txn.totalPaid || txn.baseAmount)}</span>
      </div>

      <div style="text-align:center; font-size:0.7rem; color:#64748b; border-top:1px dashed #64748b; padding-top:8px;">
        <p>Direct Instant UPI Settlement via NPCI</p>
        <p>Bank Account Linked Transaction</p>
        <p>*** Customer Copy ***</p>
      </div>
    `;
    modal.classList.add('show');
  },

  closeReceiptModal() {
    AudioSynth.play(400, 0.04);
    const m = document.getElementById('receiptModal');
    if (m) m.classList.remove('show');
  },

  toggleSound() {
    AudioSynth.soundEnabled = !AudioSynth.soundEnabled;
    Toast.show('Audio Sound', `Sound effects ${AudioSynth.soundEnabled ? 'Enabled' : 'Disabled'}`, 'info');
  },

  // ========================================================
  // KHATABOOK MODULE STATE & METHODS
  // ========================================================
  khataSelectedCustomerId: 1,
  khataFilter: 'ALL',
  khataSearchQuery: '',
  khataEntryCurrentType: 'GAVE',

  calculateCustomerBalance(customerId) {
    const customers = Storage.getKhataCustomers();
    const cust = customers.find(c => c.id === customerId);
    if (!cust) return { balance: 0, status: 'SETTLED', label: 'Settled', netRaw: 0 };

    let net = (cust.openingType === 'GIVE' ? -1 : 1) * (parseFloat(cust.openingBalance) || 0);
    const entries = Storage.getKhataEntries().filter(e => e.customerId === customerId);

    // Sort chronologically ascending to compute running balance
    entries.sort((a, b) => new Date(`${a.date} ${a.time}`) - new Date(`${b.date} ${b.time}`));

    entries.forEach(e => {
      const amt = parseFloat(e.amount) || 0;
      if (e.type === 'GAVE') {
        net += amt; // Customer owes you more (Receivable)
      } else {
        net -= amt; // Customer paid you (Payable decreases)
      }
    });

    if (net > 0) {
      return { balance: net, status: 'GET', label: "You'll Get", class: 'khata-chip-get', netRaw: net };
    } else if (net < 0) {
      return { balance: Math.abs(net), status: 'GIVE', label: "You'll Give", class: 'khata-chip-give', netRaw: net };
    } else {
      return { balance: 0, status: 'SETTLED', label: 'Settled', class: 'khata-chip-settled', netRaw: 0 };
    }
  },

  renderKhataBook() {
    const customers = Storage.getKhataCustomers();

    let totalYoullGet = 0;
    let totalYoullGive = 0;

    customers.forEach(c => {
      const b = this.calculateCustomerBalance(c.id);
      if (b.status === 'GET') {
        totalYoullGet += b.balance;
      } else if (b.status === 'GIVE') {
        totalYoullGive += b.balance;
      }
    });

    const netOutstanding = totalYoullGet - totalYoullGive;

    // Update KPI Bar
    const getDisp = document.getElementById('khataTotalYoullGetDisp');
    if (getDisp) getDisp.innerText = CurrencyUtil.formatINR(totalYoullGet);

    const giveDisp = document.getElementById('khataTotalYoullGiveDisp');
    if (giveDisp) giveDisp.innerText = CurrencyUtil.formatINR(totalYoullGive);

    const netDisp = document.getElementById('khataNetOutstandingDisp');
    if (netDisp) {
      if (netOutstanding >= 0) {
        netDisp.innerText = `+${CurrencyUtil.formatINR(netOutstanding)} (Net To Receive)`;
        netDisp.style.color = '#dc2626';
      } else {
        netDisp.innerText = `−${CurrencyUtil.formatINR(Math.abs(netOutstanding))} (Net To Pay)`;
        netDisp.style.color = '#16a34a';
      }
    }

    const countDisp = document.getElementById('khataTotalCustomersDisp');
    if (countDisp) countDisp.innerText = `${customers.length} Accounts`;

    // Ensure valid selected customer
    if (!customers.some(c => c.id === this.khataSelectedCustomerId)) {
      this.khataSelectedCustomerId = customers.length > 0 ? customers[0].id : null;
    }

    this.renderKhataCustomerList();
    this.renderKhataCustomerDetail();
  },

  setKhataFilter(filterType, btn) {
    AudioSynth.play(500, 0.04);
    this.khataFilter = filterType;
    document.querySelectorAll('.khata-filter-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    this.renderKhataCustomerList();
  },

  onKhataSearch(query) {
    this.khataSearchQuery = (query || '').toLowerCase().trim();
    this.renderKhataCustomerList();
  },

  renderKhataCustomerList() {
    const container = document.getElementById('khataCustomerListContainer');
    if (!container) return;

    let customers = Storage.getKhataCustomers();

    // Calculate balances for counts
    let countAll = customers.length;
    let countGet = 0;
    let countGive = 0;
    let countSettled = 0;

    customers.forEach(c => {
      const b = this.calculateCustomerBalance(c.id);
      if (b.status === 'GET') countGet++;
      else if (b.status === 'GIVE') countGive++;
      else countSettled++;
    });

    const btnAll = document.getElementById('filterKhataAll');
    if (btnAll) btnAll.innerText = `All (${countAll})`;
    const btnGet = document.getElementById('filterKhataGet');
    if (btnGet) btnGet.innerText = `You'll Get (${countGet})`;
    const btnGive = document.getElementById('filterKhataGive');
    if (btnGive) btnGive.innerText = `You'll Give (${countGive})`;
    const btnSettled = document.getElementById('filterKhataSettled');
    if (btnSettled) btnSettled.innerText = `Settled (${countSettled})`;

    // Filter by query
    if (this.khataSearchQuery) {
      customers = customers.filter(c => 
        c.name.toLowerCase().includes(this.khataSearchQuery) ||
        c.mobile.includes(this.khataSearchQuery) ||
        (c.address && c.address.toLowerCase().includes(this.khataSearchQuery))
      );
    }

    // Filter by tab
    if (this.khataFilter === 'GET') {
      customers = customers.filter(c => this.calculateCustomerBalance(c.id).status === 'GET');
    } else if (this.khataFilter === 'GIVE') {
      customers = customers.filter(c => this.calculateCustomerBalance(c.id).status === 'GIVE');
    } else if (this.khataFilter === 'SETTLED') {
      customers = customers.filter(c => this.calculateCustomerBalance(c.id).status === 'SETTLED');
    }

    if (customers.length === 0) {
      container.innerHTML = `
        <div style="text-align:center; padding:36px 16px; color:#64748b;">
          <div style="font-size:2rem; margin-bottom:8px;">🔍</div>
          <strong style="font-size:0.85rem; color:#334155;">No customers found</strong>
          <p style="font-size:0.75rem; margin:4px 0 0 0;">Try different search terms or clear filters</p>
        </div>
      `;
      return;
    }

    container.innerHTML = customers.map(c => {
      const b = this.calculateCustomerBalance(c.id);
      const isSelected = c.id === this.khataSelectedCustomerId;
      const initials = c.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

      let avatarBg = '#4f46e5';
      if (b.status === 'GET') avatarBg = '#ef4444';
      else if (b.status === 'GIVE') avatarBg = '#10b981';
      else avatarBg = '#64748b';

      return `
        <div class="khata-customer-card ${isSelected ? 'active' : ''}" onclick="App.selectKhataCustomer(${c.id})">
          <div class="khata-cust-left">
            <div class="khata-avatar" style="background:${avatarBg};">${initials}</div>
            <div class="khata-cust-meta">
              <h4>${c.name}</h4>
              <p>📞 ${c.mobile} • <small style="color:#64748b;">${c.category || 'Customer'}</small></p>
              ${c.address ? `<small style="color:#94a3b8; display:block;">📍 ${c.address}</small>` : ''}
            </div>
          </div>
          <div class="khata-cust-right ${b.class}">
            <span class="khata-chip-amount">${b.status === 'SETTLED' ? '₹ 0.00' : CurrencyUtil.formatINR(b.balance)}</span>
            <span class="khata-chip-label">${b.label}</span>
          </div>
        </div>
      `;
    }).join('');
  },

  selectKhataCustomer(id) {
    AudioSynth.play(600, 0.03);
    this.khataSelectedCustomerId = id;
    this.renderKhataCustomerList();
    this.renderKhataCustomerDetail();
  },

  renderKhataCustomerDetail() {
    const container = document.getElementById('khataCustomerDetailContainer');
    if (!container) return;

    const customers = Storage.getKhataCustomers();
    const cust = customers.find(c => c.id === this.khataSelectedCustomerId);

    if (!cust) {
      container.innerHTML = `
        <div class="khata-empty-state">
          <div class="khata-empty-state-icon">📖</div>
          <h3>Select a Customer or Add a New Account</h3>
          <p>View complete customer credit & debit ledger, transaction passbook, and send payment reminders</p>
          <button type="button" class="btn-confirm-action" style="width:auto; padding:10px 20px; margin:0 auto;" onclick="App.openAddKhataCustomerModal()">
            <span>➕</span> Add First Customer
          </button>
        </div>
      `;
      return;
    }

    const b = this.calculateCustomerBalance(cust.id);
    const initials = cust.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
    const allEntries = Storage.getKhataEntries().filter(e => e.customerId === cust.id);

    // Sort ascending for passbook calculation
    allEntries.sort((a, b) => new Date(`${a.date} ${a.time}`) - new Date(`${b.date} ${b.time}`));

    let running = (cust.openingType === 'GIVE' ? -1 : 1) * (parseFloat(cust.openingBalance) || 0);
    let totalGave = 0;
    let totalGot = 0;

    const rows = allEntries.map((e, idx) => {
      const amt = parseFloat(e.amount) || 0;
      let gaveAmt = 0;
      let gotAmt = 0;

      if (e.type === 'GAVE') {
        gaveAmt = amt;
        running += amt;
        totalGave += amt;
      } else {
        gotAmt = amt;
        running -= amt;
        totalGot += amt;
      }

      let runningBadge = '';
      if (running > 0) {
        runningBadge = `<span style="color:#dc2626; font-weight:800;">${CurrencyUtil.formatINR(running)} (You'll Get)</span>`;
      } else if (running < 0) {
        runningBadge = `<span style="color:#16a34a; font-weight:800;">${CurrencyUtil.formatINR(Math.abs(running))} (You'll Give)</span>`;
      } else {
        runningBadge = `<span style="color:#64748b; font-weight:700;">₹ 0.00 (Settled)</span>`;
      }

      return `
        <tr style="border-bottom:1px solid #e2e8f0;">
          <td style="font-weight:700; color:#64748b; text-align:center;">${idx + 1}</td>
          <td>
            <strong>${e.date}</strong><br>
            <small style="color:#64748b;">${e.time}</small>
          </td>
          <td>
            <div style="font-weight:700; color:#1e1b4b;">${e.description || 'Transaction Entry'}</div>
            <small style="color:#64748b;">Mode: <strong>${e.mode || 'Cash'}</strong> ${e.refNo ? '• Ref: ' + e.refNo : ''}</small>
          </td>
          <td style="text-align:right; font-weight:800; color:#dc2626; background:#fff5f5;">
            ${gaveAmt > 0 ? `− ${CurrencyUtil.formatINR(gaveAmt)}` : '−'}
          </td>
          <td style="text-align:right; font-weight:800; color:#16a34a; background:#f0fdf4;">
            ${gotAmt > 0 ? `+ ${CurrencyUtil.formatINR(gotAmt)}` : '−'}
          </td>
          <td style="text-align:right; font-weight:900;">
            ${runningBadge}
          </td>
          <td style="text-align:center;">
            <button type="button" class="btn-table-action" style="background:#fee2e2; color:#dc2626; border-color:#fca5a5; padding:3px 8px; font-size:0.75rem;" title="Delete this entry" onclick="App.deleteKhataEntry(${e.id})">
              ✕
            </button>
          </td>
        </tr>
      `;
    });

    let statusText = '';
    let statusColor = '#ffffff';
    let balanceValText = '';

    if (b.status === 'GET') {
      statusText = "YOU WILL GET (AAPKO LENE HAIN):";
      statusColor = '#f87171';
      balanceValText = CurrencyUtil.formatINR(b.balance);
    } else if (b.status === 'GIVE') {
      statusText = "YOU WILL GIVE (AAPKO DENE HAIN):";
      statusColor = '#4ade80';
      balanceValText = CurrencyUtil.formatINR(b.balance);
    } else {
      statusText = "ACCOUNT IS FULLY SETTLED:";
      statusColor = '#94a3b8';
      balanceValText = '₹ 0.00';
    }

    container.innerHTML = `
      <!-- Hero Banner -->
      <div class="khata-customer-hero">
        <div class="khata-hero-info">
          <div class="khata-hero-avatar">${initials}</div>
          <div class="khata-hero-details">
            <h3>${cust.name}</h3>
            <p>📞 +91 ${cust.mobile} • Category: <strong>${cust.category || 'Customer'}</strong></p>
            <p style="font-size:0.75rem; color:#94a3b8; margin-top:2px;">
              ${cust.address ? `📍 ${cust.address} • ` : ''}Account opened: ${cust.createdAt || 'Recent'}
            </p>
          </div>
        </div>
        <div class="khata-hero-balance-box">
          <div class="khata-hero-bal-title" style="color:${statusColor};">${statusText}</div>
          <div class="khata-hero-bal-val" style="color:${statusColor};">${balanceValText}</div>
        </div>
      </div>

      <!-- Action Buttons Bar -->
      <div class="khata-action-bar">
        <div class="khata-primary-btns">
          <button type="button" class="btn-khata-gave" onclick="App.openAddKhataEntryModal('GAVE')">
            <span>🔴</span> You Gave ₹ (Maine Diye)
          </button>
          <button type="button" class="btn-khata-got" onclick="App.openAddKhataEntryModal('GOT')">
            <span>🟢</span> You Got ₹ (Mujhe Mile)
          </button>
        </div>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn-khata-reminder" onclick="App.openKhataReminderModal()">
            <span>💬</span> Payment Reminder
          </button>
          <button type="button" class="btn-khata-sec" onclick="App.printKhataStatement()">
            <span>🖨️</span> Passbook Slip
          </button>
          <button type="button" class="btn-khata-sec" style="color:#dc2626; border-color:#fca5a5;" onclick="App.deleteCurrentKhataCustomer()">
            <span>🗑️</span> Delete
          </button>
        </div>
      </div>

      <!-- Passbook Table -->
      <div class="register-table-responsive" style="margin-top:14px; border:1px solid #e2e8f0; border-radius:8px;">
        <table class="table-csp-register">
          <thead>
            <tr style="background:#0f172a; color:#ffffff;">
              <th style="width:30px; text-align:center;">#</th>
              <th>Date &amp; Time</th>
              <th>Transaction Details / Note</th>
              <th style="text-align:right; color:#fca5a5; background:#1e1b4b;">You Gave (Diye −)</th>
              <th style="text-align:right; color:#86efac; background:#1e1b4b;">You Got (Mile +)</th>
              <th style="text-align:right;">Net Running Balance</th>
              <th style="text-align:center; width:50px;">Action</th>
            </tr>
          </thead>
          <tbody id="khataCustomerPassbookTbody">
            ${rows.length > 0 ? rows.join('') : `
              <tr>
                <td colspan="7" style="text-align:center; padding:30px; color:#64748b;">
                  No transactions recorded yet for this customer.<br>
                  Click <strong>🔴 You Gave ₹</strong> or <strong>🟢 You Got ₹</strong> above to add first transaction!
                </td>
              </tr>
            `}
          </tbody>
          <tfoot>
            <tr style="background:#f8fafc; font-weight:900; border-top:2px solid #0f172a;">
              <td colspan="3" style="text-align:right;">TOTAL TRANSACTIONS SUMMARY:</td>
              <td style="text-align:right; color:#dc2626; font-size:1rem;">− ${CurrencyUtil.formatINR(totalGave)}</td>
              <td style="text-align:right; color:#16a34a; font-size:1rem;">+ ${CurrencyUtil.formatINR(totalGot)}</td>
              <td style="text-align:right; font-size:1.05rem;" colspan="2">
                ${b.status === 'GET' ? `<span style="color:#dc2626;">Net: ${CurrencyUtil.formatINR(b.balance)} (You'll Get)</span>` : (b.status === 'GIVE' ? `<span style="color:#16a34a;">Net: ${CurrencyUtil.formatINR(b.balance)} (You'll Give)</span>` : `<span style="color:#64748b;">Account Settled</span>`)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    `;
  },

  // KHATABOOK MODAL CONTROLLERS
  openAddKhataCustomerModal() {
    AudioSynth.play(550, 0.04);
    document.getElementById('newKhataName').value = '';
    document.getElementById('newKhataMobile').value = '';
    document.getElementById('newKhataCategory').value = 'Customer';
    document.getElementById('newKhataOpenBal').value = '';
    document.getElementById('newKhataOpenType').value = 'GET';
    document.getElementById('newKhataAddress').value = '';
    const m = document.getElementById('addKhataCustomerModal');
    if (m) m.classList.add('show');
  },

  closeAddKhataCustomerModal() {
    AudioSynth.play(400, 0.04);
    const m = document.getElementById('addKhataCustomerModal');
    if (m) m.classList.remove('show');
  },

  saveNewKhataCustomer() {
    const name = document.getElementById('newKhataName').value.trim();
    const mobile = document.getElementById('newKhataMobile').value.trim();
    const category = document.getElementById('newKhataCategory').value;
    const openBal = parseFloat(document.getElementById('newKhataOpenBal').value) || 0;
    const openType = document.getElementById('newKhataOpenType').value;
    const address = document.getElementById('newKhataAddress').value.trim();

    if (!name) {
      AudioSynth.error();
      Toast.show('Missing Name', 'Please enter customer full name', 'error');
      return;
    }

    if (!mobile || mobile.length < 10) {
      AudioSynth.error();
      Toast.show('Invalid Mobile', 'Please enter 10-digit customer mobile number', 'error');
      return;
    }

    const newCust = {
      id: Date.now(),
      name: name,
      mobile: mobile,
      category: category,
      address: address,
      createdAt: new Date().toISOString().split('T')[0],
      openingBalance: openBal,
      openingType: openType
    };

    Storage.addKhataCustomer(newCust);
    this.khataSelectedCustomerId = newCust.id;
    this.closeAddKhataCustomerModal();
    this.renderKhataBook();

    AudioSynth.success();
    Toast.show('Customer Added', `Customer ${name} registered in Khatabook!`, 'success');
  },

  openAddKhataEntryModal(type) {
    AudioSynth.play(550, 0.04);
    const customers = Storage.getKhataCustomers();
    const cust = customers.find(c => c.id === this.khataSelectedCustomerId);
    if (!cust) {
      Toast.show('No Customer Selected', 'Please select a customer first', 'error');
      return;
    }

    this.setKhataEntryType(type || 'GAVE');

    const now = new Date();
    document.getElementById('khataEntryDate').value = now.toISOString().split('T')[0];
    document.getElementById('khataEntryAmt').value = '';
    document.getElementById('khataEntryDesc').value = '';
    document.getElementById('khataEntryRef').value = '';
    document.getElementById('khataEntryMode').value = 'Cash';

    const sub = document.getElementById('khataEntryModalSub');
    if (sub) sub.innerText = `Recording transaction for ${cust.name} (📞 ${cust.mobile})`;

    const m = document.getElementById('addKhataEntryModal');
    if (m) m.classList.add('show');
  },

  setKhataEntryType(type) {
    this.khataEntryCurrentType = type;
    const btnGave = document.getElementById('btnToggleGave');
    const btnGot = document.getElementById('btnToggleGot');
    const header = document.getElementById('khataEntryModalHeader');
    const title = document.getElementById('khataEntryModalTitle');
    const saveBtn = document.getElementById('btnSaveKhataEntry');

    if (type === 'GAVE') {
      if (btnGave) btnGave.classList.add('active');
      if (btnGot) btnGot.classList.remove('active');
      if (header) header.style.background = '#fee2e2';
      if (title) {
        title.style.color = '#dc2626';
        title.innerText = '🔴 You Gave ₹ (Maine Diye / Udhaar Diya)';
      }
      if (saveBtn) {
        saveBtn.style.background = 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)';
        saveBtn.innerText = '💾 Save Udhaar (You Gave)';
      }
    } else {
      if (btnGot) btnGot.classList.add('active');
      if (btnGave) btnGave.classList.remove('active');
      if (header) header.style.background = '#dcfce7';
      if (title) {
        title.style.color = '#166534';
        title.innerText = '🟢 You Got ₹ (Mujhe Mile / Jama Kiya)';
      }
      if (saveBtn) {
        saveBtn.style.background = 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)';
        saveBtn.innerText = '💾 Save Payment (You Got)';
      }
    }
  },

  addPresetKhataAmt(amt) {
    AudioSynth.play(700, 0.03);
    const inp = document.getElementById('khataEntryAmt');
    if (inp) {
      const cur = parseFloat(inp.value) || 0;
      inp.value = cur + amt;
    }
  },

  closeAddKhataEntryModal() {
    AudioSynth.play(400, 0.04);
    const m = document.getElementById('addKhataEntryModal');
    if (m) m.classList.remove('show');
  },

  saveKhataEntry() {
    const amt = parseFloat(document.getElementById('khataEntryAmt').value);
    if (isNaN(amt) || amt <= 0) {
      AudioSynth.error();
      Toast.show('Invalid Amount', 'Please enter a valid amount greater than 0', 'error');
      return;
    }

    const customers = Storage.getKhataCustomers();
    const cust = customers.find(c => c.id === this.khataSelectedCustomerId);
    if (!cust) return;

    const dateVal = document.getElementById('khataEntryDate').value || new Date().toISOString().split('T')[0];
    const mode = document.getElementById('khataEntryMode').value;
    const desc = document.getElementById('khataEntryDesc').value.trim() || (this.khataEntryCurrentType === 'GAVE' ? 'Cash Udhaar / Credit' : 'Cash Payment Received');
    const refNo = document.getElementById('khataEntryRef').value.trim() || ('KB-' + Math.floor(1000 + Math.random() * 9000));

    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).toLowerCase();

    const entry = {
      id: Date.now(),
      customerId: cust.id,
      type: this.khataEntryCurrentType,
      amount: amt,
      date: dateVal,
      time: timeStr,
      description: desc,
      mode: mode,
      refNo: refNo
    };

    Storage.addKhataEntry(entry);
    this.closeAddKhataEntryModal();
    this.renderKhataBook();

    AudioSynth.success();
    Toast.show(
      this.khataEntryCurrentType === 'GAVE' ? 'Udhaar Recorded' : 'Payment Recorded',
      `${CurrencyUtil.formatINR(amt)} recorded for ${cust.name}!`,
      'success'
    );
  },

  deleteKhataEntry(id) {
    if (confirm('Are you sure you want to delete this transaction entry?')) {
      Storage.deleteKhataEntry(id);
      this.renderKhataBook();
      Toast.show('Entry Deleted', 'Transaction removed from ledger', 'info');
    }
  },

  deleteCurrentKhataCustomer() {
    const customers = Storage.getKhataCustomers();
    const cust = customers.find(c => c.id === this.khataSelectedCustomerId);
    if (!cust) return;

    if (confirm(`Are you sure you want to permanently delete customer "${cust.name}" and all their transaction entries?`)) {
      Storage.deleteKhataCustomer(cust.id);
      const remaining = Storage.getKhataCustomers();
      this.khataSelectedCustomerId = remaining.length > 0 ? remaining[0].id : null;
      this.renderKhataBook();
      Toast.show('Customer Deleted', `${cust.name} removed from Khatabook`, 'info');
    }
  },

  openKhataReminderModal() {
    AudioSynth.play(550, 0.04);
    const customers = Storage.getKhataCustomers();
    const cust = customers.find(c => c.id === this.khataSelectedCustomerId);
    if (!cust) return;

    const b = this.calculateCustomerBalance(cust.id);
    const s = Storage.getSettings();

    const text = `प्रिय ${cust.name} जी,

आपके Maa Vaishno Digital Seva & Bank CSP Point पर कुल बकाया (Udhaar Due) हिसाब ₹ ${b.balance.toLocaleString('en-IN')} है।

कृपया समय पर भुगतान करने का कष्ट करें।

धन्यवाद,
${s.operatorName} (CSP Operator)
${s.kioskName}
KO Code: ${s.koCode}
Branch: ${s.branchName}
Phone / WhatsApp: ${cust.mobile}`;

    const preview = document.getElementById('khataReminderTextPreview');
    if (preview) preview.innerText = text;

    const m = document.getElementById('khataReminderModal');
    if (m) m.classList.add('show');
  },

  closeKhataReminderModal() {
    AudioSynth.play(400, 0.04);
    const m = document.getElementById('khataReminderModal');
    if (m) m.classList.remove('show');
  },

  openWhatsAppReminder() {
    const customers = Storage.getKhataCustomers();
    const cust = customers.find(c => c.id === this.khataSelectedCustomerId);
    if (!cust) return;

    const preview = document.getElementById('khataReminderTextPreview');
    const msg = encodeURIComponent(preview ? preview.innerText : '');
    const cleanMobile = cust.mobile.replace(/[^0-9]/g, '');
    const phone = cleanMobile.length === 10 ? '91' + cleanMobile : cleanMobile;
    window.open(`https://api.whatsapp.com/send?phone=${phone}&text=${msg}`, '_blank');
  },

  copyReminderText() {
    const preview = document.getElementById('khataReminderTextPreview');
    if (preview) {
      navigator.clipboard.writeText(preview.innerText);
      Toast.show('Copied to Clipboard', 'Reminder text copied to clipboard!', 'success');
    }
  },

  printKhataStatement() {
    AudioSynth.play(600, 0.04);
    const customers = Storage.getKhataCustomers();
    const cust = customers.find(c => c.id === this.khataSelectedCustomerId);
    if (!cust) return;

    const s = Storage.getSettings();
    const b = this.calculateCustomerBalance(cust.id);
    const entries = Storage.getKhataEntries().filter(e => e.customerId === cust.id);
    entries.sort((a, b) => new Date(`${a.date} ${a.time}`) - new Date(`${b.date} ${b.time}`));

    let running = (cust.openingType === 'GIVE' ? -1 : 1) * (parseFloat(cust.openingBalance) || 0);
    let totalGave = 0;
    let totalGot = 0;

    const rows = entries.map((e, idx) => {
      const amt = parseFloat(e.amount) || 0;
      let gaveAmt = 0;
      let gotAmt = 0;
      if (e.type === 'GAVE') {
        gaveAmt = amt;
        running += amt;
        totalGave += amt;
      } else {
        gotAmt = amt;
        running -= amt;
        totalGot += amt;
      }
      return `
        <tr style="border-bottom:1px solid #e2e8f0;">
          <td style="padding:6px; text-align:center;">${idx + 1}</td>
          <td style="padding:6px;">${e.date} ${e.time}</td>
          <td style="padding:6px;"><strong>${e.description}</strong> (${e.mode})</td>
          <td style="padding:6px; text-align:right; color:#dc2626; font-weight:700;">${gaveAmt > 0 ? CurrencyUtil.formatINR(gaveAmt) : '−'}</td>
          <td style="padding:6px; text-align:right; color:#16a34a; font-weight:700;">${gotAmt > 0 ? CurrencyUtil.formatINR(gotAmt) : '−'}</td>
          <td style="padding:6px; text-align:right; font-weight:900;">${CurrencyUtil.formatINR(Math.abs(running))} ${running > 0 ? '(Dr)' : (running < 0 ? '(Cr)' : '')}</td>
        </tr>
      `;
    }).join('');

    const area = document.getElementById('khataStatementPrintArea');
    if (!area) return;

    area.innerHTML = `
      <div style="border-bottom:2px solid #0f172a; padding-bottom:12px; margin-bottom:14px; text-align:center;">
        <h2 style="font-size:1.15rem; color:#1e1b4b; margin:0 0 4px 0; text-transform:uppercase;">${s.kioskName}</h2>
        <div style="font-size:0.82rem; font-weight:800; color:#0284c7; letter-spacing:0.5px;">STATE BANK OF INDIA - BC KIOSK CUSTOMER KHATA STATEMENT</div>
        <div style="font-size:0.75rem; color:#64748b; margin-top:2px;">KO Code: <strong>${s.koCode}</strong> | Branch: ${s.branchName} | BC: ${s.bcPartner}</div>
      </div>

      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:16px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:12px; margin-bottom:14px; font-size:0.82rem;">
        <div>
          <div>Customer Name: <strong style="font-size:0.95rem; color:#1e1b4b;">${cust.name}</strong></div>
          <div>Mobile Number: <strong>+91 ${cust.mobile}</strong></div>
          <div>Address: ${cust.address || 'Civil Lines'}</div>
        </div>
        <div style="text-align:right;">
          <div>Statement Date: <strong>${new Date().toLocaleDateString('en-IN')}</strong></div>
          <div>Current Balance Status: <strong style="color:${b.status === 'GET' ? '#dc2626' : '#16a34a'}; font-size:1.05rem;">${b.label} ${CurrencyUtil.formatINR(b.balance)}</strong></div>
          <div style="font-size:0.75rem; color:#64748b;">(${CurrencyUtil.numberToWords(b.balance)})</div>
        </div>
      </div>

      <table style="width:100%; border-collapse:collapse; font-size:0.78rem; margin-bottom:16px;">
        <thead>
          <tr style="background:#0f172a; color:#ffffff; font-weight:800;">
            <th style="padding:6px; width:30px; text-align:center;">#</th>
            <th style="padding:6px; text-align:left;">Date &amp; Time</th>
            <th style="padding:6px; text-align:left;">Description / Details</th>
            <th style="padding:6px; text-align:right;">You Gave (Dr)</th>
            <th style="padding:6px; text-align:right;">You Got (Cr)</th>
            <th style="padding:6px; text-align:right;">Balance</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
        <tfoot>
          <tr style="background:#f1f5f9; font-weight:900; border-top:2px solid #000;">
            <td colspan="3" style="padding:8px; text-align:right;">GRAND TOTAL:</td>
            <td style="padding:8px; text-align:right; color:#dc2626;">${CurrencyUtil.formatINR(totalGave)}</td>
            <td style="padding:8px; text-align:right; color:#16a34a;">${CurrencyUtil.formatINR(totalGot)}</td>
            <td style="padding:8px; text-align:right; font-size:0.95rem; color:${b.status === 'GET' ? '#dc2626' : '#16a34a'};">${b.label} ${CurrencyUtil.formatINR(b.balance)}</td>
          </tr>
        </tfoot>
      </table>

      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:24px; padding-top:20px; border-top:1px dashed #94a3b8; font-size:0.76rem;">
        <div style="text-align:center;">
          <div style="border-bottom:1px solid #000; height:35px; margin-bottom:6px;"></div>
          <strong>Customer Signature / Confirmation</strong><br>
          <span style="color:#64748b;">(${cust.name} - +91 ${cust.mobile})</span>
        </div>
        <div style="text-align:center;">
          <div style="border-bottom:1px solid #000; height:35px; margin-bottom:6px;"></div>
          <strong>Authorized CSP Operator Stamp &amp; Sign</strong><br>
          <span style="color:#64748b;">(${s.operatorName} - KO: ${s.koCode})</span>
        </div>
      </div>
    `;

    const m = document.getElementById('khataStatementModal');
    if (m) m.classList.add('show');
  },

  closeKhataStatementModal() {
    AudioSynth.play(400, 0.04);
    const m = document.getElementById('khataStatementModal');
    if (m) m.classList.remove('show');
  },

  exportKhataCSV() {
    const customers = Storage.getKhataCustomers();
    const entries = Storage.getKhataEntries();

    let csv = 'Entry ID,Customer Name,Mobile,Category,Date,Time,Type,Amount,Payment Mode,Description,Reference No\\n';

    entries.forEach(e => {
      const cust = customers.find(c => c.id === e.customerId) || { name: 'Unknown', mobile: '', category: '' };
      const safeDesc = (e.description || '').replace(/"/g, '""');
      csv += `${e.id},"${cust.name}","${cust.mobile}","${cust.category}","${e.date}","${e.time}","${e.type}",${e.amount},"${e.mode}","${safeDesc}","${e.refNo || ''}"\\n`;
    });

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `khatabook_ledger_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    Toast.show('Khatabook Exported', 'Customer ledger exported to CSV successfully!', 'success');
  },

};

// AUTO-BOOTSTRAP ON PAGE LOAD
window.addEventListener('DOMContentLoaded', () => {
  App.init();
});
