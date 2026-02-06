'use client';

import { Plus, Trash2, Edit2, Eye, EyeOff, Copy, ExternalLink } from 'lucide-react';

interface Link {
  id: string;
  categoryId: string;
  name: string;
  url: string;
  username: string;
  password: string;
  color: string;
}

interface LinksColumnProps {
  links: Link[];
  activeLink: string;
  onSelectLink: (id: string) => void;
  onAddLink: () => void;
  onEditLink: (link: Link) => void;
  onDeleteLink: (id: string) => void;
  onCopyPassword: (password: string, id: string) => void;
  showPassword: boolean;
  onTogglePassword: () => void;
  copiedId: string | null;
  expandedLink: string | null;
  onToggleExpanded: (id: string | null) => void;
  isSaving?: boolean;
}

export default function LinksColumn({
  links,
  activeLink,
  onSelectLink,
  onAddLink,
  onEditLink,
  onDeleteLink,
  onCopyPassword,
  showPassword,
  onTogglePassword,
  copiedId,
  expandedLink,
  onToggleExpanded,
  isSaving = false,
}: LinksColumnProps) {
  return (
    <div className="w-full flex flex-col bg-white h-full">
      {/* Header */}
      <div className="bg-white border-b border-border p-6 flex items-center justify-between sticky top-0">
        <h2 className="text-2xl font-bold text-foreground">Liên Kết & Tài Khoản</h2>
        <button
          onClick={onAddLink}
          className="flex items-center gap-2 bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all text-sm font-semibold smooth-hover"
        >
          <Plus size={18} />
          <span className="hidden sm:inline">Thêm</span>
        </button>
      </div>

      {/* Links List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {links.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <div className="text-4xl mb-3">📋</div>
            <p className="text-muted-foreground text-sm">Chưa có liên kết nào</p>
            <p className="text-muted-foreground text-xs mt-1">Nhấp vào &quot;Thêm&quot; để tạo liên kết mới</p>
          </div>
        ) : (
          links.map((link) => {
            const colorMap: Record<string, string> = {
              red: '#ef4444',
              blue: '#3b82f6',
              purple: '#a855f7',
              green: '#22c55e',
              orange: '#f97316',
              pink: '#ec4899',
              teal: '#14b8a6',
              amber: '#f59e0b',
              cyan: '#06b6d4',
              rose: '#f43f5e',
            };
            const isExpanded = expandedLink === link.id;

            return (
              <div
                key={link.id}
                className={`rounded-xl border-2 transition-all smooth-hover overflow-hidden ${
                  isExpanded
                    ? 'bg-gradient-to-br from-white to-gray-50 border-foreground/20 shadow-lg'
                    : 'bg-white border-border hover:border-foreground/30 hover:shadow-soft cursor-pointer'
                }`}
                style={{
                  borderTopWidth: isExpanded ? '4px' : '2px',
                  borderTopColor: colorMap[link.color] || '#3b82f6',
                }}
              >
                  <div
                    className="p-4 flex items-start justify-between"
                    onClick={() => {
                      onSelectLink(link.id); // Kích hoạt để hiển thị mô tả bên phải
                      if (isExpanded) {
                        onToggleExpanded(null);
                      } else {
                        onToggleExpanded(link.id);
                      }
                    }}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: colorMap[link.color] || '#3b82f6' }}
                        />
                        <h3 className="font-bold text-foreground text-lg">{link.name}</h3>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditLink(link);
                        }}
                        className="p-1.5 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition font-medium"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteLink(link.id);
                        }}
                        className="p-1.5 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition font-medium"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  {/* Expandable Dropdown for Credentials */}
                  {isExpanded && (
                    <div className="px-4 pb-4 border-t border-border/30 pt-4 space-y-4 slide-up-fade-in">
                      <div>
                        <label className="text-sm font-semibold text-foreground block mb-2 flex items-center gap-2">
                          <span>👤 Tên Đăng Nhập</span>
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={link.username}
                            readOnly
                            className="flex-1 bg-gray-100 border-2 border-border rounded-lg px-3 py-2.5 text-sm text-foreground font-medium"
                          />
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onCopyPassword(link.username, `user-${link.id}`);
                            }}
                            className={`px-3 py-2.5 rounded-lg transition smooth-hover font-medium text-sm ${
                              copiedId === `user-${link.id}`
                                ? 'bg-green-100 text-green-600'
                                : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                            }`}
                            title="Sao chép"
                          >
                            <Copy size={18} />
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-foreground block mb-2 flex items-center gap-2">
                          <span>🔐 Mật Khẩu</span>
                        </label>
                        <div className="flex gap-2">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={link.password}
                            readOnly
                            className="flex-1 bg-gray-100 border-2 border-border rounded-lg px-3 py-2.5 text-sm text-foreground font-medium font-mono"
                          />
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onTogglePassword();
                            }}
                            className="px-3 py-2.5 bg-purple-100 text-purple-600 hover:bg-purple-200 rounded-lg transition smooth-hover font-medium"
                            title={showPassword ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
                          >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onCopyPassword(link.password, `pass-${link.id}`);
                            }}
                            className={`px-3 py-2.5 rounded-lg transition smooth-hover font-medium text-sm ${
                              copiedId === `pass-${link.id}`
                                ? 'bg-green-100 text-green-600'
                                : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                            }`}
                            title="Sao chép mật khẩu"
                          >
                            <Copy size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
        )}
      </div>
    </div>
  );
}
