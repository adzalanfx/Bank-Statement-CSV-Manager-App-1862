import React, { useMemo } from 'react';
import useAccountingStore from '../stores/accountingStore';
import { formatCurrency } from '../utils/accountingUtils';
import { generateIncomeStatement, generateMonthlyComparison } from '../utils/reportGenerators';

const Dashboard = () => {
  const { accounts, transactions } = useAccountingStore();
  
  const stats = useMemo(() => {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    const incomeStatement = generateIncomeStatement(
      accounts,
      transactions,
      firstDayOfMonth.toISOString(),
      lastDayOfMonth.toISOString()
    );
    
    const totalAssets = accounts
      .filter((acc) => acc.type === 'asset' && acc.isActive)
      .reduce((sum, acc) => sum + acc.balance, 0);
    
    const totalLiabilities = accounts
      .filter((acc) => acc.type === 'liability' && acc.isActive)
      .reduce((sum, acc) => sum + acc.balance, 0);
    
    const monthlyData = generateMonthlyComparison(transactions);
    const lastThreeMonths = monthlyData.slice(-3);
    
    return {
      monthlyRevenue: incomeStatement.totalRevenue,
      monthlyExpenses: incomeStatement.totalExpenses,
      netIncome: incomeStatement.netIncome,
      totalAssets,
      totalLiabilities,
      netWorth: totalAssets - totalLiabilities,
      transactionCount: transactions.length,
      lastThreeMonths,
    };
  }, [accounts, transactions]);
  
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600 mt-1">Overview of your financial status</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Monthly Revenue"
          value={formatCurrency(stats.monthlyRevenue)}
          trend={stats.monthlyRevenue > 0 ? 'positive' : 'neutral'}
        />
        <StatCard
          title="Monthly Expenses"
          value={formatCurrency(stats.monthlyExpenses)}
          trend={stats.monthlyExpenses > 0 ? 'negative' : 'neutral'}
        />
        <StatCard
          title="Net Income"
          value={formatCurrency(stats.netIncome)}
          trend={stats.netIncome > 0 ? 'positive' : stats.netIncome < 0 ? 'negative' : 'neutral'}
        />
        <StatCard
          title="Net Worth"
          value={formatCurrency(stats.netWorth)}
          trend={stats.netWorth > 0 ? 'positive' : stats.netWorth < 0 ? 'negative' : 'neutral'}
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Position</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Assets</span>
              <span className="font-semibold text-gray-900">{formatCurrency(stats.totalAssets)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Liabilities</span>
              <span className="font-semibold text-gray-900">{formatCurrency(stats.totalLiabilities)}</span>
            </div>
            <div className="border-t pt-3 flex justify-between items-center">
              <span className="text-gray-900 font-semibold">Net Worth</span>
              <span className="font-bold text-lg text-gray-900">{formatCurrency(stats.netWorth)}</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Transactions</span>
              <span className="font-semibold text-gray-900">{stats.transactionCount}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Active Accounts</span>
              <span className="font-semibold text-gray-900">
                {accounts.filter((acc) => acc.isActive).length}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      {stats.lastThreeMonths.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Last 3 Months Comparison</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Month
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Income
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Expenses
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Net Income
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {stats.lastThreeMonths.map((month) => (
                  <tr key={month.month}>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                      {new Date(month.month + '-01').toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                      })}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-green-600">
                      {formatCurrency(month.income)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-right text-red-600">
                      {formatCurrency(month.expenses)}
                    </td>
                    <td className={`px-4 py-3 whitespace-nowrap text-sm text-right font-semibold ${
                      month.netIncome >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {formatCurrency(month.netIncome)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ title, value, trend }) => {
  const trendColors = {
    positive: 'bg-green-50 border-green-200',
    negative: 'bg-red-50 border-red-200',
    neutral: 'bg-gray-50 border-gray-200',
  };
  
  const textColors = {
    positive: 'text-green-700',
    negative: 'text-red-700',
    neutral: 'text-gray-700',
  };
  
  return (
    <div className={`bg-white rounded-lg shadow p-6 border-l-4 ${trendColors[trend]}`}>
      <p className="text-sm text-gray-600 mb-1">{title}</p>
      <p className={`text-2xl font-bold ${textColors[trend]}`}>{value}</p>
    </div>
  );
};

export default Dashboard;
