# Design Document: Expense & Budget Visualizer

## Overview

The Expense & Budget Visualizer is a single-page, client-side web application built with HTML, CSS, and Vanilla JavaScript. It lets users record income and expense transactions, see a running balance, review a transaction history list, and explore a Chart.js pie chart that breaks down spending by category. All data is stored in `localStorage` so it persists across browser sessions with no backend required.

### Key Design Goals
- **Simplicity**: beginner-friendly code with clear, well-commented functions
- **Zero dependencies** (except Chart.js loaded via CDN)
- **Single source of truth**: `localStorage` is the canonical data store; the UI is always derived from it
- **Reactive UI**: every user action immediately updates the DOM without a page reload

---

## Architecture

The application follows a simple **Model → Controller → View** pattern within a single `js/script.js` file, with no build step.

```
┌─────────────────────────────────────────────────────┐
│                     index.html                       │
│  ┌────────────┐  ┌──────────────┐  ┌─────────────┐  │
│  │  Add Form  │  │  Balance &   │  │  Chart.js   │  │
│  │  (inputs)  │  │  Tx List     │  │  Pie Chart  │  │
│  └─────┬──────┘  └──────┬───────┘  └──────┬──────┘  │
│        │                │                 │          │
└────────┼────────────────┼─────────────────┼──────────┘
         │  DOM events    │  DOM updates    │
         ▼                ▼                 ▼
┌─────────────────────────────────────────────────────┐
│                    js/script.js                      │
│                                                      │
│  ┌──────────────────────────────────────────────┐   │
│  │  Controller Layer (event handlers)           │   │
│  │  handleAddTransaction()                      │   │
│  │  handleDeleteTransaction(id)                 │   │
│  └──────────────────────┬───────────────────────┘   │
│                         │                            │
│  ┌──────────────────────▼───────────────────────┐   │
│  │  Model Layer (data operations)               │   │
│  │  loadTransactions()                          │   │
│  │  saveTransactions(transactions)              │   │
│  │  addTransaction(name, amount, category)      │   │
│  │  deleteTransaction(id)                       │   │
│  │  calculateBalance(transactions)              │   │
│  │  getExpensesByCategory(transactions)         │   │
│  └──────────────────────┬───────────────────────┘   │
│                         │                            │
│  ┌──────────────────────▼───────────────────────┐   │
│  │  View Layer (DOM rendering)                  │   │
│  │  renderAll()                                 │   │
│  │  renderBalance(balance)                      │   │
│  │  renderTransactionList(transactions)         │   │
│  │  renderChart(expensesByCategory)             │   │
│  └──────────────────────────────────────────────┘   │
│                                                      │
└─────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────┐
│               localStorage                           │
│  Key: "transactions"   Value: JSON array             │
└─────────────────────────────────────────────────────┘
```

### Data Flow

1. **Page load** → `loadTransactions()` reads localStorage → `renderAll()` draws the full UI
2. **Add transaction** → validate form → `addTransaction()` writes to localStorage → `renderAll()` updates UI
3. **Delete transaction** → `deleteTransaction(id)` removes from localStorage → `renderAll()` updates UI

---

## Components and Interfaces

### HTML Structure (`index.html`)

```
<body>
  <header>
    <h1>Expense & Budget Visualizer</h1>
  </header>

  <main class="container">
    <!-- Left column (mobile: full width) -->
    <section class="left-panel">
      <!-- Balance display -->
      <div id="balance-section">
        <h2>Your Balance</h2>
        <p id="balance">$0.00</p>
      </div>

      <!-- Add Transaction Form -->
      <div id="form-section">
        <h2>Add New Transaction</h2>
        <form id="transaction-form">
          <label for="item-name">Item Name</label>
          <input type="text" id="item-name" placeholder="e.g. Lunch" />
          <span class="error" id="name-error"></span>

          <label for="amount">Amount</label>
          <input type="number" id="amount" step="0.01" placeholder="e.g. -25.00" />
          <span class="error" id="amount-error"></span>

          <label for="category">Category</label>
          <select id="category">
            <option value="Food">Food</option>
            <option value="Transport">Transport</option>
            <option value="Entertainment">Entertainment</option>
            <option value="Shopping">Shopping</option>
            <option value="Health">Health</option>
            <option value="Income">Income</option>
            <option value="Other">Other</option>
          </select>

          <button type="submit">Add Transaction</button>
        </form>
      </div>

      <!-- Pie Chart -->
      <div id="chart-section">
        <h2>Spending by Category</h2>
        <canvas id="expense-chart"></canvas>
        <p id="chart-placeholder" class="hidden">No expense data to display</p>
      </div>
    </section>

    <!-- Right column (mobile: full width) -->
    <section class="right-panel">
      <h2>Transaction History</h2>
      <ul id="transaction-list"></ul>
    </section>
  </main>
</body>
```

