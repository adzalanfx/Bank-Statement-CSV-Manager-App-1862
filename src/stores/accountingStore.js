import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const defaultAccounts = [
  // Assets
  { id: 'acc-1', name: 'Cash', type: 'asset', category: 'current-asset', balance: 0, isActive: true },
  { id: 'acc-2', name: 'Bank Account', type: 'asset', category: 'current-asset', balance: 0, isActive: true },
  { id: 'acc-3', name: 'Accounts Receivable', type: 'asset', category: 'current-asset', balance: 0, isActive: true },
  { id: 'acc-4', name: 'Equipment', type: 'asset', category: 'fixed-asset', balance: 0, isActive: true },
  
  // Liabilities
  { id: 'acc-5', name: 'Accounts Payable', type: 'liability', category: 'current-liability', balance: 0, isActive: true },
  { id: 'acc-6', name: 'Loans Payable', type: 'liability', category: 'long-term-liability', balance: 0, isActive: true },
  
  // Equity
  { id: 'acc-7', name: 'Owner\'s Equity', type: 'equity', category: 'equity', balance: 0, isActive: true },
  { id: 'acc-8', name: 'Retained Earnings', type: 'equity', category: 'equity', balance: 0, isActive: true },
  
  // Revenue
  { id: 'acc-9', name: 'Service Revenue', type: 'revenue', category: 'operating-revenue', balance: 0, isActive: true },
  { id: 'acc-10', name: 'Sales Revenue', type: 'revenue', category: 'operating-revenue', balance: 0, isActive: true },
  
  // Expenses
  { id: 'acc-11', name: 'Rent Expense', type: 'expense', category: 'operating-expense', balance: 0, isActive: true },
  { id: 'acc-12', name: 'Utilities Expense', type: 'expense', category: 'operating-expense', balance: 0, isActive: true },
  { id: 'acc-13', name: 'Salaries Expense', type: 'expense', category: 'operating-expense', balance: 0, isActive: true },
  { id: 'acc-14', name: 'Office Supplies', type: 'expense', category: 'operating-expense', balance: 0, isActive: true },
  { id: 'acc-15', name: 'Marketing Expense', type: 'expense', category: 'operating-expense', balance: 0, isActive: true },
  { id: 'acc-16', name: 'Insurance Expense', type: 'expense', category: 'operating-expense', balance: 0, isActive: true },
];

const useAccountingStore = create(
  persist(
    (set, get) => ({
      accounts: defaultAccounts,
      transactions: [],
      
      // Account Management
      addAccount: (account) => {
        const newAccount = {
          id: `acc-${Date.now()}`,
          ...account,
          balance: 0,
          isActive: true,
        };
        set((state) => ({
          accounts: [...state.accounts, newAccount],
        }));
      },
      
      updateAccount: (id, updates) => {
        set((state) => ({
          accounts: state.accounts.map((acc) =>
            acc.id === id ? { ...acc, ...updates } : acc
          ),
        }));
      },
      
      deleteAccount: (id) => {
        set((state) => ({
          accounts: state.accounts.filter((acc) => acc.id !== id),
        }));
      },
      
      // Transaction Management
      addTransaction: (transaction) => {
        const newTransaction = {
          id: `txn-${Date.now()}`,
          date: new Date().toISOString(),
          ...transaction,
        };
        
        set((state) => {
          const updatedAccounts = state.accounts.map((acc) => {
            if (acc.id === transaction.debitAccount) {
              return { ...acc, balance: acc.balance + transaction.amount };
            }
            if (acc.id === transaction.creditAccount) {
              return { ...acc, balance: acc.balance - transaction.amount };
            }
            return acc;
          });
          
          return {
            transactions: [...state.transactions, newTransaction],
            accounts: updatedAccounts,
          };
        });
      },
      
      updateTransaction: (id, updates) => {
        const oldTransaction = get().transactions.find((txn) => txn.id === id);
        
        set((state) => {
          let updatedAccounts = [...state.accounts];
          
          // Reverse old transaction
          if (oldTransaction) {
            updatedAccounts = updatedAccounts.map((acc) => {
              if (acc.id === oldTransaction.debitAccount) {
                return { ...acc, balance: acc.balance - oldTransaction.amount };
              }
              if (acc.id === oldTransaction.creditAccount) {
                return { ...acc, balance: acc.balance + oldTransaction.amount };
              }
              return acc;
            });
          }
          
          // Apply new transaction
          const newTransaction = { ...oldTransaction, ...updates };
          updatedAccounts = updatedAccounts.map((acc) => {
            if (acc.id === newTransaction.debitAccount) {
              return { ...acc, balance: acc.balance + newTransaction.amount };
            }
            if (acc.id === newTransaction.creditAccount) {
              return { ...acc, balance: acc.balance - newTransaction.amount };
            }
            return acc;
          });
          
          return {
            transactions: state.transactions.map((txn) =>
              txn.id === id ? newTransaction : txn
            ),
            accounts: updatedAccounts,
          };
        });
      },
      
      deleteTransaction: (id) => {
        const transaction = get().transactions.find((txn) => txn.id === id);
        
        set((state) => {
          const updatedAccounts = state.accounts.map((acc) => {
            if (acc.id === transaction.debitAccount) {
              return { ...acc, balance: acc.balance - transaction.amount };
            }
            if (acc.id === transaction.creditAccount) {
              return { ...acc, balance: acc.balance + transaction.amount };
            }
            return acc;
          });
          
          return {
            transactions: state.transactions.filter((txn) => txn.id !== id),
            accounts: updatedAccounts,
          };
        });
      },
      
      // Quick transaction helpers
      addIncome: (description, amount, account, date) => {
        const revenueAccount = get().accounts.find(
          (acc) => acc.type === 'revenue' && acc.name === 'Service Revenue'
        );
        
        get().addTransaction({
          description,
          amount: parseFloat(amount),
          debitAccount: account,
          creditAccount: revenueAccount.id,
          type: 'income',
          date: date || new Date().toISOString(),
        });
      },
      
      addExpense: (description, amount, account, expenseAccount, date) => {
        get().addTransaction({
          description,
          amount: parseFloat(amount),
          debitAccount: expenseAccount,
          creditAccount: account,
          type: 'expense',
          date: date || new Date().toISOString(),
        });
      },
      
      // Reset data
      resetData: () => {
        set({
          accounts: defaultAccounts,
          transactions: [],
        });
      },
      
      // Import data
      importData: (data) => {
        set({
          accounts: data.accounts || defaultAccounts,
          transactions: data.transactions || [],
        });
      },
    }),
    {
      name: 'accounting-storage',
    }
  )
);

export default useAccountingStore;
