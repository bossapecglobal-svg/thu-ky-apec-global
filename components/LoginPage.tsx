'use client';

import React from "react"
import { useState } from 'react';
import { Lock, Mail, Eye, EyeOff } from 'lucide-react';
import { useAuth } from './AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [username, setUsername] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Support both username "admin" and full email format
      let emailToUse = email;
      if (email === 'admin') {
        emailToUse = 'admin@example.com';
      } else if (!email.includes('@')) {
        emailToUse = `${email}@example.com`;
      }
      
      const success = await login(emailToUse, password);
      if (success) {
        setEmail('');
        setPassword('');
      } else {
        setError('Tên đăng nhập hoặc mật khẩu không chính xác. Nếu bạn chưa tạo tài khoản, vui lòng xem CREATE_ADMIN_USER.md');
      }
    } catch (err) {
      setError('Lỗi đăng nhập. Vui lòng thử lại.');
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md slide-in-from-bottom">
        <div className="bg-white rounded-2xl shadow-lg-soft p-8 border border-border">
          <div className="mb-8 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-secondary mb-4">
              <Lock className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-3xl font-bold gradient-text mb-2">Link Manager</h1>
            <p className="text-muted-foreground">Đăng nhập để quản lý liên kết của bạn</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                Email hoặc Tên Đăng Nhập
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                <input
                  id="email"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin hoặc your@email.com"
                  className="w-full pl-10 pr-4 py-3 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition smooth-hover text-foreground placeholder-muted-foreground"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-foreground">
                Mật Khẩu
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-12 py-3 border border-border rounded-lg bg-input focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition smooth-hover text-foreground placeholder-muted-foreground"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-muted-foreground hover:text-foreground transition"
                  disabled={isLoading}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600 slide-in-from-top">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !email || !password}
              className="w-full bg-gradient-to-r from-primary to-secondary text-white font-semibold py-3 rounded-lg hover:shadow-lg transition smooth-hover disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 mt-6 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Đang đăng nhập...</span>
                </>
              ) : (
                'Đăng Nhập'
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-center text-xs text-muted-foreground">
              <strong>CỔNG APECGLOBAL:</strong> Chào Mừng Các Bạn Thư Ký
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
