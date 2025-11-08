import { formatCurrency, formatDate } from './accountingUtils';

export const exportToCSV = (data, filename) => {
  const csv = convertToCSV(data);
  downloadFile(csv, filename, 'text/csv');
};

const convertToCSV = (data) => {
  if (!data || data.length === 0) return '';
  
  const headers = Object.keys(data[0]);
  const csvRows = [];
  
  csvRows.push(headers.join(','));
  
  data.forEach((row) => {
    const values = headers.map((header) => {
      const value = row[header];
      const escaped = ('' + value).replace(/"/g, '\\"');
      return `"${escaped}"`;
    });
    csvRows.push(values.join(','));
  });
  
  return csvRows.join('\n');
};

const downloadFile = (content, filename, mimeType) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportTransactionsToCSV = (transactions, accounts) => {
  const data = transactions.map((txn) => {
    const debitAccount = accounts.find((acc) => acc.id === txn.debitAccount);
    const creditAccount = accounts.find((acc) => acc.id === txn.creditAccount);
    
    return {
      Date: formatDate(txn.date),
      Description: txn.description,
      Type: txn.type || 'N/A',
      'Debit Account': debitAccount?.name || 'Unknown',
      'Credit Account': creditAccount?.name || 'Unknown',
      Amount: txn.amount,
    };
  });
  
  exportToCSV(data, `transactions-${new Date().toISOString().split('T')[0]}.csv`);
};

export const exportTrialBalanceToCSV = (trialBalance) => {
  const data = trialBalance.accounts.map((acc) => ({
    Account: acc.name,
    Type: acc.type,
    Debit: acc.debit,
    Credit: acc.credit,
  }));
  
  data.push({
    Account: 'TOTAL',
    Type: '',
    Debit: trialBalance.totalDebits,
    Credit: trialBalance.totalCredits,
  });
  
  exportToCSV(data, `trial-balance-${new Date().toISOString().split('T')[0]}.csv`);
};

export const exportBalanceSheetToCSV = (balanceSheet) => {
  const data = [];
  
  data.push({ Section: 'ASSETS', Account: '', Amount: '' });
  data.push({ Section: 'Current Assets', Account: '', Amount: '' });
  balanceSheet.assets.currentAssets.forEach((acc) => {
    data.push({ Section: '', Account: acc.name, Amount: acc.balance });
  });
  
  data.push({ Section: 'Fixed Assets', Account: '', Amount: '' });
  balanceSheet.assets.fixedAssets.forEach((acc) => {
    data.push({ Section: '', Account: acc.name, Amount: acc.balance });
  });
  
  data.push({ Section: 'Total Assets', Account: '', Amount: balanceSheet.assets.total });
  data.push({ Section: '', Account: '', Amount: '' });
  
  data.push({ Section: 'LIABILITIES', Account: '', Amount: '' });
  data.push({ Section: 'Current Liabilities', Account: '', Amount: '' });
  balanceSheet.liabilities.currentLiabilities.forEach((acc) => {
    data.push({ Section: '', Account: acc.name, Amount: acc.balance });
  });
  
  data.push({ Section: 'Long-term Liabilities', Account: '', Amount: '' });
  balanceSheet.liabilities.longTermLiabilities.forEach((acc) => {
    data.push({ Section: '', Account: acc.name, Amount: acc.balance });
  });
  
  data.push({ Section: 'Total Liabilities', Account: '', Amount: balanceSheet.liabilities.total });
  data.push({ Section: '', Account: '', Amount: '' });
  
  data.push({ Section: 'EQUITY', Account: '', Amount: '' });
  balanceSheet.equity.accounts.forEach((acc) => {
    data.push({ Section: '', Account: acc.name, Amount: acc.balance });
  });
  data.push({ Section: '', Account: 'Net Income', Amount: balanceSheet.equity.netIncome });
  data.push({ Section: 'Total Equity', Account: '', Amount: balanceSheet.equity.total });
  data.push({ Section: '', Account: '', Amount: '' });
  data.push({ Section: 'Total Liabilities & Equity', Account: '', Amount: balanceSheet.totalLiabilitiesAndEquity });
  
  exportToCSV(data, `balance-sheet-${new Date().toISOString().split('T')[0]}.csv`);
};

export const exportIncomeStatementToCSV = (incomeStatement) => {
  const data = [];
  
  data.push({ Section: 'REVENUE', Account: '', Amount: '' });
  incomeStatement.revenues.forEach((acc) => {
    data.push({ Section: '', Account: acc.name, Amount: acc.balance });
  });
  data.push({ Section: 'Total Revenue', Account: '', Amount: incomeStatement.totalRevenue });
  data.push({ Section: '', Account: '', Amount: '' });
  
  data.push({ Section: 'EXPENSES', Account: '', Amount: '' });
  incomeStatement.expenses.forEach((acc) => {
    data.push({ Section: '', Account: acc.name, Amount: acc.balance });
  });
  data.push({ Section: 'Total Expenses', Account: '', Amount: incomeStatement.totalExpenses });
  data.push({ Section: '', Account: '', Amount: '' });
  
  data.push({ Section: 'NET INCOME', Account: '', Amount: incomeStatement.netIncome });
  
  exportToCSV(data, `income-statement-${new Date().toISOString().split('T')[0]}.csv`);
};

export const exportAccountsToCSV = (accounts) => {
  const data = accounts.map((acc) => ({
    Name: acc.name,
    Type: acc.type,
    Category: acc.category,
    Balance: acc.balance,
    Status: acc.isActive ? 'Active' : 'Inactive',
  }));
  
  exportToCSV(data, `accounts-${new Date().toISOString().split('T')[0]}.csv`);
};
