// API-based category fetching
const API_BASE = import.meta.env.DEV ? '/api' : (import.meta.env.VITE_API_URL || '/api');

export interface Subcategory {
  id: string;
  name: string;
  slug: string;
  parentId: string;
}

export interface Category {
  id: string;
  name: string;
  slug?: string;
  icon?: string;
  image?: string;
  image_url?: string;
  sort_order?: number;
  subcategories?: Subcategory[];
}

// Global cache
let cachedCategories: Category[] = [];
let isInitialized = false;

async function fetchFromAPI(endpoint: string): Promise<any[]> {
  try {
    const url = `${API_BASE}${endpoint}`;
    console.log(`[v0] Fetching categories from ${url}`);
    const response = await fetch(url);
    if (!response.ok) throw new Error(`API error: ${response.statusText}`);
    const data = await response.json();
    console.log(`[v0] Categories API response:`, data);
    return data.success ? data.data : [];
  } catch (error) {
    console.error(`[v0] API fetch failed for ${endpoint}:`, error);
    return [];
  }
}

export async function initializeCategories() {
  if (isInitialized && cachedCategories.length > 0) {
    console.log('[v0] Categories already initialized:', cachedCategories.length);
    return;
  }
  
  try {
    console.log('[v0] Starting to initialize categories...');
    const mongoCategories = await fetchFromAPI('/categories');
    console.log('[v0] Fetched categories count:', mongoCategories.length);
    
    if (!mongoCategories || mongoCategories.length === 0) {
      console.warn('[v0] No categories returned from API, using defaults');
      cachedCategories = getDefaultCategories();
      isInitialized = false; // Allow retry in case DB connects later
      return;
    }
    
    cachedCategories = mongoCategories.map(c => ({
      id: c.id,
      name: c.name,
      slug: c.id?.replace(/_/g, "-").toLowerCase() || c.name.toLowerCase(),
      image: c.image_url || c.image,
      icon: c.icon_url || "🧳",
      subcategories: [],
    }));
    isInitialized = true;
    console.log('[v0] Categories initialized successfully. Total:', cachedCategories.length);
  } catch (error) {
    console.error('[v0] Failed to initialize categories:', error);
    cachedCategories = getDefaultCategories();
    isInitialized = true; // Mark as attempted even on error
  }
}

function getDefaultCategories(): Category[] {
  return [
    {
      id: "trolley-1",
      name: "1 Trolley Bag",
      slug: "luggage?subcategory=cabin-size",
      icon: "🧳",
      image: "/images/category-cabin.jpg",
      subcategories: [
        { id: "cabin-size", name: "Cabin Size", slug: "cabin-size", parentId: "trolley-1" },
      ],
    },
    {
      id: "trolley-2",
      name: "2 Trolley Bag",
      slug: "luggage?subcategory=medium-size",
      icon: "🛄",
      image: "/images/category-medium.jpg",
      subcategories: [
        { id: "medium-size", name: "Medium Size", slug: "medium-size", parentId: "trolley-2" },
      ],
    },
    {
      id: "trolley-3",
      name: "3 Trolley Bag",
      slug: "luggage?subcategory=large-size",
      icon: "🛅",
      image: "/images/category-large.jpg",
      subcategories: [
        { id: "large-size", name: "Large Size", slug: "large-size", parentId: "trolley-3" },
      ],
    },
    {
      id: "trolley-4",
      name: "4 Trolley Bag",
      slug: "luggage?subcategory=travel-sets",
      icon: "👜",
      image: "/images/category-sets.jpg",
      subcategories: [
        { id: "travel-sets", name: "Travel Sets (3-in-1, 4-in-1)", slug: "travel-sets", parentId: "trolley-4" },
      ],
    },
    {
      id: "trolley-5",
      name: "5 Trolley Bag",
      slug: "luggage?subcategory=hard-shell",
      icon: "💼",
      image: "/images/category-hardshell.jpg",
      subcategories: [
        { id: "hard-shell", name: "Hard Shell Luggage", slug: "hard-shell", parentId: "trolley-5" },
      ],
    },
  ];
}

export const getCategories = () => {
  return cachedCategories.length > 0 ? cachedCategories : getDefaultCategories();
};

// For backward compatibility with direct imports
export const categories = cachedCategories.length > 0 ? cachedCategories : getDefaultCategories();

export const getAllSubcategories = () => {
  return getCategories().flatMap(c => c.subcategories || []);
};

export const getCategoryBySlug = (slug: string): Category | undefined => {
  return getCategories().find(c => c.slug === slug);
};

export const getSubcategoryBySlug = (slug: string) => {
  for (const cat of getCategories()) {
    const sub = (cat.subcategories || []).find(s => s.slug === slug);
    if (sub) return { subcategory: sub, category: cat };
  }
  return null;
};

export const getCategoryById = (id: string): Category | undefined => {
  return getCategories().find(c => c.id === id);
};
