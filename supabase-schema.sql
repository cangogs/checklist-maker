-- Run this in the Supabase SQL editor to set up the database

-- Categories table
CREATE TABLE categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_categories_slug ON categories(slug);

-- Checklists table
CREATE TABLE checklists (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  category_id UUID REFERENCES categories(id),
  items JSONB NOT NULL DEFAULT '[]',
  meta_title TEXT,
  meta_description TEXT,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_checklists_slug ON checklists(slug);
CREATE INDEX idx_checklists_category ON checklists(category_id);
CREATE INDEX idx_checklists_published ON checklists(is_published) WHERE is_published = true;

-- Row Level Security
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read categories" ON categories FOR SELECT USING (true);

ALTER TABLE checklists ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read published checklists" ON checklists FOR SELECT TO anon USING (is_published = true);