### CSS Layout (`css/style.css`)

- **Mobile-first** using a single column flex layout by default
- At `min-width: 600px`, the `.container` switches to a two-column CSS Grid:
  - Left column: balance + form + chart
  - Right column: transaction history list
- Color tokens:
  - `--color-income: #27ae60` (green)
  - `--color-expense: #e74c3c` (red)
  - `--color-positive-balance: #27ae60`
  - `--color-negative-balance: #e74c3c`

### JavaScript Modules (`js/script.js`)

All logic lives in a single IIFE (Immediately Invoked Function Expression) to avoid polluting the global scope.

#### Model Functions

| Function | Signature | Description |
|---|---|---|
| `loadTransactions` | `() → Transaction[]` | Reads and JSON-parses from localStorage; returns `[]` on missing/corrupt data |
| `saveTransactions` | `(transactions: Transaction[]) → void` | JSON-serializes and writes to localStorage |
| `addTransaction` | `(name: string, amount: number, category: string) → Transaction` | Creates a new Transaction object, appends it, saves |
| `deleteTransaction` | `(id: string) → Transaction[]` | Filters out the matching ID, saves, returns updated array |
| `calculateBalance` | `(transactions: Transaction[]) → number` | Reduces amounts to a sum |
| `getExpensesByCategory` | `(transactions: Transaction[]) → {[category]: number}` | Groups negative-amount transactions, sums absolute values per category |

#### View Functions

| Function | Signature | Description |
|---|---|---|
| `renderBalance` | `(balance: number) → void` | Formats as currency, sets color class, updates DOM |
| `renderTransactionList` | `(transactions: Transaction[]) → void` | Builds `<li>` elements in reverse-chronological order; shows placeholder when empty |
| `renderChart` | `(expensesByCategory: object) → void` | Creates/updates Chart.js instance; shows placeholder when no data |
| `renderAll` | `() → void` | Calls `loadTransactions()` then calls all three render functions |

#### Controller (Event Handlers)

| Handler | Trigger | Description |
|---|---|---|
| `handleAddTransaction` | `form#transaction-form submit` | Validates inputs, calls `addTransaction`, calls `renderAll` |
| `handleDeleteTransaction` | `click` on `.delete-btn` | Reads `data-id`, calls `deleteTransaction`, calls `renderAll` |

---

## Data Models

### Transaction Object

```js
{
  id: string,          // crypto.randomUUID() or Date.now().toString()
  name: string,        // item name (non-empty string)
  amount: number,      // positive = income, negative = expense
  category: string,    // one of: Food | Transport | Entertainment | Shopping | Health | Income | Other
  createdAt: number    // Unix timestamp (Date.now())
}
```

### localStorage Schema

```
Key:   "transactions"
Value: JSON string of Transaction[]

Example:
[
  { "id": "1720000000000", "name": "Lunch", "amount": -12.50, "category": "Food", "createdAt": 1720000000000 },
  { "id": "1720000001000", "name": "Salary", "amount": 3000, "category": "Income", "createdAt": 1720000001000 }
]
```

### Validation Rules

| Field | Rule | Error Message |
|---|---|---|
| `name` | Non-empty after `.trim()` | "Item name is required" |
| `amount` | Present and parseable as a number | "Amount is required" / "Amount must be a number" |
| `amount` | Not equal to zero | "Amount cannot be zero" |

### Chart Data Derivation

```
expensesByCategory = transactions
  .filter(t => t.amount < 0)
  .reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + Math.abs(t.amount);
    return acc;
  }, {});
```

