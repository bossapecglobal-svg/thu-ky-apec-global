'use client';

import { Plus, Trash2, Edit2 } from 'lucide-react';

interface Category {
  id: string;
  name: string;
}

interface SidebarProps {
  categories: Category[];
  activeCategory: string;
  onSelectCategory: (id: string) => void;
  onAddCategory: () => void;
  onEditCategory: (category: Category) => void;
  onDeleteCategory: (id: string) => void;
  isSaving?: boolean;
}

export default function Sidebar({
  categories,
  activeCategory,
  onSelectCategory,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
  isSaving = false,
}: SidebarProps) {
  return (
    <aside className="w-64 bg-white border-r border-border overflow-y-auto flex flex-col shadow-soft h-full">
      <div className="p-6 border-b border-border">
        <h2 className="text-base font-bold text-foreground mb-4 uppercase tracking-wide">Danh Mục</h2>
        <button
          onClick={onAddCategory}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-secondary text-white px-4 py-2.5 rounded-lg hover:shadow-lg transition-all font-semibold text-base smooth-hover"
        >
          <Plus size={18} />
          Thêm Danh Mục
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {categories.map((category) => (
          <div
            key={category.id}
            className={`group rounded-lg transition-all smooth-hover ${
              activeCategory === category.id
                ? 'bg-gradient-to-r from-primary/10 to-secondary/10 border-l-4 border-primary'
                : 'hover:bg-muted border-l-4 border-transparent'
            }`}
          >
            <button
              onClick={() => onSelectCategory(category.id)}
              className="w-full text-left px-4 py-3 text-foreground font-semibold transition-all flex items-center justify-between group-hover:pr-2"
            >
              <span className="truncate text-base">{category.name}</span>
            </button>

            {activeCategory === category.id && (
              <div className="px-2 pb-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onEditCategory(category)}
                  disabled={isSaving}
                  className="flex-1 flex items-center justify-center gap-1 bg-blue-100 text-blue-600 px-2 py-1.5 rounded text-xs hover:bg-blue-200 transition-all font-medium disabled:opacity-50"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  onClick={() => onDeleteCategory(category.id)}
                  disabled={isSaving}
                  className="flex-1 flex items-center justify-center gap-1 bg-red-100 text-red-600 px-2 py-1.5 rounded text-xs hover:bg-red-200 transition-all font-medium disabled:opacity-50"
                >
                  {isSaving ? (
                    <div className="w-3.5 h-3.5 border-2 border-red-600/30 border-t-red-600 rounded-full animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                </button>
              </div>
            )}
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-sidebar-border text-xs text-sidebar-foreground/60">
        <p>Tổng danh mục: {categories.length}</p>
      </div>
    </aside>
  );
}
