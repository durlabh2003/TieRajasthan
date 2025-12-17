import React, { useState, useEffect } from 'react';
import { User, Lock, Mail, ArrowRight, X } from 'lucide-react';
import { MOCK_USERS } from '../constants';
import { User as UserType, Role } from '../types';

interface LoginViewProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: UserType | 'GUEST') => void;
  initialMode: 'login' | 'signup';
}

const LoginView: React.FC<LoginViewProps> = ({ isOpen, onClose, onLogin, initialMode }) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
      setMode(initialMode);
      setError('');
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = MOCK_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (user) {
      setError('');
      onLogin(user);
    } else {
      setError('Invalid email address. Please check and try again.');
    }
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      // Mock Signup: Just log them in as a generic Citizen or handle as needed
      // For this MVP, we will simulate creating a new Citizen user
      const newUser: UserType = {
          id: `cit-${Math.random().toString(36).substr(2, 9)}`,
          name: name || 'New Citizen',
          email: email,
          role: Role.CITIZEN,
          avatar: `https://ui-avatars.com/api/?name=${name || 'Citizen'}&background=random`
      };
      onLogin(newUser);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>

      <div className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden transform transition-all animate-in zoom-in-95 duration-200">
        
        <button 
            onClick={onClose} 
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 z-10 p-1 bg-white/50 rounded-full"
        >
            <X className="w-5 h-5" />
        </button>

        <div className="flex border-b border-gray-100">
            <button 
                onClick={() => setMode('login')}
                className={`flex-1 py-4 text-sm font-bold text-center transition-colors ${mode === 'login' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50' : 'text-gray-500 hover:text-gray-700'}`}
            >
                Log In
            </button>
            <button 
                onClick={() => setMode('signup')}
                className={`flex-1 py-4 text-sm font-bold text-center transition-colors ${mode === 'signup' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50' : 'text-gray-500 hover:text-gray-700'}`}
            >
                Sign Up
            </button>
        </div>

        <div className="p-8">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {mode === 'login' ? 'Welcome Back' : 'Join CivicConnect'}
                </h2>
                <p className="text-gray-500 text-sm">
                    {mode === 'login' 
                        ? 'Enter your official credentials to access the dashboard.' 
                        : 'Create an account to track your reports and get updates.'}
                </p>
            </div>

            {mode === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="name@example.com"
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg flex items-center">
                            <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-2"></div>
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="w-full py-3 px-4 rounded-xl shadow-lg shadow-indigo-200 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none transition-all"
                    >
                        Sign In
                    </button>

                    {/* Quick Links for Demo */}
                    <div className="mt-6 pt-6 border-t border-gray-100">
                        <p className="text-[10px] text-center text-gray-400 mb-2 uppercase tracking-wide">Demo Accounts</p>
                        <div className="flex flex-wrap gap-2 justify-center">
                            <button type="button" onClick={() => setEmail('user_6.bo@gmail.com')} className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-600">Branch Op</button>
                            <button type="button" onClick={() => setEmail('user_1.fe@gmail.com')} className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-600">Field Exec</button>
                            <button type="button" onClick={() => setEmail('user_11.admin@gmail.com')} className="text-xs px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-gray-600">Admin</button>
                        </div>
                    </div>
                </form>
            ) : (
                <form onSubmit={handleSignupSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="John Doe"
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="name@example.com"
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3 px-4 rounded-xl shadow-lg shadow-gray-200 text-sm font-bold text-white bg-gray-900 hover:bg-gray-800 focus:outline-none transition-all"
                    >
                        Create Account
                    </button>
                </form>
            )}
        </div>
      </div>
    </div>
  );
};

export default LoginView;