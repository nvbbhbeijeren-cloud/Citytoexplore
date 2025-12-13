
import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Planner from './pages/Planner';
import Deals from './pages/Deals';
import Challenges from './pages/Challenges';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Login from './pages/Login';
import { ThemeProvider } from './contexts/ThemeContext';
import { auth } from './services/firebase';
import { mockStore } from './services/mockStore';
import { firestoreService } from './services/firestoreService';
import { User } from './types';

const App: React.FC = () => {
  
  useEffect(() => {
    // Listen for Firebase Auth changes
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch full profile from Firestore
        const profile = await firestoreService.getUserProfile(firebaseUser.uid);
        if (profile) {
          mockStore.setCurrentUser(profile);
        } else {
           // Fallback/Create new basic profile object
           const newUser: User = {
             uid: firebaseUser.uid,
             name: firebaseUser.displayName || 'Gast',
             email: firebaseUser.email || '',
             premiumStatus: false,
             adults: 1,
             children: 0,
             role: 'user',
             photoURL: firebaseUser.photoURL || undefined
           };
           mockStore.setCurrentUser(newUser);
        }
      } else {
        mockStore.setCurrentUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <ThemeProvider>
      <HashRouter>
        <div className="min-h-screen bg-stone-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans transition-colors duration-300">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/planner" element={<Planner />} />
              <Route path="/deals" element={<Deals />} />
              <Route path="/challenges" element={<Challenges />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </HashRouter>
      <Analytics />
    </ThemeProvider>
  );
};

export default App;