Chart.js receives:
- `labels`: `Object.keys(expensesByCategory)`
- `data`: `Object.values(expensesByCategory)`
- `backgroundColor`: a fixed palette array indexed to the category order

### Category Color Palette

```js
const CATEGORY_COLORS = {
  Food:           '#e67e22',
  Transport:      '#3498db',
  Entertainment:  '#9b59b6',
  Shopping:       '#e91e63',
  Health:         '#2ecc71',
  Income:         '#27ae60',
  Other:          '#95a5a6'
};
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Balance Calculation Invariant

*For any* array of transactions (including empty arrays, all-positive, all-negative, and mixed), `calculateBalance(transactions)` SHALL equal the arithmetic sum of all `t.amount` values in the array.

**Validates: Requirements 1.2, 1.3, 1.4**

---

### Property 2: Balance Color Reflects Sign

*For any* numeric balance value, `renderBalance(balance)` SHALL apply the green CSS class when `balance >= 0` and the red CSS class when `balance < 0`, and SHALL NOT apply both classes simultaneously.

**Validates: Requirements 1.6, 1.7**

---

### Property 3: Currency Formatting

*For any* finite number `n`, `formatCurrency(n)` SHALL return a string that starts with `$` (or `-$` for negatives), contains exactly one `.`, and has exactly two digits after the decimal point.

**Validates: Requirements 1.5, 3.3**

---

### Property 4: Transaction Persistence Round-Trip

*For any* valid transaction (non-empty name, non-zero number amount, valid category), calling `addTransaction(name, amount, category)` followed by `loadTransactions()` SHALL return an array containing an object with matching `name`, `amount`, and `category` fields.

**Validates: Requirements 2.3, 6.1, 6.2**

---

### Property 5: Whitespace Names Are Rejected

*For any* string composed entirely of whitespace characters (including the empty string), `validateForm({ name, amount, category })` SHALL return a validation error with message "Item name is required" and SHALL NOT add any transaction to localStorage.

**Validates: Requirements 2.5**

---

### Property 6: Non-Numeric Amounts Are Rejected

*For any* non-numeric string value supplied as the amount, `validateForm({ name, amount, category })` SHALL return a validation error with message "Amount must be a number" and SHALL NOT add any transaction to localStorage.

**Validates: Requirements 2.8**

---

### Property 7: Transaction List Reflects Storage

*For any* set of transactions stored in localStorage, `renderTransactionList(transactions)` SHALL produce exactly `transactions.length` list items in the DOM, and each item SHALL contain the transaction's `name`, formatted `amount`, and `category`.

**Validates: Requirements 3.1, 3.2, 3.3, 3.6, 4.1, 4.3**

---

### Property 8: Reverse Chronological Ordering

*For any* array of transactions with distinct `createdAt` timestamps, `renderTransactionList(transactions)` SHALL display them in descending order of `createdAt` (most recent first).

**Validates: Requirements 3.4**

---

### Property 9: Income/Expense Color Distinction

*For any* transaction, its rendered list item SHALL have the expense color class if `amount < 0` and the income color class if `amount > 0`, and SHALL NOT have both classes at the same time.

**Validates: Requirements 3.7**

---

### Property 10: Delete Round-Trip

*For any* transaction that exists in localStorage, calling `deleteTransaction(id)` SHALL result in `loadTransactions()` returning an array that does NOT contain a transaction with that `id`, and all other transactions SHALL remain unchanged.

**Validates: Requirements 4.2, 6.3**

---

### Property 11: Expense Category Aggregation

*For any* array of transactions, `getExpensesByCategory(transactions)` SHALL:
- Include ONLY transactions where `amount < 0`
- Group them by `category`
- Store the SUM of `Math.abs(amount)` for each category
- Include NO contribution from transactions where `amount >= 0`

**Validates: Requirements 5.1, 5.4, 5.5, 5.7**

---

### Property 12: Corrupt Storage Graceful Recovery

*For any* invalid localStorage value (null, undefined, non-JSON string, valid JSON that is not an array), `loadTransactions()` SHALL return an empty array `[]` and SHALL NOT throw any exception.

**Validates: Requirements 6.4**

---

## Error Handling

### Form Validation Errors

All validation errors are shown inline beneath the relevant input field using a `<span class="error">` element. Errors are cleared when the form is successfully submitted.

| Scenario | Error Location | Message |
|---|---|---|
| Empty item name | Below `#item-name` | "Item name is required" |
| Empty amount | Below `#amount` | "Amount is required" |
| Amount = 0 | Below `#amount` | "Amount cannot be zero" |
| Non-numeric amount | Below `#amount` | "Amount must be a number" |

