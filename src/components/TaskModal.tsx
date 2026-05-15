import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Play, Copy, CheckCircle2, MessageCircle } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../App';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TaskModal({ isOpen, onClose }: TaskModalProps) {
  const { profile } = useAuth();
  const [step, setStep] = useState(1);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [pairingCode, setPairingCode] = useState('');
  const [loading, setLoading] = useState(false);

  const generatePairingCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    // Format like: DRNW-HH3H
    return `${code.slice(0, 4)}-${code.slice(4)}`;
  };

  const handleStartTask = () => {
    if (whatsappNumber.length < 10) return;
    setPairingCode(generatePairingCode());
    setStep(2);
  };

  const handleLinkComplete = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      await addDoc(collection(db, 'whatsappLinks'), {
        userId: profile.uid,
        userEmail: profile.email,
        whatsappNumber,
        pairingCode,
        status: 'pending',
        createdAt: serverTimestamp(),
      });
      setStep(3);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-sm rounded-[2.5rem] overflow-hidden shadow-2xl relative"
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 transition-colors z-10"
        >
          <X size={20} className="text-gray-400" />
        </button>

        <div className="p-8 pb-10">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-blue-900">Enter your WhatsApp</h2>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    We'll send task notifications and links to this number
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Country/Region</label>
                    <div className="flex items-center gap-3 border-2 border-gray-900 rounded-2xl p-4 bg-gray-50">
                      <img src="https://flagcdn.com/bd.svg" alt="BD" className="w-6 h-4 rounded-sm object-cover" />
                      <span className="font-bold text-gray-900 flex-1">+880</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">WhatsApp number</label>
                    <div className="relative">
                      <input
                        type="tel"
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="Enter your whatsapp number"
                        className="w-full border-2 border-gray-100 focus:border-blue-500 rounded-2xl p-4 pr-12 font-medium outline-none transition-all"
                      />
                      {whatsappNumber && (
                        <button 
                          onClick={() => setWhatsappNumber('')}
                          className="absolute right-4 top-1/2 -translate-y-1/2 p-1 bg-gray-100 rounded-full text-gray-400"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-2xl flex items-center gap-3">
                  <div className="bg-blue-500 p-1.5 rounded-full">
                    <Play size={14} className="text-white fill-white ml-0.5" />
                  </div>
                  <a href="#" className="text-xs font-bold text-blue-600 underline">
                    First time using? Tap to watch tutorial
                  </a>
                </div>

                <button
                  onClick={handleStartTask}
                  disabled={whatsappNumber.length < 10}
                  className="w-full bg-blue-600 disabled:bg-gray-300 text-white py-5 rounded-2xl font-bold text-lg shadow-lg shadow-blue-200 transition-all active:scale-95"
                >
                  Start task
                </button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 text-center"
              >
                <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                  <MessageCircle size={40} className="text-white" />
                </div>
                
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-blue-900">Verification Code</h2>
                  <p className="text-sm text-gray-500">Enter this code in your WhatsApp to link account</p>
                </div>

                <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl p-8 relative group">
                  <p className="text-4xl font-black tracking-[0.2em] text-gray-900 font-mono">
                    {pairingCode}
                  </p>
                  <button 
                    onClick={() => navigator.clipboard.writeText(pairingCode)}
                    className="absolute top-4 right-4 p-2 bg-white rounded-xl shadow-sm text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    <Copy size={20} />
                  </button>
                </div>

                <div className="space-y-4 pt-4">
                  <button
                    onClick={handleLinkComplete}
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-5 rounded-2xl font-bold text-lg shadow-lg shadow-blue-200 transition-all active:scale-95"
                  >
                    {loading ? 'Processing...' : 'I have entered the code'}
                  </button>
                  <button 
                    onClick={() => setStep(1)}
                    className="text-sm font-bold text-gray-400 hover:text-blue-600"
                  >
                    Change Number
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-10 space-y-6"
              >
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 size={60} className="text-green-500" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-blue-900">Task Started!</h2>
                  <p className="text-gray-500">Your account linking is pending verification. Balance will update shortly.</p>
                </div>
                <button
                  onClick={onClose}
                  className="w-full bg-gray-900 text-white py-5 rounded-2xl font-bold text-lg transition-all active:scale-95"
                >
                  Back to Dashboard
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
