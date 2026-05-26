const form = document.getElementById('budget-form');
const typeField = document.getElementById('type');
const descriptionField = document.getElementById('description');
const amountField = document.getElementById('amount');
const balanceField = document.getElementById('balance');
const incomeField = document.getElementById('income');
const expenseField = document.getElementById('expense');
const transactionsList = document.getElementById('transactions');

let transactions = [];

// --- DATABASE SYNC FUNCTIONS ---
function loadFromDatabase() {
  const savedData = localStorage.getItem('budget_tracker_data');
  if (savedData) {
    transactions = JSON.parse(savedData);
  }
}

function saveToDatabase() {
  localStorage.setItem('budget_tracker_data', JSON.stringify(transactions));
}
// -------------------------------

function formatCurrency(value) {
  return `${value < 0 ? '-' : ''}$${Math.abs(value).toFixed(2)}`;
}

function updateSummary() {
  const income = transactions
    .filter(item => item.type === 'income')
    .reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions
    .filter(item => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0);
  const balance = income - expenses;

  balanceField.textContent = formatCurrency(balance);
  incomeField.textContent = formatCurrency(income);
  expenseField.textContent = formatCurrency(expenses);
}

function renderTransactions() {
  transactionsList.innerHTML = '';
  transactions.forEach((transaction, index) => {
    const item = document.createElement('li');
    item.className = `transaction ${transaction.type}`;
    item.innerHTML = `
      <span>${transaction.description}</span>
      <span>${formatCurrency(transaction.amount)}</span>
      <button type="button" data-index="${index}">Remove</button>
    `;
    transactionsList.appendChild(item);
  });
}

function addTransaction(event) {
  event.preventDefault();
  const type = typeField.value;
  const description = descriptionField.value.trim();
  const amount = parseFloat(amountField.value);
  if (!description || Number.isNaN(amount) || amount <= 0) {
    return;
  }

  transactions.push({ type, description, amount });
  
  saveToDatabase();
  renderTransactions();
  updateSummary();
  form.reset();
  typeField.focus();
}

function removeTransaction(event) {
  if (!event.target.matches('button')) return;
  const index = Number(event.target.dataset.index);
  transactions.splice(index, 1);
  
  saveToDatabase();
  renderTransactions();
  updateSummary();
}

// INITIALIZATION
loadFromDatabase();
renderTransactions();
updateSummary();

form.addEventListener('submit', addTransaction);
transactionsList.addEventListener('click', removeTransaction);