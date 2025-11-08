import React, { useState, useMemo } from 'react';
import useAccountingStore from '../stores/accountingStore';
import { formatCurrency } from '../utils/accountingUtils';
import { generateBalanceSheet } from '../utils/reportGenerators';
import { exportBalanceSheetToCSV } from '../utils/exportUtils';

const BalanceSheetReport = () => {
  const { accounts, transactions } = useAccountingStore();
  const [asOfDate, setAsOfDate] = useState(new Date().toISOString().split('T')[0]);
  
  const balanceSheet = useMemo(() => {
    return generateBalanceSheet(accounts, transactions, asOfDate);
  }, [accounts, transactions, asOfDate]);
  
  const handleExport = () => {
    exportBalanceSheetToCSV(balanceSheet);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Balance Sheet</h2>
          <p className="text-gray-600 mt-1">Assets = Liabilities + Equity</p>
        </div>
        <button
          onClick={handleExport}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
        >
          Export to CSV
        </button>
      </div>
      
      <div className="bg-white rounded-lg shadow p-6">
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            As of Date
          </label>
          <input
            type="date"
            value={asOfDate}
            onChange={(e) => setAsOfDate(e.target.value)}
            className="w-full sm:w-64 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        
        {!balanceSheet.isBalanced && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700 font-medium">
              Warning: Balance sheet does not balance! Assets should equal Liabilities + Equity.
            </p>
          </div>
        )}
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-gray-200">
              ASSETS
            </h3>
            
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Current Assets</h4>
                <div className="space-y-1 ml-4">
                  {balanceSheet.assets.currentAssets.map((account) => (
                    <div key={account.id} className="flex justify-between text-sm">
                      <span className="text-gray-600">{account.name}</span>
                      <span className="text-gray-900">{formatCurrency(account.balance)}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Fixed Assets</h4>
                <div className="space-y-1 ml-4">
                  {balanceSheet.assets.fixedAssets.map((account) => (
                    <div key={account.id} className="flex justify-between text-sm">
                      <span className="text-gray-600">{account.name}</span>
                      <span className="text-gray-900">{formatCurrency(account.balance)}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="pt-2 border-t border-gray-200">
                <div className="flex justify-between font-bold">
                  <span className="text-gray-900">Total Assets</span>
                  <span className="text-gray-900">{formatCurrency(balanceSheet.assets.total)}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b-2 border-gray-200">
              LIABILITIES & EQUITY
            </h3>
            
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Current Liabilities</h4>
                <div className="space-y-1 ml-4">
                  {balanceSheet.liabilities.currentLiabilities.map((account) => (
                    <div key={account.id} className="flex justify-between text-sm">
                      <span className="text-gray-600">{account.name}</span>
                      <span className="text-gray-900">{formatCurrency(account.balance)}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Long-term Liabilities</h4>
                <div className="space-y-1 ml-4">
                  {balanceSheet.liabilities.longTermLiabilities.map((account) => (
                    <div key={account.id} className="flex justify-between text-sm">
                      <span className="text-gray-600">{account.name}</span>
                      <span className="text-gray-900">{formatCurrency(account.balance)}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="pt-2 border-t border-gray-200">
                <div className="flex justify-between font-semibold">
                  <span className="text-gray-900">Total Liabilities</span>
                  <span className="text-gray-900">{formatCurrency(balanceSheet.liabilities.total)}</span>
                </div>
              </div>
              
              <div className="pt-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Equity</h4>
                <div className="space-y-1 ml-4">
                  {balanceSheet.equity.accounts.map((account) => (
                    <div key={account.id} className="flex justify-between text-sm">
                      <span className="text-gray-600">{account.name}</span>
                      <span className="text-gray-900">{formatCurrency(account.balance)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Net Income</span>
                    <span className={balanceSheet.equity.netIncome >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {formatCurrency(balanceSheet.equity.netIncome)}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="pt-2 border-t border-gray-200">
                <div className="flex justify-between font-semibold">
                  <span className="text-gray-900">Total Equity</span>
                  <span className="text-gray-900">{formatCurrency(balanceSheet.equity.total)}</span>
                </div>
              </div>
              
              <div className="pt-2 border-t-2 border-gray-300">
                <div className="flex justify-between font-bold">
                  <span className="text-gray-900">Total Liabilities & Equity</span>
                  <span className="text-gray-900">
                    {formatCurrency(balanceSheet.totalLiabilitiesAndEquity)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Balance Status:</span>
            <span
              className={`text-sm font-bold ${
                balanceSheet.isBalanced ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {balanceSheet.isBalanced ? 'BALANCED ✓' : 'NOT BALANCED ✗'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BalanceSheetReport;
