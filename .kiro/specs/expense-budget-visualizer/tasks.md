# Implementation Plan: Expense & Budget Visualizer

## Overview

Implement the Expense & Budget Visualizer as a single-page client-side app using HTML, CSS, and Vanilla JavaScript (no build tools). The architecture follows an MVC pattern inside a single IIFE in `js/script.js`. Tasks are ordered so each step builds incrementally on the previous one, with the UI fully wired together at the end.

---

## Tasks

- [x] 1. Scaffold project files and HTML structure
  - Create `index.html` with the full semantic markup: header, `.container` main, `.left-panel` (balance section, form section, chart section), and `.right-panel` (transaction history list)
  - Add the Chart.js CDN `<script>` tag and a `<script src="js/script.js">` tag
  - Include `<link rel="stylesheet" href="css/style.css">`
  - Add all form inputs (`#item-name`, `#amount`, `#category`), inline error `<span>` elements, and the seven category `<option>` values
  - Add `<canvas id="expense-chart">` and `<p id="chart-placeholder" class="hidden">`
  - Create empty `css/style.css` and `js/script.js` placeholder files
  - _Requirements: 2.1, 2.2, 5.1, 7.4_

- [x] 2. Implement CSS layout and visual tokens
  - [x] 2.1 Write mobile-first base styles
    - Define CSS custom properties: `--color-income`, `--color-expense`, `--color-positive-balance`, `--color-negative-balance`
    - Style the header, `.container` as a single-column flex layout, form fields, and error spans
    - Style the transaction list `<ul>` and each `<li>` with item name, amount, and category visible
    - Style the delete button per list item
    - _Requirements: 7.1, 7.2_

  - [x] 2.2 Add responsive two-column breakpoint
    - At `min-width: 600px`, switch `.container` to a two-column CSS Grid with `.left-panel` and `.right-panel`
    - Verify layout is usable from 320px up to 1920px
    - _Requirements: 7.1, 7.3_

- [ ] 3. Implement Model layer in `js/script.js`
  - [x] 3.1 Set up IIFE wrapper and `loadTransactions` / `saveTransactions`
    - Wrap all code in an IIFE to avoid global scope pollution
    - Implement `loadTransactions()`: read `"transactions"` from localStorage, `JSON.parse`, guard for missing key, non-array, and parse errors — return `[]` on any failure
    - Implement `saveTransactions(transactions)`: `JSON.stringify` and write to localStorage
    - _Requirements: 6.1, 6.2, 6.4_

  - [ ]* 3.2 Write property test for `loadTransactions` corrupt storage recovery
    - **Property 12: Corrupt Storage Graceful Recovery**
    - **Validates: Requirements 6.4**
    - Test with `null`, non-JSON strings, valid JSON that is not an array; assert return value is `[]` and no exception is thrown

  - [ ] 3.3 Implement `addTransaction` and `deleteTransaction`
    - `addTransaction(name, amount, category)`: generate a unique `id` (`Date.now().toString()` or `crypto.randomUUID()`), build a Transaction object with `createdAt: Date.now()`, append to array, call `saveTransactions`
    - `deleteTransaction(id)`: filter the array by id, call `saveTransactions`, return updated array
    - _Requirements: 2.3, 4.2, 6.1, 6.3_

  - [ ]* 3.4 Write property test for persistence round-trip
    - **Property 4: Transaction Persistence Round-Trip**
    - **Validates: Requirements 2.3, 6.1, 6.2**
    - Generate valid `(name, amount, category)` tuples; call `addTransaction`, then `loadTransactions`; assert the result contains an object with matching fields

  - [ ]* 3.5 Write property test for delete round-trip
    - **Property 10: Delete Round-Trip**
    - **Validates: Requirements 4.2, 6.3**
    - Generate a non-empty transaction array; pick a random id; call `deleteTransaction(id)`; assert the id is absent and all other transactions remain unchanged

  - [ ] 3.6 Implement `calculateBalance` and `getExpensesByCategory`
    - `calculateBalance(transactions)`: reduce `t.amount` to a sum
    - `getExpensesByCategory(transactions)`: filter `amount < 0`, group by category, sum `Math.abs(amount)` per category
    - _Requirements: 1.2, 5.1, 5.7_

  - [ ]* 3.7 Write property test for balance calculation invariant
    - **Property 1: Balance Calculation Invariant**
    - **Validates: Requirements 1.2, 1.3, 1.4**
    - Generate `fc.array(transactionArb)`; assert `calculateBalance` equals the arithmetic sum of all amounts (use `toBeCloseTo`)

  - [ ]* 3.8 Write property test for expense category aggregation
    - **Property 11: Expense Category Aggregation**
    - **Validates: Requirements 5.1, 5.4, 5.5, 5.7**
    - Generate mixed income/expense arrays; assert only `amount < 0` entries appear, grouped correctly with summed absolute values

