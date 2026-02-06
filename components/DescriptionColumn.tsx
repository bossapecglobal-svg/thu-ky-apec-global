'use client';

import { Edit2 } from 'lucide-react';

interface Link {
  id: string;
  categoryId: string;
  name: string;
  url: string;
  username: string;
  password: string;
}

interface Feature {
  id: string;
  description_id: string;
  content: string;
}

interface Description {
  id: string;
  linkId: string;
  purpose: string;
  notes: string;
}

interface DescriptionColumnProps {
  link: Link | undefined;
  description: Description | undefined;
  features: Feature[];
  onEditDescription: () => void;
}

export default function DescriptionColumn({ link, description, features, onEditDescription }: DescriptionColumnProps) {
  return (
    <div className="w-full flex flex-col bg-gradient-to-br from-white via-blue-50 to-purple-50 h-full">
      {/* Header */}
      <div className="bg-white border-b border-border p-6 flex items-center justify-between sticky top-0">
        <h2 className="text-2xl font-bold text-foreground">Mô Tả Tính Năng</h2>
        {link && (
          <button
            onClick={onEditDescription}
            className="flex items-center gap-2 bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all text-sm font-semibold smooth-hover"
          >
            <Edit2 size={18} />
            <span className="hidden sm:inline">{description ? 'Sửa' : 'Thêm'}</span>
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {!link ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <div className="text-4xl mb-3">👈</div>
            <p className="text-muted-foreground text-base">Chọn một liên kết để xem chi tiết</p>
          </div>
        ) : !description ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <div className="text-4xl mb-3">📝</div>
            <p className="text-muted-foreground text-sm">Chưa có mô tả cho liên kết này</p>
            <p className="text-muted-foreground text-xs mt-1">Nhấp vào &quot;Thêm&quot; để tạo mô tả</p>
          </div>
        ) : (
          <>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-primary hover:text-secondary font-bold mb-8 px-4 py-2 rounded-lg bg-white shadow-soft hover:shadow-lg transition-all smooth-hover"
            >
              🔗 Truy cập {link.name}
            </a>

            <div className="space-y-6">
              <div className="bg-white rounded-xl p-5 border-2 border-border shadow-soft">
                <h3 className="text-base font-bold text-foreground mb-3 uppercase tracking-wide flex items-center gap-2">
                  <span className="text-primary text-2xl">📋</span> Mục Đích Sử Dụng
                </h3>
                <p className="text-base text-foreground leading-relaxed">{description.purpose}</p>
              </div>

              <div className="bg-white rounded-xl p-5 border-2 border-border shadow-soft">
                <h3 className="text-base font-bold text-foreground mb-4 uppercase tracking-wide flex items-center gap-2">
                  <span className="text-primary text-2xl">⭐</span> Tính Năng Chính
                </h3>
                <ul className="space-y-3">
                  {features.map((feature, index) => (
                    <li key={feature.id || index} className="flex items-start gap-3 text-base text-foreground">
                      <span className="text-primary font-bold text-xl mt-0.5">✓</span>
                      <span className="flex-1">{feature.content}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-xl p-5 border-2 border-border shadow-soft">
                <h3 className="text-base font-bold text-foreground mb-3 uppercase tracking-wide flex items-center gap-2">
                  <span className="text-primary text-2xl">📝</span> Ghi Chú
                </h3>
                <p className="text-base text-foreground leading-relaxed">{description.notes}</p>
              </div>
            </div>

            {/* Last Updated */}
            <div className="text-xs text-muted-foreground text-center pt-4">
              <p>ID: {description.id}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
