import React, { useState, useMemo } from 'react';
import useAccountingStore from '../stores/accountingStore';
import { formatCurrency } from '../utils/accountingUtils';
import { generateIncomeStatement } from '../utils/reportGenerators';
import { exportIncomeStatementToCSV } from '../utils/exportUtils';

const IncomeExpenseReport = () => {
  const { accounts, transactions } = useAccountingStore();
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });
  
  const incomeStatement = useMemo(() => {
    return generateIncomeStatement(
      accounts,
      transactions,
      dateRange.startDate,
      dateRange.endDate
    );
  }, [accounts, transactions, dateRange]);
  
  const handleExport = () => {
    exportIncomeStatementToCSV(incomeStatement);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Income & Expense Report</h2>
          <p className="text-gray-600 mt-1">Revenue - Expenses = Net Income</p>
        </div>
        <button
          onClick={handleExport}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
        >
          Export to CSV
        </button>
      </div>
      
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) =>
                setDateRange((prev) => ({ ...prev, startDate: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) =>
                setDateRange((prev) => ({ ...prev, endDate: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-green-200 bg-green-50 px-4 py-2 rounded-t-lg">
              REVENUE
            </h3>
            <div className="space-y-2 px-4">
              {incomeStatement.revenues.length > 0 ? (
                incomeStatement.revenues.map((account) => (
                  <div key={account.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">{account.name}</span>
                    <span className="text-green-600 font-medium">
                      {formatCurrency(account.balance)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 italic">No revenue recorded</p>
              )}
              <div className="pt-2 border-t border-gray-200 flex justify-between font-bold">
                <span className="text-gray-900">Total Revenue</span>
                <span className="text-green-600">
                  {formatCurrency(incomeStatement.totalRevenue)}
                </span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-red-200 bg-red-50 px-4 py-2 rounded-t-lg">
              EXPENSES
            </h3>
            <div className="space-y-2 px-4">
              {incomeStatement.expenses.length > 0 ? (
                incomeStatement.expenses.map((account) => (
                  <div key={account.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">{account.name}</span>
                    <span className="text-red-600 font-medium">
                      {formatCurrency(account.balance)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 italic">No expenses recorded</p>
              )}
              <div className="pt-2 border-t border-gray-200 flex justify-between font-bold">
                <span className="text-gray-900">Total Expenses</span>
                <span className="text-red-600">
                  {formatCurrency(incomeStatement.totalExpenses)}
                </span>
              </div>
            </div>
          </div>
          
          <div className="pt-4 border-t-2 border-gray-300">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-lg font-bold text-gray-900">NET INCOME</span>
                <span
                  className={`text-2xl font-bold ${
                    incomeStatement.netIncome >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {formatCurrency(incomeStatement.netIncome)}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">Profit Margin</span>
                <span
                  className={`font-semibold ${
                    incomeStatement.profitMargin >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {incomeStatement.profitMargin.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-green-50 border-l-4 border-green-500 rounded-lg p-4">
          <p className="text-sm text-green-700 font-medium mb-1">Total Revenue</p>
          <p className="text-2xl font-bold text-green-700">
            {formatCurrency(incomeStatement.totalRevenue)}
          </p>
        </div>
        <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-4">
          <p className="text-sm text-red-700 font-medium mb-1">Total Expenses</p>
          <p className="text-2xl font-bold text-red-700">
            {formatCurrency(incomeStatement.totalExpenses)}
          </p>
        </div>
        <div
          className={`${
            incomeStatement.netIncome >= 0
              ? 'bg-blue-50 border-blue-500'
              : 'bg-orange-50 border-orange-500'
          } border-l-4 rounded-lg p-4`}
        >
          <p
            className={`text-sm font-medium mb-1 ${
              incomeStatement.netIncome >= 0 ? 'text-blue-700' : 'text-orange-700'
            }`}
          >
            Net Income
          </p>
          <p
            className={`text-2xl font-bold ${
              incomeStatement.netIncome >= 0 ? 'text-blue-700' : 'text-orange-700'
            }`}
          >
            {formatCurrency(incomeStatement.netIncome)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default IncomeExpenseReport;
