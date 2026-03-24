"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeftIcon,
  CalendarIcon,
  ChevronDownIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";

export default function TransactionHistory() {
  const [selectedDate, setSelectedDate] = useState("Select Date Here");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [filterDate, setFilterDate] = useState("");
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [walletBalance, setWalletBalance] = useState(0);

  const fetchTransactions = async () => {
    const mynumber = localStorage.getItem("phone");
    
    // Fetch transactions from Transaction collection filtered by phone
    const transactionsRes = await fetch(`/api/transactions?phone=${mynumber}`);
    const transactionsData = await transactionsRes.json();
    
    const userTransactions = transactionsData.response || [];
    
    // Fetch user wallet balance
    const userRes = await fetch(`/api/getUsers?phone=${mynumber}`);
    const userData = await userRes.json();
    const wallet = userData.data[0]?.wallet || 0;
    
    console.log(userTransactions);
    
    // Transactions are already sorted by createdAt in descending order from API
    setTransactions(userTransactions);
    setFilteredTransactions(userTransactions); // Initialize filtered transactions with all transactions
    setWalletBalance(wallet);
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const filterTransactions = () => {
    if (!filterDate) {
      setFilteredTransactions(transactions);
      return;
    }

    const filtered = transactions.filter((transaction) => {
      const transactionDate = new Date(transaction.createdAt);
      const transactionYearMonth = `${transactionDate.getFullYear()}-${String(
        transactionDate.getMonth() + 1
      ).padStart(2, "0")}`;
      return transactionYearMonth === filterDate;
    });

    // Sort filtered transactions by date in descending order (latest first)
    const sortedFiltered = filtered.sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );

    setFilteredTransactions(sortedFiltered);
  };

  useEffect(() => {
    filterTransactions();
  }, [filterDate, transactions]);

  const handleSearch = () => {
    filterTransactions();
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 bg-black text-black">
        <button
          onClick={() => window.history.back()}
          className="p-2 rounded-full hover:bg-white/10 transition-colors"
        >
          <ChevronLeftIcon className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-white text-lg font-semibold">
          Transaction (History)
        </h1>
        <div className="w-10"></div> {/* Spacer for centering */}
      </div>

      {/* Month Filter */}
      <div className="px-4 mb-6 mt-5">
        <div className="flex items-center space-x-3">
          <div className="flex-1 px-4 py-3 bg-yellow-400 border border-white/30 rounded-lg flex items-center space-x-2">
            {/* <CalendarIcon className="w-4 h-4 text-white" /> */}
            <input
              type="month"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="text-black text-sm outline-none bg-transparent w-full placeholder-white/60 "
              placeholder="Select Month"
            />
          </div>
        </div>
      </div>

      {/* Wallet Balance Card */}
      <div className="px-4 mb-4">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-green-100 text-sm font-medium mb-1">
                Current Wallet Balance
              </div>
              <div className="text-white text-3xl font-bold">
                ₹{walletBalance.toLocaleString()}
              </div>
            </div>
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Content */}
      <div className="px-4 pb-20">
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl shadow-lg overflow-hidden h-[calc(100vh-320px)] flex flex-col">
          {filteredTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center flex-1">
              <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mb-4">
                <CalendarIcon className="w-10 h-10 text-gray-400" />
              </div>
              <div className="text-gray-800 text-lg font-semibold mb-2">
                No Transactions Found
              </div>
              <div className="text-gray-500 text-sm text-center px-8">
                No transactions available for the selected period
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto">
              <div className="divide-y divide-gray-200">
                {filteredTransactions.map((transaction, index) => {
                  const isCredit = transaction.transactionType === "Game Winnings" || transaction.transactionType ===  "Deposit By Admin";
                  const isDebit = transaction.transactionType === "Game Entry Fee" || transaction.transactionType === "Withdrawl By Admin";
                  const previousBalance = transaction.previousAmount || 0;
                  const newBalance = transaction.latestamount || 0;
                  
                  return (
                    <div 
                      key={index} 
                      className="bg-white px-4 py-3 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-3">
                        {/* Left Section - Icon and Details */}
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {/* Transaction Icon */}
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                            isCredit ? "bg-green-100" : isDebit ? "bg-red-100" : "bg-gray-100"
                          }`}>
                            {isCredit ? (
                              <ArrowUpIcon className="w-5 h-5 text-green-600" />
                            ) : isDebit ? (
                              <ArrowDownIcon className="w-5 h-5 text-red-600" />
                            ) : <CheckCircleIcon className="w-5 h-5 text-gray-600" /> }
                          </div>
                          
                          {/* Transaction Details */}
                          <div className="flex-1 min-w-0">
                            <div className=" font-medium text-sm truncate">
                              {transaction.transactionType}
                            </div>
                            <div className="text-gray-500 text-xs mt-0.5">
                              {new Date(transaction.createdAt).toLocaleDateString("en-GB", { 
                                day: "2-digit", 
                                month: "short", 
                                year: "numeric" 
                              })}
                              {" • "}
                              {new Date(transaction.createdAt).toLocaleTimeString("en-GB", {
                                hour: "2-digit",
                                minute: "2-digit"
                              })}
                            </div>
                            {/* Game Details */}
                            {transaction.game && (
                              <div className="text-xs mt-1 text-gray-600">
                                <span className="font-medium">{transaction.game}</span>
                                {transaction.type && <span> • {transaction.type}</span>}
                                {transaction.number && <span> • #{transaction.number}</span>}
                              </div>
                            )}
                            {/* Wallet Balance Change */}
                            <div className="text-xs mt-1 flex items-center gap-1">
                              <span>₹{previousBalance.toLocaleString()}</span>
                              <span>→</span>
                              <span className="font-medium text-gray-600">₹{newBalance.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                        
                        {/* Right Section - Amount */}
                        <div className="text-right flex-shrink-0">
                          <div className={`text-base font-semibold ${
                            isCredit ? "text-green-600" : isDebit ?  "text-red-600"  :"text-gray-600"
                          }`}>
                            {isCredit ? "+" : isDebit ? "-" : ""}₹{transaction.amount.toLocaleString()}
                          </div>
                          <div className="text-gray-400 text-xs mt-0.5 capitalize">
                            {transaction.status}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
