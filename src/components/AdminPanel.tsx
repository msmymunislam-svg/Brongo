import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, updateDoc, getDoc, query, orderBy, deleteDoc, increment } from 'firebase/firestore';
import { motion } from 'motion/react';
import { 
  ChevronLeft, 
  MessageCircle, 
  Users, 
  Wallet, 
  CheckCircle2, 
  XCircle, 
  Copy, 
  ExternalLink,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';

interface AdminPanelProps {
  setView: (view: 'dashboard' | 'admin' | 'withdrawal') => void;
}

export default function AdminPanel({ setView }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'users' | 'links' | 'withdrawals'>('links');
  const [users, setUsers] = useState<any[]>([]);
  const [links, setLinks] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);

  useEffect(() => {
    const qUsers = query(collection(db, 'users'));
    const unsubscribeUsers = onSnapshot(qUsers, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const qLinks = query(collection(db, 'whatsappLinks'), orderBy('createdAt', 'desc'));
    const unsubscribeLinks = onSnapshot(qLinks, (snapshot) => {
      setLinks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const qWithdrawals = query(collection(db, 'withdrawals'), orderBy('createdAt', 'desc'));
    const unsubscribeWithdrawals = onSnapshot(qWithdrawals, (snapshot) => {
      setWithdrawals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubscribeUsers();
      unsubscribeLinks();
      unsubscribeWithdrawals();
    };
  }, []);

  const handleApproveLink = async (link: any) => {
    try {
      await updateDoc(doc(db, 'whatsappLinks', link.id), { status: 'linked' });
      // Award balance for linking
      await updateDoc(doc(db, 'users', link.userId), {
        balance: increment(120)
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteLink = async (id: string) => {
    await deleteDoc(doc(db, 'whatsappLinks', id));
  };

  const handleWithdrawalAction = async (id: string, userId: string, amount: number, status: 'completed' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'withdrawals', id), { status });
      if (status === 'completed') {
        await updateDoc(doc(db, 'users', userId), {
          balance: increment(-amount)
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen">
      <header className="bg-blue-900 text-white p-6 shadow-lg">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => setView('dashboard')} className="p-2 bg-white/10 rounded-xl">
            <ChevronLeft size={24} />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-black uppercase tracking-widest">Admin Control</h1>
            <p className="text-[10px] opacity-70 flex items-center gap-1">
              <ShieldCheck size={10} /> Authorized Access Only
            </p>
          </div>
        </div>

        <nav className="flex gap-2 p-1 bg-black/20 rounded-2xl">
          <button
            onClick={() => setActiveTab('links')}
            className={`flex-1 py-3 px-2 rounded-xl text-xs font-black uppercase transition-all flex items-center justify-center gap-2 ${
              activeTab === 'links' ? 'bg-white text-blue-900 shadow-xl' : 'text-white/60 hover:text-white'
            }`}
          >
            <MessageCircle size={14} />
            Links
            {links.length > 0 && activeTab !== 'links' && (
              <span className="w-2 h-2 bg-orange-500 rounded-full"/>
            )}
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`flex-1 py-3 px-2 rounded-xl text-xs font-black uppercase transition-all flex items-center justify-center gap-2 ${
              activeTab === 'users' ? 'bg-white text-blue-900 shadow-xl' : 'text-white/60 hover:text-white'
            }`}
          >
            <Users size={14} />
            Users
          </button>
          <button
            onClick={() => setActiveTab('withdrawals')}
            className={`flex-1 py-3 px-2 rounded-xl text-xs font-black uppercase transition-all flex items-center justify-center gap-2 ${
              activeTab === 'withdrawals' ? 'bg-white text-blue-900 shadow-xl' : 'text-white/60 hover:text-white'
            }`}
          >
            <Wallet size={14} />
            Funds
          </button>
        </nav>
      </header>

      <main className="p-4 pt-6 space-y-4">
        {activeTab === 'links' && (
          <div className="space-y-4">
            <h2 className="text-sm font-black text-gray-400 uppercase ml-2">WhatsApp Sessions</h2>
            {links.length === 0 && (
              <div className="bg-white p-12 rounded-[2rem] text-center space-y-2 border-2 border-dashed border-gray-200">
                <RefreshCw className="w-10 h-10 text-gray-200 mx-auto animate-spin-slow" />
                <p className="text-gray-400 font-bold uppercase text-xs">No active requests</p>
              </div>
            )}
            {links.map((link) => (
              <motion.div
                layout
                key={link.id}
                className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] text-gray-400 font-black uppercase underline decoration-blue-200">{link.userEmail}</p>
                    <h3 className="text-xl font-black text-blue-950">{link.whatsappNumber}</h3>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                    link.status === 'linked' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {link.status}
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-2xl flex items-center justify-between border-2 border-gray-100">
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-black text-gray-400 uppercase">Pairing Code</p>
                    <p className="text-lg font-mono font-black text-blue-900">{link.pairingCode}</p>
                  </div>
                  <button 
                    onClick={() => navigator.clipboard.writeText(link.pairingCode)}
                    className="p-3 bg-white rounded-xl shadow-sm hover:text-blue-600 transition-colors"
                  >
                    <Copy size={20} />
                  </button>
                </div>

                <div className="flex gap-2">
                  {link.status === 'pending' && (
                    <button
                      onClick={() => handleApproveLink(link)}
                      className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 size={16} />
                      Verify & Pay
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteLink(link.id)}
                    className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors"
                  >
                    <XCircle size={20} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-2">
            <h2 className="text-sm font-black text-gray-400 uppercase ml-2">User Directory</h2>
            {users.map((u) => (
              <div key={u.id} className="bg-white p-4 rounded-2xl shadow-sm flex items-center justify-between border border-gray-100">
                <div className="space-y-1">
                  <p className="text-xs font-black text-blue-900 tracking-tight">{u.email}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">ID:{u.accountId}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-orange-600">{u.balance.toFixed(2)}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Balance</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'withdrawals' && (
          <div className="space-y-4">
            <h2 className="text-sm font-black text-gray-400 uppercase ml-2">Pending Cashout</h2>
            {withdrawals.filter(w => w.status === 'pending').map((w) => (
              <div key={w.id} className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-orange-100 space-y-4">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-gray-400 uppercase">{w.userEmail}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-black text-blue-900">{w.amount}</span>
                      <span className="text-xs font-bold text-gray-400 uppercase">BDT</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-blue-600">{w.account}</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Target Acc</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleWithdrawalAction(w.id, w.userId, w.amount, 'completed')}
                    className="flex-1 bg-green-500 text-white py-3 rounded-xl font-bold text-sm"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleWithdrawalAction(w.id, w.userId, w.amount, 'rejected')}
                    className="flex-1 bg-gray-100 text-gray-600 py-3 rounded-xl font-bold text-sm"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
}
