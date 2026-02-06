-- SQL Relational Setup for Supabase
-- Run this in your Supabase SQL Editor

-- Drop old table if exists
DROP TABLE IF EXISTS public.user_links_data;

-- 1. Categories Table
CREATE TABLE public.categories (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 2. Links Table
CREATE TABLE public.links (
    id TEXT PRIMARY KEY,
    category_id TEXT REFERENCES public.categories(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    username TEXT,
    password TEXT,
    color TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 3. Descriptions Table
CREATE TABLE public.descriptions (
    id TEXT PRIMARY KEY,
    link_id TEXT REFERENCES public.links(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    purpose TEXT,
    features TEXT[] DEFAULT '{}',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.descriptions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can manage own categories" ON public.categories FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own links" ON public.links FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own descriptions" ON public.descriptions FOR ALL USING (auth.uid() = user_id);

-- Enable Realtime
-- Check if publication exists, if not create it
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;
END $$;

ALTER PUBLICATION supabase_realtime ADD TABLE public.categories, public.links, public.descriptions;