- [ ] 4. Checkpoint — Ensure all model tests pass
  - Run the test suite; confirm all model-layer unit and property tests pass. Ask the user if any questions arise.

- [ ] 5. Implement form validation helper
  - [ ] 5.1 Write `validateForm({ name, amount, category })`
    - Return an error object for each failing rule in order: empty/whitespace name → `"Item name is required"`, empty amount → `"Amount is required"`, non-numeric → `"Amount must be a number"`, zero → `"Amount cannot be zero"`
    - Return `null` (or an empty object) when all fields are valid
    - _Requirements: 2.5, 2.6, 2.7, 2.8_

  - [ ]* 5.2 Write property test for whitespace name rejection
    - **Property 5: Whitespace Names Are Rejected**
    - **Validates: Requirements 2.5**
    - Generate strings of only `' '`, `'\t'`, `'\n'`; assert validation returns the required error and no transaction is created in localStorage

  - [ ]* 5.3 Write property test for non-numeric amount rejection
    - **Property 6: Non-Numeric Amounts Are Rejected**
    - **Validates: Requirements 2.8**
    - Generate non-parseable strings as amount; assert validation returns `"Amount must be a number"` and nothing is written to localStorage

- [ ] 6. Implement View layer
  - [ ] 6.1 Implement `formatCurrency(n)` utility and `renderBalance(balance)`
    - `formatCurrency(n)`: return a string with `$`, exactly one `.`, and exactly two digits after the decimal (handle negative sign before `$`)
    - `renderBalance(balance)`: format balance, set `#balance` text content, apply green class when `>= 0` and red class when `< 0`, never both simultaneously
    - _Requirements: 1.1, 1.5, 1.6, 1.7_

  - [ ]* 6.2 Write property test for currency formatting
    - **Property 3: Currency Formatting**
    - **Validates: Requirements 1.5, 3.3**
    - Generate any finite number; assert the result starts with `$` or `-$`, contains exactly one `.`, has exactly two digits after it

  - [ ]* 6.3 Write property test for balance color
    - **Property 2: Balance Color Reflects Sign**
    - **Validates: Requirements 1.6, 1.7**
    - Generate any finite number as balance; assert the green class is applied iff `balance >= 0` and the red class iff `balance < 0`, never both

  - [ ] 6.4 Implement `renderTransactionList(transactions)`
    - Clear `#transaction-list`, then for each transaction in reverse `createdAt` order render an `<li>` with item name, formatted amount, category, and a delete button (`data-id` attribute)
    - Apply expense color class when `amount < 0`, income color class when `amount > 0`
    - Show `"No transactions yet. Add one above!"` placeholder when the array is empty
    - _Requirements: 3.1, 3.3, 3.4, 3.5, 3.6, 3.7, 4.1_

  - [ ]* 6.5 Write property test for transaction list reflecting storage
    - **Property 7: Transaction List Reflects Storage**
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.6, 4.1, 4.3**
    - Generate `fc.array(transactionArb)`; call `renderTransactionList`; assert exactly `transactions.length` `<li>` elements exist, each containing the correct name, formatted amount, and category

  - [ ]* 6.6 Write property test for reverse chronological ordering
    - **Property 8: Reverse Chronological Ordering**
    - **Validates: Requirements 3.4**
    - Generate arrays with distinct `createdAt` values; assert rendered list items appear in descending `createdAt` order

  - [ ]* 6.7 Write property test for income/expense color distinction
    - **Property 9: Income/Expense Color Distinction**
    - **Validates: Requirements 3.7**
    - Generate transactions with varying amounts; assert expense class applied iff `amount < 0`, income class iff `amount > 0`, never both

  - [ ] 6.8 Implement `renderChart(expensesByCategory)`
    - Create or update a Chart.js Pie chart on `#expense-chart` with labels, data, and `backgroundColor` from `CATEGORY_COLORS`
    - Enable the Chart.js legend
    - Hide `<canvas>` and show `#chart-placeholder` when `expensesByCategory` is empty; reverse when data exists
    - _Requirements: 5.1, 5.2, 5.3, 5.6_

  - [ ] 6.9 Implement `renderAll()`
    - Call `loadTransactions()`, then `calculateBalance`, `getExpensesByCategory`
    - Call `renderBalance`, `renderTransactionList`, `renderChart` in sequence
    - _Requirements: 1.2, 3.2, 5.4, 5.5, 6.2_

