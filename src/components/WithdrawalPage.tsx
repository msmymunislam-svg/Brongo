import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, CreditCard, CheckCircle2, Loader2, ListOrdered } from 'lucide-react';
import { useAuth } from '../App';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface WithdrawalPageProps {
  setView: (view: 'dashboard' | 'admin' | 'withdrawal') => void;
}

export default function WithdrawalPage({ setView }: WithdrawalPageProps) {
  const { profile } = useAuth();
  const [amount, setAmount] = useState<number | null>(null);
  const [account, setAccount] = useState(profile?.whatsappNumber || '');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const presetAmounts = [100, 300, 500, 1000, 2000, 10000];

  const handleWithdraw = async () => {
    if (!amount || !profile || profile.balance < amount) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'withdrawals'), {
        userId: profile.uid,
        userEmail: profile.email,
        amount,
        account,
        status: 'pending',
        createdAt: serverTimestamp(),
      });
      setSuccess(true);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8 text-center">
        <CheckCircle2 size={80} className="text-green-500 mb-6" />
        <h2 className="text-3xl font-bold text-blue-900 mb-2">Request Submitted</h2>
        <p className="text-gray-500 mb-8">Your withdrawal request of {amount} BDT is being processed.</p>
        <button
          onClick={() => setView('dashboard')}
          className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold"
        >
          Back Home
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <header className="bg-white p-6 flex items-center">
        <button onClick={() => setView('dashboard')} className="p-2 -ml-2">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold flex-1 text-center">Withdrawal</h1>
        <button className="p-2 -mr-2">
          <CreditCard size={24} />
        </button>
      </header>

      <div className="p-6 space-y-8">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm text-center">
          <p className="text-sm text-gray-400 mb-2">Withdrawal amount</p>
          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl font-bold text-blue-900">↑</span>
            <h2 className="text-4xl font-black text-blue-950">{amount || '0.0'}</h2>
            <span className="text-lg font-bold text-blue-900 opacity-40">BDT</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {presetAmounts.map((val) => (
            <button
              key={val}
              onClick={() => setAmount(val)}
              className={`py-4 rounded-2xl font-black text-xl transition-all ${
                amount === val 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                  : 'bg-blue-100 text-blue-900'
              }`}
            >
              {val}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="font-medium text-gray-500">Account</span>
              <input 
                type="text" 
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder="Enter account number"
                className="bg-transparent font-bold text-blue-900 outline-none w-32"
              />
            </div>
          </div>

          <button
            onClick={handleWithdraw}
            disabled={!amount || profile!.balance < amount || loading}
            className="w-full bg-blue-900 disabled:bg-gray-300 text-white py-5 rounded-3xl font-bold text-xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" /> : 'Received'}
          </button>
          
          {amount && profile!.balance < amount && (
            <p className="text-center text-red-500 text-sm font-bold">Insufficient balance</p>
          )}
        </div>
      </div>
    </div>
  );
}
