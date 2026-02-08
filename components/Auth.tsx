import React, { useState } from 'react';
import { loginUser, registerUser } from '../services/storage';
import { User } from '../types';

interface AuthProps {
  onAuthSuccess: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      let user: User;
      if (isLogin) {
        user = loginUser(email, password);
      } else {
        if (!name.trim()) throw new Error("Name is required");
        user = registerUser(name, email, password);
      }
      onAuthSuccess(user);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-[#131314] p-4 font-sans">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-10">
           <h1 className="text-4xl font-semibold nova-gradient-text mb-2 tracking-tight">Nova Intelligence</h1>
           <p className="text-[#8e918f]">Next-generation AI Workspace</p>
        </div>

        <div className="bg-[#1e1f20] p-8 rounded-3xl border border-[#444746]/50 shadow-2xl">
          <h2 className="text-2xl text-[#e3e3e3] font-medium mb-6 text-center">
            {isLogin ? 'Welcome back' : 'Create your account'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-xs font-medium text-[#c4c7c5] mb-1 ml-1">Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#131314] text-[#e3e3e3] px-4 py-3 rounded-xl border border-[#444746]/50 focus:border-[#4285f4] focus:outline-none transition-colors"
                  placeholder="Enter your name"
                />
              </div>
            )}
            <div>
               <label className="block text-xs font-medium text-[#c4c7c5] mb-1 ml-1">Email</label>
               <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#131314] text-[#e3e3e3] px-4 py-3 rounded-xl border border-[#444746]/50 focus:border-[#4285f4] focus:outline-none transition-colors"
                placeholder="name@example.com"
                required
              />
            </div>
            <div>
               <label className="block text-xs font-medium text-[#c4c7c5] mb-1 ml-1">Password</label>
               <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#131314] text-[#e3e3e3] px-4 py-3 rounded-xl border border-[#444746]/50 focus:border-[#4285f4] focus:outline-none transition-colors"
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <div className="text-red-400 text-sm text-center bg-red-900/10 py-2 rounded-lg border border-red-900/20">
                {error}
              </div>
            )}

            <button 
              type="submit"
              className="w-full bg-[#e3e3e3] hover:bg-white text-black font-medium py-3 rounded-xl transition-all duration-200 mt-2"
            >
              {isLogin ? 'Sign In' : 'Sign Up'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button 
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
              className="text-sm text-[#8e918f] hover:text-[#e3e3e3] transition-colors"
            >
              {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