- [ ] 7. Checkpoint — Ensure all view tests pass
  - Run the full test suite; confirm all view-layer property and unit tests pass. Ask the user if any questions arise.

- [ ] 8. Implement Controller layer and wire everything together
  - [ ] 8.1 Implement `handleAddTransaction`
    - Attach to `#transaction-form` `submit` event
    - Read `#item-name`, `#amount`, `#category` values
    - Call `validateForm`; display inline errors and stop if invalid
    - On success: clear error spans, call `addTransaction`, clear form inputs, call `renderAll`
    - _Requirements: 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9_

  - [ ] 8.2 Implement `handleDeleteTransaction`
    - Attach via event delegation on `#transaction-list` listening for clicks on `.delete-btn`
    - Read `data-id` from the clicked button, call `deleteTransaction(id)`, call `renderAll`
    - _Requirements: 4.2, 4.3, 4.4_

  - [ ] 8.3 Bootstrap the application on `DOMContentLoaded`
    - Inside the IIFE, attach both event handlers
    - Call `renderAll()` on page load to restore state from localStorage
    - _Requirements: 1.2, 3.2, 6.2_

- [ ] 9. Final checkpoint — Full integration verification
  - Run the complete test suite and confirm all tests pass
  - Verify the app initializes correctly from localStorage on page load
  - Verify adding and deleting transactions updates balance, list, and chart in one render cycle
  - Ask the user if any questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property tests use [fast-check](https://fast-check.io/) with Vitest (or Jest + jsdom)
- All property test files should include a tag comment: `// Feature: expense-budget-visualizer, Property N: <Title>`
- No build tools — Chart.js is loaded via CDN; tests run in a jsdom environment
- `formatCurrency` should handle the sign correctly: `-$12.50` not `$-12.50`

---

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["2.1", "3.1"] },
    { "id": 1, "tasks": ["2.2", "3.3", "3.6"] },
    { "id": 2, "tasks": ["3.2", "3.4", "3.7", "3.8", "5.1"] },
    { "id": 3, "tasks": ["3.5", "5.2", "5.3", "6.1"] },
    { "id": 4, "tasks": ["6.2", "6.3", "6.4"] },
    { "id": 5, "tasks": ["6.5", "6.6", "6.7", "6.8"] },
    { "id": 6, "tasks": ["6.9"] },
    { "id": 7, "tasks": ["8.1", "8.2"] },
    { "id": 8, "tasks": ["8.3"] }
  ]
}
```
