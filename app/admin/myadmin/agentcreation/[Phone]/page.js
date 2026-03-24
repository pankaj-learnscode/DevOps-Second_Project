"use client";
import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useRouter } from "next/navigation";

export default function TransactionHistory() {
 const router = useRouter();
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const phone = useParams().Phone;

  const userTransactions = async () => {
    // Fetch user details
    const userRes = await fetch(`/api/getUsers?phone=${phone}`);
    const userData = await userRes.json();
    setUser(userData.data[0]);
    console.log("✅ User details fetched successfully:", userData.data[0]);
    
    // Fetch transactions from Transaction collection
    const transactionsRes = await fetch(`/api/transactions?phone=${phone}`);
    const transactionsData = await transactionsRes.json();
    setTransactions(transactionsData.response || []);
    console.log("✅ Transactions fetched successfully:", transactionsData.response);
  };

  const goBack = async()=> {
    router.back()
  }

  useEffect(() => {
    if (phone) userTransactions();
  }, [phone]);

  return (
    <div className="p-6 w-full bg-gray-50 min-h-screen">
      <div className="w-full mx-auto bg-white rounded-2xl shadow-lg p-6">
        <button onClick={()=> goBack()} className="text-2xl font-semibold mb-6 text-gray-800 cursor-pointer">
        ← Transaction History
        </button>

        {!user ? (
          <p className="text-gray-500 text-center py-10">Loading user data...</p>
        ) : transactions.length === 0 ? (
          <p className="text-gray-500 text-center py-10">No transactions found.</p>
        ) : (
          <div className="h-[80vh] overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="bg-gray-100 text-left text-gray-600 text-sm uppercase tracking-wider">
                  <th className="px-4 py-3">Txn Type</th>
                  <th className="px-4 py-3">Game</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Number</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Previous Amt</th>
                  <th className="px-4 py-3">Latest Amt</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((item) => (
                  <tr
                    key={item._id}
                    className="border-b hover:bg-gray-50 transition duration-150"
                  >
                    <td className="px-4 py-3 text-sm font-medium text-gray-700">
                      {item.transactionType}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{item.game || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{item.type || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{item.number || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">₹{item.amount}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{item.previousAmount}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{item.latestamount}</td>
                    <td
                      className={`px-4 py-3 text-sm font-semibold ${
                        item.status === "success"
                          ? "text-green-600"
                          : item.status === "pending"
                          ? "text-yellow-600"
                          : "text-red-600"
                      }`}
                    >
                      {item.status}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
