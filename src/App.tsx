import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import WithdrawalPage from './components/WithdrawalPage';
import { LogIn, Loader2 } from 'lucide-react';

interface UserProfile {
  uid: string;
  accountId: string;
  email: string;
  balance: number;
  bankCardAdded: boolean;
  whatsappNumber?: string;
  telegramUsername?: string;
  isAdmin: boolean;
}

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'dashboard' | 'admin' | 'withdrawal'>('dashboard');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Fetch or create profile
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          const newProfile: UserProfile = {
            uid: user.uid,
            accountId: Math.floor(1000000 + Math.random() * 9000000).toString(),
            email: user.email || '',
            balance: 0,
            bankCardAdded: false,
            isAdmin: user.email === 'msmymunislam@gmail.com', // Admin by email
            createdAt: new Date().toISOString(),
          } as any;
          await setDoc(userRef, newProfile);
          setProfile(newProfile);
        } else {
          // Listen for profile changes
          onSnapshot(userRef, (doc) => {
            setProfile(doc.data() as UserProfile);
          });
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logout = async () => {
    await signOut(auth);
    setView('dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-white p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-3xl shadow-xl max-w-md w-full text-center"
        >
          <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <span className="text-white text-3xl font-bold italic">B</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to Banglio</h1>
          <p className="text-gray-500 mb-8">Start your earning journey today with simple tasks.</p>
          <button
            onClick={signIn}
            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors"
          >
            <LogIn size={20} />
            Continue with Google
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, logout }}>
      <div className="min-h-screen bg-gray-50 max-w-md mx-auto relative overflow-hidden flex flex-col">
        <AnimatePresence mode="wait">
          {view === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1"
            >
              <Dashboard setView={setView} />
            </motion.div>
          )}
          {view === 'withdrawal' && (
            <motion.div
              key="withdrawal"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="flex-1"
            >
              <WithdrawalPage setView={setView} />
            </motion.div>
          )}
          {view === 'admin' && profile?.isAdmin && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="flex-1"
            >
              <AdminPanel setView={setView} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AuthContext.Provider>
  );
}
