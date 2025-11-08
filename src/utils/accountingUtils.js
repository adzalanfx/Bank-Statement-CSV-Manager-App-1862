export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const calculateAccountBalance = (transactions, accountId) => {
  return transactions.reduce((balance, txn) => {
    if (txn.debitAccount === accountId) {
      return balance + txn.amount;
    }
    if (txn.creditAccount === accountId) {
      return balance - txn.amount;
    }
    return balance;
  }, 0);
};

export const getAccountsByType = (accounts, type) => {
  return accounts.filter((acc) => acc.type === type && acc.isActive);
};

export const calculateTotalByType = (accounts, type) => {
  return accounts
    .filter((acc) => acc.type === type && acc.isActive)
    .reduce((total, acc) => total + acc.balance, 0);
};

export const filterTransactionsByDateRange = (transactions, startDate, endDate) => {
  if (!startDate && !endDate) return transactions;
  
  return transactions.filter((txn) => {
    const txnDate = new Date(txn.date);
    const start = startDate ? new Date(startDate) : new Date('1900-01-01');
    const end = endDate ? new Date(endDate) : new Date('2100-12-31');
    
    return txnDate >= start && txnDate <= end;
  });
};

export const filterTransactionsByType = (transactions, type) => {
  if (!type || type === 'all') return transactions;
  return transactions.filter((txn) => txn.type === type);
};

export const calculateNetIncome = (accounts) => {
  const totalRevenue = calculateTotalByType(accounts, 'revenue');
  const totalExpenses = calculateTotalByType(accounts, 'expense');
  return totalRevenue - totalExpenses;
};

export const groupTransactionsByMonth = (transactions) => {
  const grouped = {};
  
  transactions.forEach((txn) => {
    const date = new Date(txn.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    if (!grouped[monthKey]) {
      grouped[monthKey] = {
        income: 0,
        expenses: 0,
        transactions: [],
      };
    }
    
    grouped[monthKey].transactions.push(txn);
    
    if (txn.type === 'income') {
      grouped[monthKey].income += txn.amount;
    } else if (txn.type === 'expense') {
      grouped[monthKey].expenses += txn.amount;
    }
  });
  
  return grouped;
};

export const sortTransactions = (transactions, sortBy = 'date', order = 'desc') => {
  return [...transactions].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'date':
        comparison = new Date(a.date) - new Date(b.date);
        break;
      case 'amount':
        comparison = a.amount - b.amount;
        break;
      case 'description':
        comparison = a.description.localeCompare(b.description);
        break;
      default:
        comparison = 0;
    }
    
    return order === 'asc' ? comparison : -comparison;
  });
};

export const validateTransaction = (transaction) => {
  const errors = [];
  
  if (!transaction.description || transaction.description.trim() === '') {
    errors.push('Description is required');
  }
  
  if (!transaction.amount || transaction.amount <= 0) {
    errors.push('Amount must be greater than 0');
  }
  
  if (!transaction.debitAccount) {
    errors.push('Debit account is required');
  }
  
  if (!transaction.creditAccount) {
    errors.push('Credit account is required');
  }
  
  if (transaction.debitAccount === transaction.creditAccount) {
    errors.push('Debit and credit accounts must be different');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const getAccountTypeLabel = (type) => {
  const labels = {
    asset: 'Asset',
    liability: 'Liability',
    equity: 'Equity',
    revenue: 'Revenue',
    expense: 'Expense',
  };
  return labels[type] || type;
};

export const getCategoryLabel = (category) => {
  const labels = {
    'current-asset': 'Current Asset',
    'fixed-asset': 'Fixed Asset',
    'current-liability': 'Current Liability',
    'long-term-liability': 'Long-term Liability',
    'equity': 'Equity',
    'operating-revenue': 'Operating Revenue',
    'operating-expense': 'Operating Expense',
  };
  return labels[category] || category;
};
