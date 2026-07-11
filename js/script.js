/* =============================================================
   Expense & Budget Visualizer — Application Logic
   File: js/script.js
   Stack: Vanilla JavaScript, Chart.js (CDN), localStorage
   ============================================================= */


/* -------------------------------------------------------------
   1. DOM Elements
   ------------------------------------------------------------- */
const balanceEl        = document.getElementById('balance');
const transactionForm  = document.getElementById('transaction-form');
const itemNameInput    = document.getElementById('item-name');
const amountInput      = document.getElementById('amount');
const categorySelect   = document.getElementById('category');
const nameErrorEl      = document.getElementById('name-error');
const amountErrorEl    = document.getElementById('amount-error');
const transactionList  = document.getElementById('transaction-list');
const emptyMessage     = document.getElementById('empty-message');
const expenseChart     = document.getElementById('expense-chart');
const chartPlaceholder = document.getElementById('chart-placeholder');
const categoryErrorEl  = document.getElementById('category-error');
const sortOrderSelect  = document.getElementById('sort-order');
const themeToggleBtn   = document.getElementById('theme-toggle');
const themeLabelEl     = themeToggleBtn.querySelector('.theme-label');


/* -------------------------------------------------------------
   2. Local Storage
   ------------------------------------------------------------- */

/**
 * Read transactions from localStorage.
 * Returns an empty array if the key is missing, the value is
 * invalid JSON, or the parsed result is not an array.
 * Never throws.
 * @returns {Array} Array of transaction objects
 */
function loadTransactions() {
  try {
    const data = localStorage.getItem('transactions');
    if (!data) return [];
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) {
      console.warn('localStorage "transactions" was not an array — resetting to [].');
      return [];
    }
    return parsed;
  } catch (e) {
    console.warn('Could not load transactions from localStorage:', e);
    return [];
  }
}

/**
 * Persist the given transactions array to localStorage.
 * @param {Array} transactions
 */
function saveTransactions(transactions) {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}


/* -------------------------------------------------------------
   3. Theme (Dark / Light Mode)
   ------------------------------------------------------------- */

const THEME_KEY      = 'theme';
const THEME_DARK     = 'dark';
const THEME_LIGHT    = 'light';

/**
 * Read the saved theme preference from localStorage.
 * Defaults to 'light' if nothing is stored.
 * @returns {'light'|'dark'}
 */
function loadTheme() {
  return localStorage.getItem(THEME_KEY) === THEME_DARK ? THEME_DARK : THEME_LIGHT;
}

/**
 * Apply a theme by toggling the 'dark' class on <body>
 * and updating the toggle button label + aria-label.
 * @param {'light'|'dark'} theme
 */
function applyTheme(theme) {
  if (theme === THEME_DARK) {
    document.body.classList.add('dark');
    themeLabelEl.textContent = 'Light';
    themeToggleBtn.setAttribute('aria-label', 'Switch to light mode');
  } else {
    document.body.classList.remove('dark');
    themeLabelEl.textContent = 'Dark';
    themeToggleBtn.setAttribute('aria-label', 'Switch to dark mode');
  }
}

/**
 * Toggle between dark and light, save the preference, and apply it.
 */
function handleThemeToggle() {
  const currentTheme = document.body.classList.contains('dark') ? THEME_DARK : THEME_LIGHT;
  const nextTheme    = currentTheme === THEME_DARK ? THEME_LIGHT : THEME_DARK;
  localStorage.setItem(THEME_KEY, nextTheme);
  applyTheme(nextTheme);
}


/* -------------------------------------------------------------
   4. Utility Functions
   ------------------------------------------------------------- */

/** Category → chart color mapping */
 const CATEGORY_COLORS = {
  Food: "#108EE9",
  Transport: "#36CFC9",
  Fun: "#F6BD16"
};

/** Expense rows whose absolute amount exceeds this value get highlighted */
const HIGH_SPENDING_LIMIT = 500000;

/**
 * Generate a unique ID.
 * Uses crypto.randomUUID() when available, otherwise falls back
 * to a timestamp string.
 * @returns {string}
 */
function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return Date.now().toString();
}

/**
 * Format a number as a currency string.
 * Positive:  $1,250.00
 * Negative: -$1,250.00   (minus sign BEFORE the dollar sign)
 * @param {number} amount
 * @returns {string}
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

/**
 * Sum all transaction amounts.
 * @param {Array} transactions
 * @returns {number}
 */
function calculateBalance(transactions) {
  return transactions.reduce(function (sum, t) {
    return sum + t.amount;
  }, 0);
}

/**
 * Group expense transactions (amount < 0) by category and sum
 * their absolute values.
 * Income transactions (amount >= 0) are excluded entirely.
 * @param {Array} transactions
 * @returns {Object} e.g. { Food: 45.00, Transport: 12.50 }
 */
