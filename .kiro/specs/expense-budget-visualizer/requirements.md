# Requirements Document

## Introduction

The Expense & Budget Visualizer is a client-side web application built with HTML, CSS, and Vanilla JavaScript. It allows users to track their income and expenses, categorize transactions, view a running total balance, and visualize spending by category using a pie chart. All data is persisted in the browser's Local Storage so records survive page reloads without a backend.

## Glossary

- **App**: The Expense & Budget Visualizer web application.
- **Transaction**: A single financial record consisting of an item name, a numeric amount, and a category. A positive amount represents income; a negative amount represents an expense.
- **Balance**: The sum of all transaction amounts currently stored.
- **Category**: A label that groups transactions (e.g., Food, Transport, Entertainment, Income, Other).
- **Transaction_List**: The UI component that displays all stored transactions.
- **Transaction_Form**: The UI component through which users enter new transactions.
- **Chart**: The pie chart rendered by Chart.js that visualizes spending totals per category.
- **Local_Storage**: The browser Web Storage API used to persist transaction data between sessions.
- **Delete_Button**: The UI control attached to each transaction entry that removes it.

---

## Requirements

### Requirement 1: Total Balance Display

**User Story:** As a user, I want to see my current total balance at all times, so that I have an immediate overview of my financial position.

#### Acceptance Criteria

1. THE App SHALL display a Balance section prominently at the top of the page.
2. WHEN the page loads, THE App SHALL calculate the Balance by summing all transaction amounts stored in Local_Storage and display the result.
3. WHEN a new Transaction is added, THE App SHALL recalculate and update the displayed Balance immediately without a page reload.
4. WHEN a Transaction is deleted, THE App SHALL recalculate and update the displayed Balance immediately without a page reload.
5. THE App SHALL display the Balance formatted as a currency value with two decimal places (e.g., $1,250.00).
6. WHILE the Balance is negative, THE App SHALL display the Balance value in red.
7. WHILE the Balance is zero or positive, THE App SHALL display the Balance value in green.

---

### Requirement 2: Add Transaction Form

**User Story:** As a user, I want to add new transactions using a form, so that I can record my income and expenses with relevant details.

#### Acceptance Criteria

1. THE Transaction_Form SHALL contain an Item Name text input field, an Amount numeric input field, and a Category selector.
2. THE Transaction_Form SHALL provide the following Category options: Food, Transport, Entertainment, Shopping, Health, Income, Other.
3. WHEN the user submits the Transaction_Form with all fields filled and a valid Amount, THE App SHALL create a new Transaction and add it to Local_Storage.
4. WHEN the user submits the Transaction_Form with all fields filled and a valid Amount, THE App SHALL clear all Transaction_Form input fields after successful submission.
5. IF the user submits the Transaction_Form with the Item Name field empty, THEN THE Transaction_Form SHALL display an inline validation error message "Item name is required" and SHALL NOT create a Transaction.
6. IF the user submits the Transaction_Form with the Amount field empty, THEN THE Transaction_Form SHALL display an inline validation error message "Amount is required" and SHALL NOT create a Transaction.
7. IF the user submits the Transaction_Form with an Amount value of zero, THEN THE Transaction_Form SHALL display an inline validation error message "Amount cannot be zero" and SHALL NOT create a Transaction.
8. IF the user submits the Transaction_Form with a non-numeric value in the Amount field, THEN THE Transaction_Form SHALL display an inline validation error message "Amount must be a number" and SHALL NOT create a Transaction.
9. THE Transaction_Form SHALL accept negative Amount values to represent expenses and positive Amount values to represent income.

---

### Requirement 3: Transaction List View

**User Story:** As a user, I want to see all my recorded transactions in a list, so that I can review my financial history.

#### Acceptance Criteria

1. THE Transaction_List SHALL display all Transactions stored in Local_Storage.
2. WHEN the page loads, THE App SHALL render the Transaction_List by reading all Transactions from Local_Storage.
3. THE Transaction_List SHALL display each Transaction's item name, amount (formatted with two decimal places and a currency symbol), and category.
4. THE Transaction_List SHALL display Transactions in reverse chronological order, with the most recently added Transaction appearing first.
5. WHILE no Transactions are stored, THE Transaction_List SHALL display the message "No transactions yet. Add one above!".
6. WHEN a new Transaction is added, THE Transaction_List SHALL update immediately to include the new entry without a page reload.
7. THE Transaction_List SHALL visually distinguish expense transactions (negative amounts) from income transactions (positive amounts) using different text colors — red for expenses and green for income.

---

### Requirement 4: Delete Transaction

**User Story:** As a user, I want to delete a transaction, so that I can remove incorrect or unwanted entries from my history.

#### Acceptance Criteria

1. THE Transaction_List SHALL render a Delete_Button for each Transaction entry.
2. WHEN the user clicks a Delete_Button, THE App SHALL remove the corresponding Transaction from Local_Storage.
3. WHEN the user clicks a Delete_Button, THE Transaction_List SHALL update immediately to remove the deleted entry without a page reload.
4. WHEN the user clicks a Delete_Button, THE App SHALL recalculate and update the Balance and the Chart immediately without a page reload.

---

### Requirement 5: Spending by Category Pie Chart

**User Story:** As a user, I want to see a pie chart of my spending by category, so that I can understand where my money is going.

#### Acceptance Criteria

1. THE App SHALL render a Chart using the Chart.js library that displays the total absolute amount spent per category for all expense Transactions (negative amounts).
2. THE Chart SHALL assign a distinct color to each category slice.
3. THE Chart SHALL display a legend identifying each category and its associated color.
4. WHEN a new Transaction is added, THE Chart SHALL update immediately to reflect the new spending totals without a page reload.
5. WHEN a Transaction is deleted, THE Chart SHALL update immediately to reflect the revised spending totals without a page reload.
6. WHILE no expense Transactions are stored, THE Chart SHALL display a placeholder message "No expense data to display".
7. THE Chart SHALL only include expense Transactions (negative amounts) in its calculations; income Transactions SHALL NOT affect the Chart data.

---

### Requirement 6: Data Persistence

**User Story:** As a user, I want my transactions to be saved between browser sessions, so that I do not lose my data when I close or refresh the page.

#### Acceptance Criteria

1. WHEN a Transaction is created, THE App SHALL serialize the Transaction and save it to Local_Storage under a consistent key.
2. WHEN the page loads, THE App SHALL deserialize all Transactions from Local_Storage and restore the full application state including Balance, Transaction_List, and Chart.
3. WHEN a Transaction is deleted, THE App SHALL update the Local_Storage entry to reflect the removal.
4. IF Local_Storage data is missing or corrupted, THEN THE App SHALL initialize with an empty Transaction list and SHALL NOT throw an unhandled error.

---

### Requirement 7: Responsive Layout

**User Story:** As a user, I want to use the app on both desktop and mobile devices, so that I can track expenses on the go.

#### Acceptance Criteria

1. THE App SHALL render correctly and remain fully usable on viewport widths from 320px to 1920px.
2. WHILE the viewport width is below 600px, THE App SHALL display the Transaction_Form, Transaction_List, and Chart in a single-column stacked layout.
3. WHILE the viewport width is 600px or above, THE App SHALL display the Transaction_Form alongside the Balance and Chart in a multi-column layout.
4. THE App SHALL use only the files `index.html`, `css/style.css`, and `js/script.js` with no additional build tools or frameworks.
