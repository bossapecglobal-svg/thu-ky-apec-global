'use client';

import { LogOut } from 'lucide-react';
import { useAuth } from './AuthContext';
import SaveIndicator from './SaveIndicator';

interface HeaderProps {
  isSaving?: boolean;
  lastSaved?: Date | null;
  saveError?: Error | null;
}

export default function Header({ isSaving = false, lastSaved = null, saveError = null }: HeaderProps) {
  const { logout } = useAuth();

  return (
    <header className="h-16 border-b border-border bg-white shadow-soft flex items-center justify-between px-6 slide-in-from-top">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-soft">
          <span className="text-2xl font-bold text-white">🔗</span>
        </div>
        <div>
          <h1 className="text-2xl font-bold gradient-text">Quản Lý Liên Kết</h1>
          <div className="flex items-center gap-3">
            <p className="text-sm text-muted-foreground">
              Quản lý tài khoản an toàn
            </p>
            <SaveIndicator isSaving={isSaving} lastSaved={lastSaved} error={saveError} />
          </div>
        </div>
      </div>

      <button
        onClick={logout}
        className="flex items-center gap-2 bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-lg smooth-hover font-semibold transition-all border border-red-200"
        title="Đăng xuất"
      >
        <LogOut size={20} />
        <span className="hidden sm:inline text-base">Đăng xuất</span>
      </button>
    </header>
  );
}
