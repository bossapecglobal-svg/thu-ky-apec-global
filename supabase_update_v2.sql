-- Cập nhật cấu trúc: Tách bảng features riêng
-- Chạy file này trong SQL Editor của Supabase

-- 1. Xóa cột features cũ ở bảng descriptions (nếu có)
ALTER TABLE public.descriptions DROP COLUMN IF EXISTS features;

-- 2. Tạo bảng mới cho tính năng
CREATE TABLE IF NOT EXISTS public.features (
    id TEXT PRIMARY KEY,
    description_id TEXT REFERENCES public.descriptions(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 3. Bật RLS cho bảng mới
ALTER TABLE public.features ENABLE ROW LEVEL SECURITY;

-- 4. Tạo chính sách bảo mật
CREATE POLICY "Users can manage own features" ON public.features
    FOR ALL USING (auth.uid() = user_id);

-- 5. Thêm vào Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.features;
