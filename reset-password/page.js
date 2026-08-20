"use client";
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';

// Written by Mohammed Farhad
// Written by Mohammed Farhad

export default function ResetPasswordPage() {
  const [ready, setReady] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setReady(true);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setReady(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage('');

    if (newPassword.length < 8) {
      setMessage('وشەی نهێنی دەبێت لانی کەم 8 پیت بێت');
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage('دووبارەکردنەوەی وشەی نهێنی وەک یەک نین');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      setMessage(`خەتایەک ڕوویدا: ${error.message}`);
    } else {
      setDone(true);
    }
    setLoading(false);
  };

  return (
    <div dir="rtl" className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 max-w-md w-full shadow-2xl">
        <div className="text-center mb-6">
          <span className="text-4xl">🔑</span>
          <h2 className="text-2xl font-black text-white mt-2">گۆڕینی وشەی نهێنی</h2>
        </div>

        {message && (
          <div className="bg-purple-950/40 border border-purple-800 text-purple-300 p-3 rounded-lg text-sm mb-4 text-center">
            {message}
          </div>
        )}

        {done ? (
          <div className="text-center space-y-4">
            <p className="text-sm text-gray-300">وشەی نهێنیت بە سەرکەوتوویی گۆڕدرا! ✅</p>
            <a
              href="/"
              className="block w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 rounded-lg text-sm transition-all"
            >
              چوونە ماڵپەڕ
            </a>
          </div>
        ) : !ready ? (
          <p className="text-sm text-gray-400 text-center">
            چاوەڕوان بە، لینکەکە پشکنین دەکرێت... ئەگەر هیچ نەگۆڕا، لەوانەیە لینکەکە بەسەرچووبێت — لینکێکی نوێ داوا بکە لە پەڕەی چوونەژوورەوە.
          </p>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4 text-right">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">وشەی نهێنی نوێ</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 pl-10 text-white text-left focus:border-purple-500 focus:outline-none"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white text-sm"
                  tabIndex={-1}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
              <p className="text-[11px] text-gray-500 mt-1 text-right">لانی کەم 8 پیت.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">دووبارەکردنەوەی وشەی نهێنی نوێ</label>
              <input
                type={showPassword ? 'text' : 'password'}
                dir="ltr"
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-white text-left focus:border-purple-500 focus:outline-none"
                placeholder="••••••••"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 rounded-lg text-sm transition-all"
            >
              {loading ? 'چاوەڕوانبە...' : 'گۆڕینی وشەی نهێنی'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}