function getExpensesByCategory(transactions) {
  const result = {};
  transactions
    .filter(function (t) { return t.amount < 0; })
    .forEach(function (t) {
      const key    = t.category;
      const absAmt = Math.abs(t.amount);
      result[key]  = (result[key] || 0) + absAmt;
    });
  return result;
}

/**
 * Return a sorted copy of transactions without mutating the original array.
 * Sort order is controlled by the sort dropdown value.
 *   'newest'   — most recent createdAt first (default)
 *   'oldest'   — oldest createdAt first
 *   'highest'  — largest amount first
 *   'lowest'   — smallest amount first
 *   'category' — alphabetical by category name
 * localStorage is never modified — this only affects display order.
 * @param {Array}  transactions
 * @param {string} sortKey
 * @returns {Array}
 */
function getSortedTransactions(transactions, sortKey) {
  const copy = transactions.slice();

  switch (sortKey) {
    case 'oldest':
      return copy.sort(function (a, b) { return a.createdAt - b.createdAt; });
    case 'highest':
      return copy.sort(function (a, b) { return b.amount - a.amount; });
    case 'lowest':
      return copy.sort(function (a, b) { return a.amount - b.amount; });
    case 'category':
      return copy.sort(function (a, b) { return a.category.localeCompare(b.category); });
    case 'newest':
    default:
      return copy.sort(function (a, b) { return b.createdAt - a.createdAt; });
  }
}

/**
 * Validate add-transaction form inputs.
 * Returns null when everything is valid.
 * Returns { field: 'name'|'amount', message: string } on failure.
 * Validation order matches requirements exactly.
 * @param {string} name
 * @param {string} amountStr
 * @param {string} category
 * @returns {Object|null}
 */
function validateForm(name, amountStr, category) {
  if (name.trim() === '') {
    return { field: 'name', message: 'Item name is required' };
  }
  if (amountStr === '') {
    return { field: 'amount', message: 'Amount is required' };
  }
  if (isNaN(parseFloat(amountStr))) {
    return { field: 'amount', message: 'Amount must be a number' };
  }
  if (parseFloat(amountStr) === 0) {
  return {
    field: "amount",
    message: "Amount cannot be zero" };
  }
  if (category === "") {
  return {
    field: "category",
    message: "Please select a category"
  };
}

return null;
}


/* -------------------------------------------------------------
   5. Render Functions
   ------------------------------------------------------------- */

/** Persistent Chart.js instance — destroyed and recreated on each render */
let chartInstance = null;

/**
 * Update the balance display.
 * Applies .positive (green) when balance >= 0, .negative (red) when < 0.
 * Never applies both simultaneously.
 * @param {Array} transactions
 */
function renderBalance(transactions) {
  const balance = calculateBalance(transactions);
  balanceEl.textContent = formatCurrency(balance);

  if (balance >= 0) {
    balanceEl.classList.remove('negative');
    balanceEl.classList.add('positive');
  } else {
    balanceEl.classList.remove('positive');
    balanceEl.classList.add('negative');
  }
}

/**
 * Rebuild the transaction history list from scratch.
 * Shows the empty-state placeholder when no transactions exist.
 * Sort order is driven by the sort dropdown (defaults to newest-first).
 * @param {Array} transactions
 */
function renderTransactionList(transactions) {
  // Clear everything currently in the list
  transactionList.innerHTML = '';

  if (transactions.length === 0) {
    // Put the empty-message placeholder back
    transactionList.appendChild(emptyMessage);
    return;
  }

  // Sort according to the current dropdown selection
  const sortKey = sortOrderSelect ? sortOrderSelect.value : 'newest';
  const sorted  = getSortedTransactions(transactions, sortKey);

  sorted.forEach(function (transaction) {
    const li = document.createElement('li');

    // Income vs expense styling
    if (transaction.amount >= 0) {
      li.classList.add('income');
    } else {
      li.classList.add('expense');
    }

    // High-spending highlight — only for expenses over the limit
    const isHighSpending = transaction.amount < 0 &&
                           Math.abs(transaction.amount) > HIGH_SPENDING_LIMIT;
    if (isHighSpending) {
      li.classList.add('high-spending');
    }

    // Left side: name + category label
    const infoDiv = document.createElement('div');
    infoDiv.className = 'tx-info';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'tx-name';
    nameSpan.textContent = transaction.name;

    const categorySpan = document.createElement('span');
    categorySpan.className = 'tx-category';
    categorySpan.textContent = transaction.category;

    const titleWrapper = document.createElement('div');
    titleWrapper.className = 'tx-title';
    titleWrapper.appendChild(nameSpan);
    titleWrapper.appendChild(categorySpan);

    infoDiv.appendChild(titleWrapper);

    // Right side: amount + (optional badge) + delete button
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'tx-actions';

    const amountSpan = document.createElement('span');
    amountSpan.className = 'tx-amount';
    amountSpan.textContent = formatCurrency(transaction.amount);

    // "High Spending" badge — only rendered when threshold is exceeded
    if (isHighSpending) {
      const badge = document.createElement('span');
      badge.className = 'high-spending-badge';
      badge.setAttribute('aria-label', 'High spending transaction');
      badge.textContent = '⚠ High Spending';
      actionsDiv.appendChild(amountSpan);
      actionsDiv.appendChild(badge);
    } else {
      actionsDiv.appendChild(amountSpan);
    }

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.dataset.id = transaction.id;
    deleteBtn.setAttribute('aria-label', 'Delete ' + transaction.name);

    actionsDiv.appendChild(deleteBtn);

    li.appendChild(infoDiv);
    li.appendChild(actionsDiv);

    transactionList.appendChild(li);
  });
}

