'use client';

import { useRef } from "react"

import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Eye, EyeOff, Copy, ExternalLink, LogOut } from 'lucide-react';
import Sidebar from '@/components/Sidebar';
import LinksColumn from '@/components/LinksColumn';
import DescriptionColumn from '@/components/DescriptionColumn';
import Modal from '@/components/Modal';
import Header from '@/components/Header';
import LoginPage from '@/components/LoginPage';
import SupabaseDebug from '@/components/SupabaseDebug';
import { useAuth } from '@/components/AuthContext';
import { toast } from 'sonner';
import { saveUserLinksData, subscribeToUserLinksData, deleteCategory, deleteLink } from '@/lib/supabaseService';

interface Category {
  id: string;
  name: string;
  created_at?: string;
}

interface Link {
  id: string;
  categoryId: string;
  name: string;
  url: string;
  username: string;
  password: string;
  color: string;
  created_at?: string;
}

interface Description {
  id: string;
  linkId: string;
  purpose: string;
  notes: string;
  created_at?: string;
}

interface Feature {
  id: string;
  description_id: string;
  user_id?: string;
  content: string;
  created_at?: string;
}

const defaultCategories: Category[] = [
  { id: '1', name: 'Công Việc' },
  { id: '2', name: 'Học Tập' },
  { id: '3', name: 'Cá Nhân' },
];

const defaultLinks: Link[] = [
  {
    id: '1',
    categoryId: '1',
    name: 'Gmail',
    url: 'https://mail.google.com',
    username: 'user@gmail.com',
    password: 'password123',
    color: 'red',
  },
  {
    id: '2',
    categoryId: '1',
    name: 'Google Drive',
    url: 'https://drive.google.com',
    username: 'user@gmail.com',
    password: 'password123',
    color: 'blue',
  },
  {
    id: '3',
    categoryId: '2',
    name: 'Google Classroom',
    url: 'https://classroom.google.com',
    username: 'student@school.edu',
    password: 'classpass456',
    color: 'purple',
  },
];