### LocalStorage Errors

`loadTransactions()` wraps the parse step in a `try/catch`. On any error (missing key, invalid JSON, non-array value), it logs a warning to the console and returns `[]`. This ensures the app always starts in a valid empty state.

```js
function loadTransactions() {
  try {
    const data = localStorage.getItem('transactions');
    if (!data) return [];
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn('Could not load transactions from localStorage:', e);
    return [];
  }
}
```

### Chart Rendering

If `getExpensesByCategory()` returns an empty object (no expense transactions), the `<canvas>` is hidden and a `<p id="chart-placeholder">` element is shown instead. This prevents Chart.js from rendering an empty/broken chart.

---

## Testing Strategy

### Overview

This feature involves pure functions (calculateBalance, getExpensesByCategory, formatCurrency, validateForm) and DOM rendering functions. It is well-suited for property-based testing on the logic layer. The UI rendering functions are tested with example-based tests.

**PBT Library**: [fast-check](https://fast-check.io/) (JavaScript)

**Test Runner**: Any modern test runner (e.g., Vitest or Jest with jsdom)

### Unit Tests (Example-Based)

Focus on specific behaviors and edge cases that PBT generators might not naturally cover:

- Form DOM structure: verify all required inputs and category options exist
- Empty transaction list placeholder text
- Zero-amount validation error message
- Empty-amount validation error message
- Chart.js configuration has legend enabled
- Category color palette has unique colors for all 7 categories

### Property-Based Tests

Each property test runs a minimum of **100 iterations** using randomly generated inputs. Each test must include a tag comment referencing the design property.

```js
// Feature: expense-budget-visualizer, Property 1: Balance Calculation Invariant
test.prop([fc.array(transactionArb)])(
  'calculateBalance equals sum of all amounts',
  (transactions) => {
    const expected = transactions.reduce((sum, t) => sum + t.amount, 0);
    expect(calculateBalance(transactions)).toBeCloseTo(expected);
  }
);
```

**Property test coverage plan:**

| Property | Generator Inputs | What Varies |
|---|---|---|
| P1: Balance Invariant | `fc.array(transactionArb)` | Array length, mix of positive/negative amounts |
| P2: Balance Color | `fc.float({ noNaN: true })` | Any finite number, sign varies |
| P3: Currency Formatting | `fc.float({ noNaN: true, noDefaultInfinity: true })` | Any finite number |
| P4: Persistence Round-Trip | `fc.tuple(nameArb, amountArb, categoryArb)` | All valid input combinations |
| P5: Whitespace Name Rejection | `fc.stringOf(fc.constantFrom(' ', '\t', '\n'))` | Whitespace-only strings |
| P6: Non-Numeric Amount Rejection | `fc.string().filter(s => isNaN(parseFloat(s)))` | Non-parseable strings |
| P7: List Reflects Storage | `fc.array(transactionArb)` | Any set of stored transactions |
| P8: Reverse Chronological Order | `fc.array(transactionArb, { minLength: 2 })` | Varying createdAt values |
| P9: Income/Expense Color | `transactionArb` | Positive and negative amounts |
| P10: Delete Round-Trip | `fc.array(transactionArb, { minLength: 1 })` | Any non-empty transaction set |
| P11: Expense Aggregation | `fc.array(transactionArb)` | Mixed income/expense across all 7 categories |
| P12: Corrupt Storage Recovery | `fc.oneof(fc.constant(null), fc.string(), fc.integer())` | Invalid localStorage values |

### Integration / Manual Tests

- Verify the app renders correctly and is fully interactive at 320px, 600px, and 1280px viewport widths
- Verify data persists across page reload (close and reopen the page)
- Verify adding/deleting transactions updates balance, list, and chart simultaneously
- Verify chart only shows expense categories (not income)
