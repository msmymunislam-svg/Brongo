import React, { useState } from 'react';
import { useAuth } from '../App';
import { motion } from 'motion/react';
import { 
  Settings, 
  ChevronRight, 
  MessageCircle, 
  Send, 
  Users, 
  Share2, 
  Play, 
  Facebook, 
  Instagram, 
  Twitter 
} from 'lucide-react';
import TaskModal from './TaskModal';

interface DashboardProps {
  setView: (view: 'dashboard' | 'admin' | 'withdrawal') => void;
}

export default function Dashboard({ setView }: DashboardProps) {
  const { profile, logout } = useAuth();
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  const tasks = [
    { title: 'WhatsApp', price: '৳120/কাজ', icon: <MessageCircle className="text-green-500" />, comingSoon: false },
    { title: 'YouTube', icon: <Play className="text-red-500" />, comingSoon: true },
    { title: 'Facebook', icon: <Facebook className="text-blue-600" />, comingSoon: true },
    { title: 'Instagram', icon: <Instagram className="text-pink-600" />, comingSoon: true },
    { title: 'X', icon: <Twitter className="text-black" />, comingSoon: true },
    { title: 'Telegram', icon: <Send className="text-blue-400" />, comingSoon: true },
  ];

  return (
    <div className="pb-10">
      {/* Header */}
      <header className="p-6 flex items-center justify-between bg-white sticky top-0 z-10">
        <h1 className="text-3xl font-extrabold text-blue-900 tracking-tight">Banglio</h1>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest leading-none">ID:{profile?.accountId}</p>
          </div>
          <button 
            onClick={() => profile?.isAdmin && setView('admin')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <Settings size={22} className="text-gray-600" />
          </button>
        </div>
      </header>

      <div className="px-5 space-y-4">
        {/* Balance Card */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-[2rem] p-6 text-white shadow-lg shadow-blue-200">
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-yellow-400 p-1.5 rounded-full">
              <span className="text-[10px] filter drop-shadow-sm">💰</span>
            </div>
            <p className="text-sm font-medium opacity-90">Account Balance</p>
          </div>
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold">{profile?.balance.toFixed(3)} BDT</h2>
            <button 
              onClick={() => setView('withdrawal')}
              className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-2xl text-sm font-bold flex items-center gap-2 transition-transform active:scale-95"
            >
              Withdrawal
              <ChevronRight size={16} />
            </button>
          </div>
          
          <div className="mt-6 bg-white/10 p-4 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <Settings size={18} />
              </div>
              <p className="text-sm font-medium">Bank card added</p>
            </div>
            {profile?.bankCardAdded ? (
              <div className="bg-green-400/20 text-green-100 p-1 rounded-full">
                <ChevronRight size={16} />
              </div>
            ) : (
              <ChevronRight size={16} className="opacity-50" />
            )}
          </div>
        </div>

        {/* Support Center */}
        <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-orange-100 p-2 rounded-xl">
              <span className="text-lg">🔔</span>
            </div>
            <h3 className="font-bold text-gray-800">Help & Support Center</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <a href="https://wa.me/something" className="flex items-center justify-center gap-2 bg-blue-50 text-blue-700 py-3 rounded-2xl font-bold text-sm">
              <MessageCircle size={18} className="text-green-500 fill-green-500/20" />
              WhatsApp
            </a>
            <a href="https://t.me/something" className="flex items-center justify-center gap-2 bg-blue-50 text-blue-700 py-3 rounded-2xl font-bold text-sm">
              <Send size={18} className="text-blue-500 fill-blue-500/20" />
              Telegram
            </a>
          </div>
        </div>

        {/* My Team */}
        <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-xl">
                <Users size={20} className="text-blue-600" />
              </div>
              <h3 className="font-bold text-gray-800">My Team</h3>
            </div>
            <ChevronRight size={20} className="text-blue-300" />
          </div>
          <button className="w-full bg-blue-500 hover:bg-blue-600 text-white p-4 rounded-2xl font-bold flex items-center justify-between group transition-all">
            <span className="text-sm">Invite friends and earn money</span>
            <div className="bg-white/20 p-2 rounded-full group-hover:bg-white/30 transition-colors">
              <Share2 size={18} />
            </div>
          </button>
        </div>

        {/* Task Grid */}
        <div className="pt-4">
          <h3 className="text-lg font-bold text-gray-900 mb-4 px-1">Banglio Task</h3>
          <div className="grid grid-cols-2 gap-4">
            {tasks.map((task, i) => (
              <motion.button
                key={i}
                whileTap={{ scale: 0.95 }}
                onClick={() => !task.comingSoon && setIsTaskModalOpen(true)}
                className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center space-y-3 relative overflow-hidden"
              >
                <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mb-1">
                  {React.cloneElement(task.icon as React.ReactElement, { size: 36 })}
                </div>
                {task.comingSoon ? (
                  <p className="text-orange-500 font-bold text-sm">শীঘ্রই আসছে</p>
                ) : (
                  <div className="space-y-1">
                    <p className="text-orange-500 font-bold text-sm">{task.price} 💰</p>
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      <TaskModal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)} />
    </div>
  );
}