/**
 * Create or update the Chart.js pie chart.
 * Hides the canvas and shows the placeholder when there is no expense data.
 * Destroys any existing chart instance before creating a new one to avoid
 * Chart.js "canvas already in use" errors.
 * @param {Array} transactions
 */
function renderChart(transactions) {
  const expensesByCategory = getExpensesByCategory(transactions);
  const categories = Object.keys(expensesByCategory);

  if (categories.length === 0) {
    // No expense data — show placeholder, hide canvas
    expenseChart.classList.add('hidden');
    chartPlaceholder.classList.remove('hidden');
    return;
  }

  // There is data — show canvas, hide placeholder
  expenseChart.classList.remove('hidden');
  chartPlaceholder.classList.add('hidden');

  // Destroy existing instance before re-creating
  if (chartInstance !== null) {
    chartInstance.destroy();
    chartInstance = null;
  }

  const labels          = categories;
  const data            = categories.map(function (cat) { return expensesByCategory[cat]; });
  const backgroundColors = categories.map(function (cat) {
    return CATEGORY_COLORS[cat] || '#95a5a6';
  });

  chartInstance = new Chart(expenseChart, {
    type: 'pie',
    data: {
      labels: labels,
      datasets: [{
        data:            data,
        backgroundColor: backgroundColors
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display:  true,
          position: 'bottom'
        }
      }
    }
  });
}

/**
 * Re-render the entire UI from localStorage.
 * Called after every add or delete operation.
 */
function renderAll() {
  const transactions = loadTransactions();
  renderBalance(transactions);
  renderTransactionList(transactions);
  renderChart(transactions);
}


/* -------------------------------------------------------------
   6. Event Handlers
   ------------------------------------------------------------- */

/**
 * Handle form submission.
 * Validates inputs, creates a transaction, persists it, and re-renders.
 * Shows inline error messages on failure without creating a transaction.
 * @param {Event} event
 */
function handleFormSubmit(event) {
  event.preventDefault();

  // Clear previous error messages
  nameErrorEl.textContent = '';
  amountErrorEl.textContent = '';
  categoryErrorEl.textContent = '';

  // Read raw input values
  const name      = itemNameInput.value;
  const amountStr = amountInput.value;
  const category  = categorySelect.value;

  // Validate — show the error and bail out early on failure
  const validationError = validateForm(name, amountStr, category);
  if (validationError !== null) {
    if (validationError.field === "name") {
      nameErrorEl.textContent = validationError.message;
    } else if (validationError.field === "amount") {
      amountErrorEl.textContent = validationError.message;
    } else if (validationError.field === "category") {
      categoryErrorEl.textContent = validationError.message;
    }
    return;
  }

  // Build the new transaction object
  const newTransaction = {
    id:        generateId(),
    name:      name.trim(),
    amount:    parseFloat(amountStr),
    category:  category,
    createdAt: Date.now()
  };

  // Persist
  const transactions = loadTransactions();
  transactions.push(newTransaction);
  saveTransactions(transactions);

  // Reset the form and refresh the UI
  transactionForm.reset();
  renderAll();
}

/**
 * Handle delete button clicks via event delegation on the list.
 * Only responds to clicks on elements with class "delete-btn".
 * @param {Event} event
 */
function handleDeleteTransaction(event) {
  if (!event.target.classList.contains('delete-btn')) return;

  const idToDelete   = event.target.dataset.id;
  const transactions = loadTransactions();
  const updated      = transactions.filter(function (t) { return t.id !== idToDelete; });
  saveTransactions(updated);
  renderAll();
}


/* -------------------------------------------------------------
   7. Initialization
   ------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', function () {
  // Restore saved theme before anything renders (prevents flash)
  applyTheme(loadTheme());
  themeToggleBtn.addEventListener('click', handleThemeToggle);

  transactionForm.addEventListener('submit',  handleFormSubmit);
  transactionList.addEventListener('click',   handleDeleteTransaction);

  // Re-render the list whenever the sort order changes.
  // Only the display order changes — localStorage is untouched.
  sortOrderSelect.addEventListener('change', function () {
    const transactions = loadTransactions();
    renderTransactionList(transactions);
  });

  renderAll();
});
