import { supabase } from './supabase';

export interface Category {
  id: string;
  name: string;
  created_at?: string;
  user_id?: string;
}

export interface Link {
  id: string;
  categoryId: string;
  name: string;
  url: string;
  username: string;
  password: string;
  color: string;
  created_at?: string;
  user_id?: string;
}

export interface Description {
  id: string;
  linkId: string;
  purpose: string;
  notes: string;
  created_at?: string;
  user_id?: string;
}

export interface Feature {
  id: string;
  description_id: string;
  user_id: string;
  content: string;
  created_at?: string;
}

export interface UserLinksData {
  id?: string;
  user_id: string;
  categories: Category[];
  links: Link[];
  descriptions: Description[];
  features: Feature[];
  updated_at?: string;
  created_at?: string;
}

const CATEGORIES_TABLE = 'categories';
const LINKS_TABLE = 'links';
const DESCRIPTIONS_TABLE = 'descriptions';
const FEATURES_TABLE = 'features';

// Load user's links data from Supabase (relational)
export async function loadUserLinksData(userId: string) {
  try {
    // Fetch from all 4 tables in parallel
    const [categoriesRes, linksRes, descriptionsRes, featuresRes] = await Promise.all([
      supabase.from(CATEGORIES_TABLE).select('*').eq('user_id', userId).order('created_at', { ascending: true }),
      supabase.from(LINKS_TABLE).select('*').eq('user_id', userId).order('created_at', { ascending: true }),
      supabase.from(DESCRIPTIONS_TABLE).select('*').eq('user_id', userId).order('created_at', { ascending: true }),
      supabase.from(FEATURES_TABLE).select('*').eq('user_id', userId).order('created_at', { ascending: true }),
    ]);

    if (categoriesRes.error) throw categoriesRes.error;
    if (linksRes.error) throw linksRes.error;
    if (descriptionsRes.error) throw descriptionsRes.error;
    if (featuresRes.error) throw featuresRes.error;

    // Map database snake_case to frontend camelCase
    return {
      categories: (categoriesRes.data || []) as Category[],
      links: (linksRes.data || []).map(l => ({
        ...l,
        categoryId: l.category_id,
      })) as Link[],
      descriptions: (descriptionsRes.data || []).map(d => ({
        ...d,
        linkId: d.link_id,
      })) as Description[],
      features: (featuresRes.data || []) as Feature[],
    };
  } catch (error) {
    console.error('[v0] Error loading links data:', error);
    throw error;
  }
}

// Real-time listener for user data - syncs Supabase → React state
export function subscribeToUserLinksData(
  userId: string,
  onDataChange: (data: {
    categories: Category[];
    links: Link[];
    descriptions: Description[];
    features: Feature[];
  }) => void,
  onError?: (error: Error) => void
) {
  try {
    const reloadData = async () => {
      try {
        const data = await loadUserLinksData(userId);
        onDataChange(data);
      } catch (err) {
        onError?.(err as Error);
      }
    };

    const channel = supabase
      .channel(`user-data-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: CATEGORIES_TABLE, filter: `user_id=eq.${userId}` }, reloadData)
      .on('postgres_changes', { event: '*', schema: 'public', table: LINKS_TABLE, filter: `user_id=eq.${userId}` }, reloadData)
      .on('postgres_changes', { event: '*', schema: 'public', table: DESCRIPTIONS_TABLE, filter: `user_id=eq.${userId}` }, reloadData)
      .on('postgres_changes', { event: '*', schema: 'public', table: FEATURES_TABLE, filter: `user_id=eq.${userId}` }, reloadData)
      .subscribe();

    loadUserLinksData(userId).then(onDataChange).catch(onError);
    return () => { supabase.removeChannel(channel); };
  } catch (error) {
    onError?.(error as Error);
    return () => {};
  }
}

// Save or update user's links data
export async function saveUserLinksData(
  userId: string,
  categories: Category[],
  links: Link[],
  descriptions: Description[],
  features: Feature[] = []
) {
  try {
    const categoriesWithAuth = categories.map(c => ({ ...c, user_id: userId, created_at: c.created_at || new Date().toISOString() }));
    
    const linksWithAuth = links.map(l => {
      const { categoryId, ...rest } = l;
      return { ...rest, category_id: categoryId, user_id: userId, created_at: l.created_at || new Date().toISOString() };
    });
    
    const descriptionsWithAuth = descriptions.map(d => {
      const { linkId, ...rest } = d;
      // @ts-ignore - Loại bỏ trường features nếu nó còn tồn tại trong object
      if ('features' in rest) delete rest.features; 
      return { ...rest, link_id: linkId, user_id: userId, created_at: d.created_at || new Date().toISOString() };
    });

    const featuresWithAuth = features.map(f => ({ ...f, user_id: userId, created_at: f.created_at || new Date().toISOString() }));

    await supabase.from(CATEGORIES_TABLE).upsert(categoriesWithAuth);
    await supabase.from(LINKS_TABLE).upsert(linksWithAuth);
    await supabase.from(DESCRIPTIONS_TABLE).upsert(descriptionsWithAuth);
    
    if (featuresWithAuth.length > 0) {
      await supabase.from(FEATURES_TABLE).upsert(featuresWithAuth);
    }

  } catch (error: any) {
    console.error('[v0] Error saving links data:', error);
    throw error;
  }
}

// Delete a category
export async function deleteCategory(userId: string, categoryId: string) {
  try {
    // Delete from categories table - Cascading will handle links and descriptions
    const { error } = await supabase
      .from(CATEGORIES_TABLE)
      .delete()
      .eq('id', categoryId)
      .eq('user_id', userId);

    if (error) throw error;
  } catch (error) {
    console.error('[v0] Error deleting category:', error);
    throw error;
  }
}

// Delete a link
export async function deleteLink(userId: string, linkId: string) {
  try {
    // Delete from links table - Cascading will handle description
    const { error } = await supabase
      .from(LINKS_TABLE)
      .delete()
      .eq('id', linkId)
      .eq('user_id', userId);

    if (error) throw error;
  } catch (error) {
    console.error('[v0] Error deleting link:', error);
    throw error;
  }
}
