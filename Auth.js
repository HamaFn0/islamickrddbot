"use client";
import React, { useState } from 'react';
import { supabase } from './supabase';

// Written by Mohammed Farhad
// Written by Mohammed Farhad

export default function AuthComponent() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showForgotPasswordForm, setShowForgotPasswordForm] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [forgotPasswordSent, setForgotPasswordSent] = useState(false);

  const validateUsername = (name) => {
    const cleanPattern = /^[a-zA-Z0-9_ -]{4,20}$/;
    if (!cleanPattern.test(name)) {
      return "ناوی بەکارهێنەر دەبێت 4 بۆ 20 پیت بێت، تەنها پیتی ئینگلیزی (وردەکار یان گەورە)، ژمارە، بۆشایی، (_) و (-)";
    }
    if (name.trim() !== name || /\s{2,}/.test(name)) {
      return "ناوی بەکارهێنەر نابێت بە بۆشایی دەست پێبکات/کۆتایی بێت یان دوو بۆشایی پێکەوە بێت";
    }
    return null;
  };

  const validatePassword = (pass, name) => {
    if (!pass || pass.length < 8) {
      return "وشەی نهێنی دەبێت لانی کەم 8 پیت بێت";
    }
    if (name && pass.toLowerCase() === name.trim().toLowerCase()) {
      return "وشەی نهێنی نابێت وەک ناوی بەکارهێنەرت بێت";
    }
    return null;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(`خەتایەک ڕوویدا: ${error.message}`);
    setLoading(false);
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const usernameError = validateUsername(username);
    if (usernameError) {
      setMessage(usernameError);
      setLoading(false);
      return;
    }

    const passwordError = validatePassword(password, username);
    if (passwordError) {
      setMessage(passwordError);
      setLoading(false);
      return;
    }

    const { data: existingUser } = await supabase.rpc('find_user_by_username', { target_username: username.trim() });
    if (existingUser && existingUser.length > 0) {
      setMessage('ئەم ناوی بەکارهێنەرە پێشتر بەکارهاتووە. تکایە ناوێکی تر هەڵبژێرە.');
      setLoading(false);
      return;
    }
    
    // Written by Mohammed Farhad
    // Written by Mohammed Farhad

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: username.trim(),
          wallet_balance: 0
        }
      }
    });

    if (error) {
      if (error.message.includes('USERNAME_TAKEN') || error.message.includes('Database error saving new user')) {
        setMessage('ئەم ناوی بەکارهێنەرە هەر ئێستا لەلایەن کەسێکی تر گیراوە. تکایە ناوێکی تر هەڵبژێرە.');
      } else {
        setMessage(`خەتایەک ڕوویدا: ${error.message}`);
      }
    } else {
      setMessage('سەرکەوتوو بوو! سەیری ئیمێڵەکەت بکە بۆ چالاککردنی ئەکاونتەکەت.');
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
    });
    if (error) setMessage(`خەتایەک ڕوویدا لە کاتی چوونەژوورەوە بە گووگڵ: ${error.message}`);
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    // Written by Mohammed Farhad
    // Written by Mohammed Farhad

    const { error } = await supabase.auth.resetPasswordForEmail(forgotPasswordEmail.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) {
      setMessage(`خەتایەک ڕوویدا: ${error.message}`);
    } else {
      setForgotPasswordSent(true);
    }
    setLoading(false);
  };

  return (
    <div dir="rtl" className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 max-w-md w-full shadow-2xl">
        
        {/* Header */}
        <div className="text-center mb-6">
          <span className="text-4xl">🔐</span>
          <h2 className="text-2xl font-black text-white mt-2">بازاڕی فۆرتنایت</h2>
        </div>

        {message && (
          <div className="bg-purple-950/40 border border-purple-800 text-purple-300 p-3 rounded-lg text-sm mb-4 text-center">
            {message}
          </div>
        )}

        {/* Dynamic Form View */}
        {showForgotPasswordForm ? (
          /* LOOK 3: FORGOT PASSWORD — SEND RESET EMAIL */
          <div className="space-y-4 text-right">
            {forgotPasswordSent ? (
              <div className="text-center space-y-4">
                <p className="text-sm text-gray-300">
                  ئەگەر ئەم ئیمێڵە تۆمارکراوە لای ئێمە، لینکێکی گۆڕینی وشەی نهێنی نێردراوە بۆی. سەیری ئیمێڵەکەت بکە (بۆشایی سپام یش بپشکنە).
                </p>
                <button
                  type="button"
                  onClick={() => { setShowForgotPasswordForm(false); setForgotPasswordSent(false); }}
                  className="w-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white font-bold py-2.5 rounded-lg text-sm transition-all"
                >
                  گەڕانەوە بۆ چوونەژوورەوە
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <p className="text-xs text-gray-400 text-center mb-2">ئیمێڵەکەت بنووسە، لینکێکی گۆڕینی وشەی نهێنیت بۆ دەنێرین.</p>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">ناونیشانی ئیمێڵ</label>
                  <input
                    type="email"
                    dir="ltr"
                    value={forgotPasswordEmail}
                    onChange={(e) => setForgotPasswordEmail(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-white text-left focus:border-purple-500 focus:outline-none"
                    placeholder="name@example.com"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 rounded-lg text-sm transition-all"
                >
                  {loading ? 'ناردن...' : 'ناردنی لینکی گۆڕینی وشەی نهێنی'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForgotPasswordForm(false)}
                  className="w-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white font-bold py-2.5 rounded-lg text-sm transition-all"
                >
                  گەڕانەوە بۆ چوونەژوورەوە
                </button>
              </form>
            )}
          </div>
        ) : !showRegisterForm ? (
          /* LOOK 1: LOGIN FORM FOR EXISTING USERS */
          <form onSubmit={handleLogin} className="space-y-4 text-right">
            <p className="text-xs text-gray-400 text-center mb-2">ئەگەر پێشتر ئەکاونتت دروستکردووە، لێرەوە بچۆ ژوورەوە</p>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">ناونیشانی ئیمێڵ</label>
              <input 
                type="email" 
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-white text-left focus:border-purple-500 focus:outline-none" 
                placeholder="name@example.com"
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">وشەی نهێنی (پاسۆرد)</label>
              <div className="relative">
                <input 
                  type={showLoginPassword ? 'text' : 'password'} 
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 pl-10 text-white text-left focus:border-purple-500 focus:outline-none" 
                  placeholder="••••••••"
                  required 
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(v => !v)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white text-sm"
                  tabIndex={-1}
                >
                  {showLoginPassword ? '🙈' : '👁️'}
                </button>
              </div>
              <button
                type="button"
                onClick={() => { setShowForgotPasswordForm(true); setMessage(''); setForgotPasswordSent(false); setForgotPasswordEmail(email); }}
                className="text-xs text-purple-400 hover:text-purple-300 mt-1.5"
              >
                وشەی نهێنیت لەبیرکردووە؟
              </button>
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 rounded-lg text-sm transition-all mt-2"
            >
              {loading ? 'چاوەڕوانبە...' : 'بچۆ ژوورەوە'}
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-zinc-800"></div></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-zinc-900 px-2 text-gray-500">ئەگەر ئەکاونتت نییە</span></div>
            </div>

            {/* TWO MAIN REGISTRATION SELECTION BUTTONS */}
            <div className="space-y-3">
              <button 
                type="button"
                onClick={() => setShowRegisterForm(true)}
                className="w-full bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white font-bold py-2.5 rounded-lg text-sm transition-all"
              >
                ✉️ دروستکردنی ئەکاونتی نوێ بە ئیمێڵ
              </button>
              <button 
                type="button"
                onClick={handleGoogleLogin}
                className="w-full bg-white hover:bg-gray-100 text-zinc-900 font-bold py-2.5 rounded-lg text-sm transition-all flex items-center justify-center gap-2"
              >
                🌐 تۆمارکردن بە ئەژماری Google
              </button>
            </div>
          </form>
        ) : (
          /* LOOK 2: REGISTRATION FORM WITH USERNAME INPUT */
          <form onSubmit={handleSignUp} className="space-y-4 text-right">
            <h3 className="text-lg font-bold text-white text-center mb-1">تۆمارکردنی ئەکاونتی نوێ</h3>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">ناوی بەکارهێنەر (Username)</label>
              <input 
                type="text" 
                dir="ltr"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-white text-left focus:border-purple-500 focus:outline-none" 
                placeholder="نموونە: Name_FN2026"
                required 
              />
              <p className="text-[11px] text-gray-500 mt-1 text-right">4 بۆ 20 پیت. تەنها پیتی ئینگلیزی، ژمارە، بۆشایی، (_) و (-)</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">ناونیشانی ئیمێڵ</label>
              <input 
                type="email" 
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-white text-left focus:border-purple-500 focus:outline-none" 
                placeholder="name@example.com"
                required 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">وشەی نهێنی (پاسۆرد)</label>
              <div className="relative">
                <input 
                  type={showSignupPassword ? 'text' : 'password'} 
                  dir="ltr"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 pl-10 text-white text-left focus:border-purple-500 focus:outline-none" 
                  placeholder="••••••••"
                  required 
                />
                <button
                  type="button"
                  onClick={() => setShowSignupPassword(v => !v)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white text-sm"
                  tabIndex={-1}
                >
                  {showSignupPassword ? '🙈' : '👁️'}
                </button>
              </div>
              <p className="text-[11px] text-gray-500 mt-1 text-right">لانی کەم 8 پیت، نابێت وەک ناوی بەکارهێنەرت بێت.</p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button 
                type="submit"
                disabled={loading}
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 rounded-lg text-sm transition-all"
              >
                {loading ? 'چاوەڕوانبە...' : 'تەواوکردنی تۆمارکردن'}
              </button>
              <button 
                type="button"
                onClick={() => setShowRegisterForm(false)}
                className="bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white font-bold py-2.5 rounded-lg text-sm transition-all"
              >
                گەڕانەوە بۆ چوونەژوورەوە
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}