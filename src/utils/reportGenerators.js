import {
  getAccountsByType,
  calculateTotalByType,
  filterTransactionsByDateRange,
  calculateNetIncome,
} from './accountingUtils';

export const generateTrialBalance = (accounts, transactions, startDate, endDate) => {
  const filteredTransactions = filterTransactionsByDateRange(transactions, startDate, endDate);
  
  const accountBalances = accounts.map((account) => {
    const balance = filteredTransactions.reduce((sum, txn) => {
      if (txn.debitAccount === account.id) {
        return sum + txn.amount;
      }
      if (txn.creditAccount === account.id) {
        return sum - txn.amount;
      }
      return sum;
    }, 0);
    
    return {
      ...account,
      debit: balance > 0 ? balance : 0,
      credit: balance < 0 ? Math.abs(balance) : 0,
    };
  });
  
  const totalDebits = accountBalances.reduce((sum, acc) => sum + acc.debit, 0);
  const totalCredits = accountBalances.reduce((sum, acc) => sum + acc.credit, 0);
  
  return {
    accounts: accountBalances.filter((acc) => acc.debit !== 0 || acc.credit !== 0),
    totalDebits,
    totalCredits,
    isBalanced: Math.abs(totalDebits - totalCredits) < 0.01,
  };
};

export const generateBalanceSheet = (accounts, transactions, asOfDate) => {
  const filteredTransactions = filterTransactionsByDateRange(
    transactions,
    null,
    asOfDate || new Date().toISOString()
  );
  
  const accountsWithBalances = accounts.map((account) => {
    const balance = filteredTransactions.reduce((sum, txn) => {
      if (txn.debitAccount === account.id) {
        return sum + txn.amount;
      }
      if (txn.creditAccount === account.id) {
        return sum - txn.amount;
      }
      return sum;
    }, 0);
    
    return { ...account, balance };
  });
  
  const assets = getAccountsByType(accountsWithBalances, 'asset');
  const liabilities = getAccountsByType(accountsWithBalances, 'liability');
  const equity = getAccountsByType(accountsWithBalances, 'equity');
  
  const totalAssets = assets.reduce((sum, acc) => sum + acc.balance, 0);
  const totalLiabilities = liabilities.reduce((sum, acc) => sum + acc.balance, 0);
  const totalEquity = equity.reduce((sum, acc) => sum + acc.balance, 0);
  
  const netIncome = calculateNetIncome(accountsWithBalances);
  const totalEquityWithIncome = totalEquity + netIncome;
  
  return {
    assets: {
      currentAssets: assets.filter((acc) => acc.category === 'current-asset'),
      fixedAssets: assets.filter((acc) => acc.category === 'fixed-asset'),
      total: totalAssets,
    },
    liabilities: {
      currentLiabilities: liabilities.filter((acc) => acc.category === 'current-liability'),
      longTermLiabilities: liabilities.filter((acc) => acc.category === 'long-term-liability'),
      total: totalLiabilities,
    },
    equity: {
      accounts: equity,
      netIncome,
      total: totalEquityWithIncome,
    },
    totalLiabilitiesAndEquity: totalLiabilities + totalEquityWithIncome,
    isBalanced: Math.abs(totalAssets - (totalLiabilities + totalEquityWithIncome)) < 0.01,
  };
};

export const generateIncomeStatement = (accounts, transactions, startDate, endDate) => {
  const filteredTransactions = filterTransactionsByDateRange(transactions, startDate, endDate);
  
  const accountsWithBalances = accounts.map((account) => {
    const balance = filteredTransactions.reduce((sum, txn) => {
      if (txn.debitAccount === account.id) {
        return sum + txn.amount;
      }
      if (txn.creditAccount === account.id) {
        return sum - txn.amount;
      }
      return sum;
    }, 0);
    
    return { ...account, balance };
  });
  
  const revenues = getAccountsByType(accountsWithBalances, 'revenue');
  const expenses = getAccountsByType(accountsWithBalances, 'expense');
  
  const totalRevenue = revenues.reduce((sum, acc) => sum + acc.balance, 0);
  const totalExpenses = expenses.reduce((sum, acc) => sum + acc.balance, 0);
  const netIncome = totalRevenue - totalExpenses;
  
  return {
    revenues,
    expenses,
    totalRevenue,
    totalExpenses,
    netIncome,
    profitMargin: totalRevenue > 0 ? (netIncome / totalRevenue) * 100 : 0,
  };
};

export const generateCashFlowStatement = (transactions, startDate, endDate) => {
  const filteredTransactions = filterTransactionsByDateRange(transactions, startDate, endDate);
  
  const cashFlows = {
    operating: [],
    investing: [],
    financing: [],
  };
  
  filteredTransactions.forEach((txn) => {
    if (txn.type === 'income' || txn.type === 'expense') {
      cashFlows.operating.push(txn);
    }
  });
  
  const operatingCashFlow = cashFlows.operating.reduce((sum, txn) => {
    return txn.type === 'income' ? sum + txn.amount : sum - txn.amount;
  }, 0);
  
  return {
    operating: {
      transactions: cashFlows.operating,
      total: operatingCashFlow,
    },
    investing: {
      transactions: cashFlows.investing,
      total: 0,
    },
    financing: {
      transactions: cashFlows.financing,
      total: 0,
    },
    netCashFlow: operatingCashFlow,
  };
};

export const generateMonthlyComparison = (transactions) => {
  const monthlyData = {};
  
  transactions.forEach((txn) => {
    const date = new Date(txn.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = {
        month: monthKey,
        income: 0,
        expenses: 0,
        netIncome: 0,
      };
    }
    
    if (txn.type === 'income') {
      monthlyData[monthKey].income += txn.amount;
    } else if (txn.type === 'expense') {
      monthlyData[monthKey].expenses += txn.amount;
    }
  });
  
  Object.keys(monthlyData).forEach((key) => {
    monthlyData[key].netIncome = monthlyData[key].income - monthlyData[key].expenses;
  });
  
  return Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month));
};
