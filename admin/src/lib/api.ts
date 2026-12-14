const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === '[::1]');

const API_URL = isLocalhost
  ? 'http://localhost:5000/api'
  : import.meta.env.VITE_API_URL || 'https://social-offer-backend.onrender.com/api';

// Log API URL for debugging (only in development)
if (import.meta.env.DEV) {
  console.log('API URL:', API_URL);
}

// Get auth token from localStorage
const getToken = () => {
  return localStorage.getItem('authToken');
};

// API request helper
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const fullUrl = `${API_URL}${endpoint}`;
  
  // Log request in development
  if (import.meta.env.DEV) {
    console.log(`API Request: ${options.method || 'GET'} ${fullUrl}`);
  }
  
  try {
    const response = await fetch(fullUrl, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ 
        error: `HTTP error! status: ${response.status}` 
      }));
      throw new Error(error.error || error.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new Error(`Failed to connect to backend at ${fullUrl}. Make sure the backend server is running on http://localhost:5000`);
    }
    throw error;
  }
}

// Auth API
export const authAPI = {
  signUp: async (email: string, password: string) => {
    return request<{ token: string; user: { id: string; email: string } }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  signIn: async (email: string, password: string) => {
    return request<{ token: string; user: { id: string; email: string } }>('/auth/signin', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  verifyToken: async () => {
    return request<{ user: { id: string; email: string } }>('/auth/verify');
  },
};

// Projects API
export interface Project {
  _id?: string;
  id?: string;
  slug?: string;
  title: string;
  category: string;
  cover: string;
  logo?: string;
  pages: string[];
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/** Grid row without `pages` URLs — use `pageCount` for the card badge */
export interface ProjectListItem {
  _id?: string;
  id?: string;
  slug?: string;
  title: string;
  category: string;
  cover: string;
  pageCount: number;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export function projectToListItem(p: Project): ProjectListItem {
  const id = p._id || p.id;
  return {
    _id: p._id,
    id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    cover: p.cover,
    pageCount: Array.isArray(p.pages) ? p.pages.length : 0,
    active: p.active !== false,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

/** Summary API can return pageCount as number or omit it; normalize for cards */
function normalizePageCount(raw: Record<string, unknown>): number {
  const v = raw.pageCount;
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && v !== '') {
    const n = parseInt(v, 10);
    return Number.isFinite(n) ? n : 0;
  }
  const pages = raw.pages;
  if (Array.isArray(pages)) return pages.length;
  return 0;
}

export const projectsAPI = {
  getAll: async (): Promise<Project[]> => {
    const projects = await request<Project[]>('/projects');
    return projects.map((p) => ({
      ...p,
      id: p._id || p.id,
      active: p.active !== false,
    }));
  },

  /** Lightweight list for admin cards (no per-page image URLs) */
  getListSummary: async (): Promise<ProjectListItem[]> => {
    const projects = await request<ProjectListItem[]>(
      '/projects?summary=true'
    );
    return projects.map((p) => {
      const raw = p as unknown as Record<string, unknown>;
      const id = String(p._id ?? p.id ?? '');
      return {
        ...p,
        id,
        active: p.active !== false,
        pageCount: normalizePageCount(raw),
      };
    });
  },

  getById: async (id: string, fields?: string): Promise<Project> => {
    const q =
      fields && fields.length > 0
        ? `?fields=${encodeURIComponent(fields)}`
        : '';
    const project = await request<Project>(`/projects/${id}${q}`);
    return {
      ...project,
      id: project._id || project.id,
    };
  },

  create: async (projectData: Omit<Project, 'id' | '_id'>): Promise<Project> => {
    const project = await request<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify(projectData),
    });
    return {
      ...project,
      id: project._id || project.id,
    };
  },

  update: async (id: string, projectData: Partial<Project>): Promise<Project> => {
    const project = await request<Project>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(projectData),
    });
    return {
      ...project,
      id: project._id || project.id,
    };
  },

  delete: async (id: string): Promise<void> => {
    await request(`/projects/${id}`, {
      method: 'DELETE',
    });
  },
};

// Upload API (shared helpers for single-file + fallback)
async function uploadCoverRequest(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('cover', file);

  const token = getToken();
  const response = await fetch(`${API_URL}/upload/cover`, {
    method: 'POST',
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      error: `HTTP error! status: ${response.status}`,
    }));
    const errorMessage = error.details
      ? `${error.error || 'Failed to upload cover image'}: ${error.details}`
      : error.error || 'Failed to upload cover image';
    throw new Error(errorMessage);
  }

  return response.json();
}

async function uploadPagesRequest(files: File[]): Promise<{ urls: string[] }> {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('pages', file);
  });

  const token = getToken();
  const response = await fetch(`${API_URL}/upload/pages`, {
    method: 'POST',
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      error: `HTTP error! status: ${response.status}`,
    }));
    const errorMessage = error.details
      ? `${error.error || 'Failed to upload page images'}: ${error.details}`
      : error.error || 'Failed to upload page images';
    throw new Error(errorMessage);
  }

  return response.json();
}

/** When `/upload/book-assets` is missing (older deploy), use parallel `/cover` + `/pages` (logo uses same cover endpoint). */
async function uploadBookAssetsLegacy(params: {
  cover?: File;
  logo?: File;
  pages?: File[];
}): Promise<{ coverUrl: string | null; logoUrl: string | null; pageUrls: string[] }> {
  const [coverRes, logoRes, pagesRes] = await Promise.all([
    params.cover ? uploadCoverRequest(params.cover) : Promise.resolve(null),
    params.logo ? uploadCoverRequest(params.logo) : Promise.resolve(null),
    params.pages?.length ? uploadPagesRequest(params.pages) : Promise.resolve(null),
  ]);
  return {
    coverUrl: coverRes?.url ?? null,
    logoUrl: logoRes?.url ?? null,
    pageUrls: pagesRes?.urls ?? [],
  };
}

export const uploadAPI = {
  uploadCover: uploadCoverRequest,

  uploadPages: uploadPagesRequest,

  /** Prefers one combined request; falls back if the server has not been redeployed with `/book-assets`. */
  uploadBookAssets: async (params: {
    cover?: File;
    logo?: File;
    pages?: File[];
  }): Promise<{ coverUrl: string | null; logoUrl: string | null; pageUrls: string[] }> => {
    const formData = new FormData();
    if (params.cover) formData.append('cover', params.cover);
    if (params.logo) formData.append('logo', params.logo);
    (params.pages || []).forEach((f) => formData.append('pages', f));

    const token = getToken();
    const response = await fetch(`${API_URL}/upload/book-assets`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    });

    if (response.ok) {
      return response.json();
    }

    if (response.status === 404) {
      return uploadBookAssetsLegacy(params);
    }

    const error = await response.json().catch(() => ({
      error: `HTTP error! status: ${response.status}`,
    }));
    const errorMessage = error.details
      ? `${error.error || 'Failed to upload images'}: ${error.details}`
      : error.error || 'Failed to upload images';
    throw new Error(errorMessage);
  },
};