const defaultDescriptions: Description[] = [
  {
    id: '1',
    linkId: '1',
    purpose: 'Quản lý email công việc',
    features: ['Gửi/nhận email', 'Quản lý danh bạ', 'Lịch biểu'],
    notes: 'Kiểm tra hàng ngày vào sáng sớm',
  },
  {
    id: '2',
    linkId: '2',
    purpose: 'Lưu trữ tài liệu điện tử',
    features: ['Upload/download file', 'Chia sẻ tài liệu', 'Collaborative editing'],
    notes: 'Giữ backup của tất cả tài liệu quan trọng',
  },
  {
    id: '3',
    linkId: '3',
    purpose: 'Nền tảng học tập trực tuyến',
    features: ['Xem bài giảng', 'Nộp bài tập', 'Theo dõi điểm số'],
    notes: 'Kiểm tra deadline hàng tuần',
  },
];

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>(defaultCategories);
  const [links, setLinks] = useState<Link[]>(defaultLinks);
  const [descriptions, setDescriptions] = useState<Description[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('1');
  const [activeLink, setActiveLink] = useState<string>('1');
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showDescriptionModal, setShowDescriptionModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingLink, setEditingLink] = useState<Link | null>(null);
  const [editingDescription, setEditingDescription] = useState<Description | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [linkForm, setLinkForm] = useState({ name: '', url: '', username: '', password: '' });
  const [descriptionForm, setDescriptionForm] = useState({
    purpose: '',
    features: '',
    notes: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showModalPassword, setShowModalPassword] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedLink, setExpandedLink] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState('blue');
  const [saveError, setSaveError] = useState<Error | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const userId = user?.id || '';

  // Đã gỡ bỏ useAutoSave hoàn toàn theo yêu cầu

  // Ensure data is saved before unmount
  useEffect(() => {
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, []);

  // Real-time Supabase listener - syncs data on initial load and updates
  useEffect(() => {
    if (!isAuthenticated || !userId) {
      setIsLoading(false);
      return;
    }

    const setupListener = async () => {
      try {
        // Set up real-time listener
        const unsubscribe = subscribeToUserLinksData(
          userId,
          (data) => {
            if (data.categories.length > 0 || data.links.length > 0 || data.descriptions.length > 0) {
              setCategories(data.categories);
              setLinks(data.links);
              setDescriptions(data.descriptions);
              setFeatures(data.features);
            } else {
              setCategories(defaultCategories);
              setLinks(defaultLinks);
              setDescriptions([]);
              setFeatures([]);
            }
            
            setIsLoading(false);
          },
          (error) => {
            console.error('[v0] Failed to load data:', error);
            setSaveError(error);
            setIsLoading(false);
          }
        );

        unsubscribeRef.current = unsubscribe;
      } catch (error) {
        console.error('[v0] Failed to setup listener:', error);
        setIsLoading(false);
      }
    };

    setupListener();

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [isAuthenticated, userId]);

  // Reset modal password visibility when modal state changes
  useEffect(() => {
    if (!showLinkModal) {
      setShowModalPassword(false);
    }
  }, [showLinkModal]);

  // Reset active link when category changes
  useEffect(() => {
    setActiveLink('');
  }, [activeCategory]);

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const activeLinks = links.filter((link) => link.categoryId === activeCategory);
  const activeDescription = descriptions.find((d) => d.linkId === activeLink);
  const selectedLink = links.find((l) => l.id === activeLink);

  // Category handlers
  const handleAddCategory = () => {
    setEditingCategory(null);
    setCategoryName('');
    setShowCategoryModal(true);
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setShowCategoryModal(true);
  };

  const handleSaveCategory = async () => {
    if (categoryName.trim()) {
      setIsSaving(true);
      try {
        const isNew = !editingCategory;
        const newCategories = editingCategory
          ? categories.map((c) => (c.id === editingCategory.id ? { ...c, name: categoryName } : c))
          : [...categories, { id: Date.now().toString(), name: categoryName, created_at: new Date().toISOString() }];
        
        setCategories(newCategories);
        await saveUserLinksData(userId, newCategories, links, descriptions);
        setLastSaved(new Date());
        setShowCategoryModal(false);
        setCategoryName('');
        toast.success(isNew ? 'Đã thêm danh mục mới' : 'Đã cập nhật danh mục');
      } catch (error: any) {
        setSaveError(error);
        toast.error('Lỗi khi lưu danh mục: ' + (error.message || 'Không xác định'));
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setIsSaving(true);
    try {
      setCategories(categories.filter((c) => c.id !== id));
      setLinks(links.filter((l) => l.categoryId !== id));
      await deleteCategory(userId, id);
      setLastSaved(new Date());
      toast.success('Đã xóa danh mục');
      if (activeCategory === id) {
        setActiveCategory(categories[0]?.id || '');
      }
    } catch (error: any) {
      setSaveError(error);
      toast.error('Lỗi khi xóa danh mục: ' + (error.message || 'Không xác định'));
    } finally {
      setIsSaving(false);
    }
  };

  // Link handlers
  const handleAddLink = () => {
    setEditingLink(null);
    setLinkForm({ name: '', url: '', username: '', password: '' });
    setSelectedColor('blue');
    setShowLinkModal(true);
  };

  const handleEditLink = (link: Link) => {
    setEditingLink(link);
    setLinkForm({ name: link.name, url: link.url, username: link.username, password: link.password });
    setSelectedColor(link.color);
    setShowLinkModal(true);
  };

  const handleSaveLink = async () => {
    if (linkForm.name.trim() && linkForm.url.trim()) {
      setIsSaving(true);
      try {
        const isNew = !editingLink;
        let newLinks;
        if (editingLink) {
          newLinks = links.map((l) => (l.id === editingLink.id ? { ...l, ...linkForm, color: selectedColor } : l));
        } else {
          const newLink: Link = {
            id: Date.now().toString(),
            categoryId: activeCategory,
            ...linkForm,
            color: selectedColor,
            created_at: new Date().toISOString(),
          };
          newLinks = [...links, newLink];
        }
        
        setLinks(newLinks);
        await saveUserLinksData(userId, categories, newLinks, descriptions);
        setLastSaved(new Date());
        setShowLinkModal(false);
        toast.success(isNew ? 'Đã thêm liên kết mới' : 'Đã cập nhật liên kết');
      } catch (error: any) {
        setSaveError(error);
        toast.error('Lỗi khi lưu liên kết: ' + (error.message || 'Không xác định'));
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleDeleteLink = async (id: string) => {
    setIsSaving(true);
    try {
      setLinks(links.filter((l) => l.id !== id));
      setDescriptions(descriptions.filter((d) => d.linkId !== id));
      await deleteLink(userId, id);
      setLastSaved(new Date());
      toast.success('Đã xóa liên kết');
      if (activeLink === id) {
        setActiveLink('');
      }
    } catch (error: any) {
      setSaveError(error);
      toast.error('Lỗi khi xóa liên kết: ' + (error.message || 'Không xác định'));
    } finally {
      setIsSaving(false);
    }
  };

  // Description handlers
  const handleEditDescription = () => {
    if (activeDescription) {
      const descriptionFeatures = features
        .filter((f) => f.description_id === activeDescription.id)
        .map((f) => f.content)
        .join('\n');

      setEditingDescription(activeDescription);
      setDescriptionForm({
        purpose: activeDescription.purpose,
        features: descriptionFeatures,
        notes: activeDescription.notes,
      });
    } else if (selectedLink) {
      setEditingDescription(null);
      setDescriptionForm({ purpose: '', features: '', notes: '' });
    }
    setShowDescriptionModal(true);
  };

  const handleSaveDescription = async () => {
    if (descriptionForm.purpose.trim()) {
      setIsSaving(true);
      try {
        const isNew = !editingDescription;
        const descriptionId = editingDescription ? editingDescription.id : Date.now().toString();
        
        // 1. Tạo object description
        const newDesc: Description = {
          id: descriptionId,
          linkId: selectedLink?.id || '',
          purpose: descriptionForm.purpose,
          notes: descriptionForm.notes,
          created_at: editingDescription?.created_at || new Date().toISOString(),
        };

        // 2. Tạo danh sách feature mới
        const featureLines = descriptionForm.features
          .split('\n')
          .map((f) => f.trim())
          .filter((f) => f);
        
        const newFeaturesForDesc: Feature[] = featureLines.map((content, index) => ({
          id: `${descriptionId}-feat-${index}-${Date.now()}`,
          description_id: descriptionId,
          content: content,
          user_id: userId,
          created_at: new Date().toISOString(),
        }));

        // 3. Cập nhật state local
        const updatedDescriptions = editingDescription
          ? descriptions.map((d) => (d.id === editingDescription.id ? newDesc : d))
          : [...descriptions, newDesc];
        
        // Loại bỏ các feature cũ của description này và thêm feature mới
        const otherFeatures = features.filter(f => f.description_id !== descriptionId);
        const updatedFeatures = [...otherFeatures, ...newFeaturesForDesc];

        setDescriptions(updatedDescriptions);
        setFeatures(updatedFeatures);

        // 4. Lưu vào DB
        await saveUserLinksData(userId, categories, links, updatedDescriptions, updatedFeatures);
        
        setLastSaved(new Date());
        setShowDescriptionModal(false);
        toast.success(isNew ? 'Đã thêm mô tả mới' : 'Đã cập nhật mô tả');
      } catch (error: any) {
        setSaveError(error);
        toast.error('Lỗi khi lưu mô tả: ' + (error.message || 'Không xác định'));
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleCopyPassword = (password: string, id: string) => {
    navigator.clipboard.writeText(password);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full bg-gradient-to-br from-white via-blue-50 to-purple-50 text-foreground flex flex-col overflow-hidden">
      <Header isSaving={isSaving} lastSaved={lastSaved} saveError={saveError} />
      <SupabaseDebug />

      <div className="flex flex-1 w-full overflow-hidden">
        <Sidebar
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          onAddCategory={handleAddCategory}
          onEditCategory={handleEditCategory}
          onDeleteCategory={handleDeleteCategory}
        />

        <main className="flex-1 flex overflow-hidden w-full">
          {/* Cột Links */}
          <div className="flex-1 flex flex-col border-r border-border min-w-0">
            <LinksColumn
              links={activeLinks}
              activeLink={activeLink}
              onSelectLink={setActiveLink}
              onAddLink={handleAddLink}
              onEditLink={handleEditLink}
              onDeleteLink={handleDeleteLink}
              onCopyPassword={handleCopyPassword}
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword(!showPassword)}
              copiedId={copiedId}
              expandedLink={expandedLink}
              onToggleExpanded={setExpandedLink}
            />
          </div>

          {/* Cột Description */}
          <div className="flex-1 flex flex-col min-w-0">
            <DescriptionColumn
              link={selectedLink}
              description={activeDescription}
              features={features.filter(f => f.description_id === activeDescription?.id)}
              onEditDescription={handleEditDescription}
            />
          </div>
        </main>
      </div>

      {/* Category Modal */}
      <Modal isOpen={showCategoryModal} onClose={() => setShowCategoryModal(false)} title="Danh Mục">
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Tên danh mục"
            value={categoryName}
            onChange={(e) => setCategoryName(e.target.value)}
            className="w-full bg-input border-2 border-border rounded-lg px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition smooth-hover"
            onKeyDown={(e) => e.key === 'Enter' && handleSaveCategory()}
          />
          <div className="flex gap-3">
            <button
              onClick={handleSaveCategory}
              disabled={isSaving}
              className="flex-1 bg-gradient-to-r from-primary to-secondary text-white rounded-lg px-4 py-2.5 font-semibold hover:shadow-lg transition-all smooth-hover flex items-center justify-center gap-2"
            >
              {isSaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                'Lưu'
              )}
            </button>
            <button
              onClick={() => setShowCategoryModal(false)}
              disabled={isSaving}
              className="flex-1 bg-gray-100 text-gray-700 rounded-lg px-4 py-2.5 font-semibold hover:bg-gray-200 transition smooth-hover disabled:opacity-50"
            >
              Hủy
            </button>
          </div>
        </div>
      </Modal>

      {/* Link Modal */}
      <Modal isOpen={showLinkModal} onClose={() => setShowLinkModal(false)} title="Liên Kết">
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Tên trang web"
            value={linkForm.name}
            onChange={(e) => setLinkForm({ ...linkForm, name: e.target.value })}
            className="w-full bg-input border-2 border-border rounded-lg px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition smooth-hover"
          />
          <input
            type="url"
            placeholder="URL"
            value={linkForm.url}
            onChange={(e) => setLinkForm({ ...linkForm, url: e.target.value })}
            className="w-full bg-input border-2 border-border rounded-lg px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition smooth-hover"
          />
          <input
            type="text"
            placeholder="Tên đăng nhập"
            value={linkForm.username}
            onChange={(e) => setLinkForm({ ...linkForm, username: e.target.value })}
            className="w-full bg-input border-2 border-border rounded-lg px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition smooth-hover"
          />
          <div className="relative">
            <input
              type={showModalPassword ? "text" : "password"}
              placeholder="Mật khẩu"
              value={linkForm.password}
              onChange={(e) => setLinkForm({ ...linkForm, password: e.target.value })}
              className="w-full bg-input border-2 border-border rounded-lg px-4 py-3 pr-12 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition smooth-hover"
            />
            <button
              type="button"
              onClick={() => setShowModalPassword(!showModalPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-primary transition-colors"
            >
              {showModalPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          <div>
            <label className="block text-sm font-semibold text-foreground mb-3">Chọn Màu</label>
            <div className="grid grid-cols-5 gap-3">
              {['red', 'blue', 'purple', 'green', 'orange', 'pink', 'teal', 'amber', 'cyan', 'rose'].map(
                (color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`h-10 rounded-lg transition-all smooth-hover border-2 ${
                      selectedColor === color ? 'border-foreground scale-105 shadow-lg' : 'border-transparent'
                    }`}
                    style={{
                      backgroundColor:
                        color === 'red'
                          ? '#ef4444'
                          : color === 'blue'
                            ? '#3b82f6'
                            : color === 'purple'
                              ? '#a855f7'
                              : color === 'green'
                                ? '#22c55e'
                                : color === 'orange'
                                  ? '#f97316'
                                  : color === 'pink'
                                    ? '#ec4899'
                                    : color === 'teal'
                                      ? '#14b8a6'
                                      : color === 'amber'
                                        ? '#f59e0b'
                                        : color === 'cyan'
                                          ? '#06b6d4'
                                          : '#f43f5e',
                    }}
                    title={color}
                  />
                )
              )}
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleSaveLink}
              disabled={isSaving}
              className="flex-1 bg-gradient-to-r from-primary to-secondary text-white rounded-lg px-4 py-2.5 font-semibold hover:shadow-lg transition-all smooth-hover flex items-center justify-center gap-2"
            >
              {isSaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                'Lưu'
              )}
            </button>
            <button
              onClick={() => setShowLinkModal(false)}
              disabled={isSaving}
              className="flex-1 bg-gray-100 text-gray-700 rounded-lg px-4 py-2.5 font-semibold hover:bg-gray-200 transition smooth-hover disabled:opacity-50"
            >
              Hủy
            </button>
          </div>
        </div>
      </Modal>

      {/* Description Modal */}
      <Modal
        isOpen={showDescriptionModal}
        onClose={() => setShowDescriptionModal(false)}
        title="Mô Tả Tính Năng"
      >
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Mục đích sử dụng"
            value={descriptionForm.purpose}
            onChange={(e) => setDescriptionForm({ ...descriptionForm, purpose: e.target.value })}
            className="w-full bg-input border-2 border-border rounded-lg px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition smooth-hover"
          />
          <textarea
            placeholder="Các tính năng chính (mỗi dòng một tính năng)"
            value={descriptionForm.features}
            onChange={(e) => setDescriptionForm({ ...descriptionForm, features: e.target.value })}
            className="w-full bg-input border-2 border-border rounded-lg px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition smooth-hover resize-none h-32"
          />
          <textarea
            placeholder="Ghi chú"
            value={descriptionForm.notes}
            onChange={(e) => setDescriptionForm({ ...descriptionForm, notes: e.target.value })}
            className="w-full bg-input border-2 border-border rounded-lg px-4 py-3 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition smooth-hover resize-none h-20"
          />
          <div className="flex gap-3">
            <button
              onClick={handleSaveDescription}
              disabled={isSaving}
              className="flex-1 bg-gradient-to-r from-primary to-secondary text-white rounded-lg px-4 py-2.5 font-semibold hover:shadow-lg transition-all smooth-hover flex items-center justify-center gap-2"
            >
              {isSaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                'Lưu'
              )}
            </button>
            <button
              onClick={() => setShowDescriptionModal(false)}
              disabled={isSaving}
              className="flex-1 bg-gray-100 text-gray-700 rounded-lg px-4 py-2.5 font-semibold hover:bg-gray-200 transition smooth-hover disabled:opacity-50"
            >
              Hủy
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
