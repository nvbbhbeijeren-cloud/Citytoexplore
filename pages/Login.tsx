
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, googleProvider } from '../services/firebase';
import { firestoreService } from '../services/firestoreService';
import { User } from '../types';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (method: 'email' | 'google' | 'apple' | 'guest') => {
    setLoading(true);
    setError('');
    
    try {
        let userCredential;
        
        if (method === 'google') {
            userCredential = await auth.signInWithPopup(googleProvider);
        } else if (method === 'guest') {
            userCredential = await auth.signInAnonymously();
        } else {
            // Email not implemented in this demo snippet fully, using guest for safety
            // In real app: auth.createUserWithEmailAndPassword or auth.signInWithEmailAndPassword
            alert("Email login is not fully setup in this demo. Please use Google or Guest.");
            setLoading(false);
            return;
        }

        // Setup user in Firestore if new
        if (userCredential.user) {
            const firebaseUser = userCredential.user;
            // Check if exists
            const existing = await firestoreService.getUserProfile(firebaseUser.uid);
            
            if (!existing) {
                const newUser: User = {
                    uid: firebaseUser.uid,
                    name: firebaseUser.displayName || 'Gast Gebruiker',
                    email: firebaseUser.email || '',
                    premiumStatus: false,
                    adults: 2,
                    children: 1,
                    role: 'user',
                    photoURL: firebaseUser.photoURL || undefined,
                    collectedFlagIds: []
                };
                await firestoreService.createUserProfile(newUser);
            }
            navigate('/');
        }
    } catch (err: any) {
        console.error("Login failed", err);
        setError(err.message || "Er ging iets mis bij het inloggen.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-stone-50 flex flex-col items-center justify-center p-6">
      {/* Background Blobs */}
      <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-gradient-to-br from-orange-300 to-rose-300 rounded-full blur-[100px] opacity-40 animate-pulse"></div>
      <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-gradient-to-tl from-purple-300 to-fuchsia-300 rounded-full blur-[100px] opacity-40 animate-pulse" style={{ animationDelay: '2s' }}></div>

      {/* Content Container */}
      <div className="relative z-10 w-full max-w-md">
        
        {/* Header Logo */}
        <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-600 shadow-xl shadow-orange-200 mb-4 transform -rotate-6">
                <span className="text-white font-black text-3xl">C</span>
            </div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">
              City <span className="text-orange-500">Explore</span>
            </h1>
            <p className="text-slate-500 mt-2 font-medium">
                {isRegister ? 'Start jouw nieuwe avontuur.' : 'Welkom terug, avonturier!'}
            </p>
        </div>

        {/* Glass Card */}
        <div className="bg-white/70 backdrop-blur-xl rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-white p-8">
            
            {error && (
                <div className="bg-red-50 text-red-500 p-3 rounded-xl text-sm font-bold text-center mb-4 border border-red-100">
                    {error}
                </div>
            )}

            {/* Social Logins */}
            <div className="grid grid-cols-2 gap-4 mb-8">
                <button 
                    onClick={() => handleLogin('google')}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-100 rounded-2xl py-3.5 shadow-sm transition-all hover:-translate-y-0.5 disabled:opacity-50"
                >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    <span className="font-bold text-slate-600 text-sm">Google</span>
                </button>
                <button 
                    onClick={() => handleLogin('apple')}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-black text-white rounded-2xl py-3.5 shadow-lg shadow-slate-200 transition-all hover:-translate-y-0.5 disabled:opacity-50"
                >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.05 20.28c-.98.95-2.05.88-3.08.35-1.09-.56-2.09-.48-3.08.35-1.06.86-2.9.27-4-1.87-1.96-3.92-.3-7.52 2.76-7.85 1.54-.15 2.58.62 3.23.65.65.02 1.83-1.09 3.42-.71 2.37.52 3.53 2.96 3.73 3.23-.04.03-2.19 1.4-2.15 4.3.04 2.92 2.31 4.15 2.36 4.18-.03.09-.35 1.4-1.19 2.72zM12.03 7.25c-.15-2.22 1.45-4.14 3.42-4.25.26 2.36-2.23 4.41-3.42 4.25z"/></svg>
                    <span className="font-bold text-sm">Apple</span>
                </button>
            </div>

            {/* Divider */}
            <div className="relative flex py-2 items-center mb-6">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink-0 mx-4 text-xs font-bold text-slate-400 uppercase tracking-wide">Of via e-mail</span>
                <div className="flex-grow border-t border-slate-200"></div>
            </div>

            {/* Email Form */}
            <div className="space-y-4">
                <div>
                    <input 
                        type="email" 
                        placeholder="E-mailadres"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 block p-4 outline-none font-medium transition"
                    />
                </div>
                <div>
                    <input 
                        type="password" 
                        placeholder="Wachtwoord" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 block p-4 outline-none font-medium transition"
                    />
                </div>

                {!isRegister && (
                    <div className="flex justify-end">
                        <button className="text-xs font-bold text-slate-400 hover:text-orange-500 transition">Wachtwoord vergeten?</button>
                    </div>
                )}

                <button 
                    onClick={() => handleLogin('email')}
                    disabled={loading || !email || !password}
                    className={`w-full py-4 rounded-xl font-bold text-white shadow-lg shadow-orange-200 transition-all flex justify-center items-center gap-2 ${
                        loading || !email || !password
                        ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                        : 'bg-gradient-to-r from-orange-500 to-rose-600 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]'
                    }`}
                >
                    {loading && (
                        <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    )}
                    {isRegister ? 'Account Aanmaken' : 'Inloggen'}
                </button>
            </div>

            {/* Toggle Login/Register */}
            <div className="mt-6 text-center">
                <p className="text-sm text-slate-500 font-medium">
                    {isRegister ? 'Heb je al een account?' : 'Nog geen account?'}
                    <button 
                        onClick={() => setIsRegister(!isRegister)}
                        className="ml-2 text-orange-600 font-bold hover:underline"
                    >
                        {isRegister ? 'Inloggen' : 'Registreer nu'}
                    </button>
                </p>
            </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-8 text-center space-y-4">
            <button 
                onClick={() => handleLogin('guest')}
                className="text-slate-400 text-sm font-bold hover:text-slate-600 transition flex items-center justify-center gap-1 mx-auto"
            >
                Sla over en ga verder als gast 
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
            </button>
        </div>

      </div>
    </div>
  );
};

export default Login;
