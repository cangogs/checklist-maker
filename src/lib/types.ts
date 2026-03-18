export interface ChecklistItem {
  text: string;
  order: number;
}

export interface Checklist {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category_id: string | null;
  items: ChecklistItem[];
  meta_title: string | null;
  meta_description: string | null;
  is_published: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  created_at: string;
}

export interface ChecklistWithCategory extends Checklist {
  categories: Category | null;
}
