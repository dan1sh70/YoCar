import axios from 'axios';

// Determine base URL:
// 1. In browser: use relative path '/api/v1/admin' so requests stay on current domain (HTTPS) and proxy through Nginx
// 2. In SSR / build: use env vars NEXT_PUBLIC_ADMIN_API_URL or NEXT_PUBLIC_ADMIN_BFF_URL
const resolveBaseUrl = () => {
  if (typeof window !== 'undefined') {
    // In browser (both local dev and production), use relative path '/api/v1/admin'
    // This routes via Next.js rewrites proxy in dev and Nginx in production, eliminating CORS entirely
    return '/api/v1/admin';
  }
  if (process.env.NEXT_PUBLIC_ADMIN_API_URL) return process.env.NEXT_PUBLIC_ADMIN_API_URL;
  if (process.env.NEXT_PUBLIC_ADMIN_BFF_URL) {
    const bff = process.env.NEXT_PUBLIC_ADMIN_BFF_URL.replace(/\/+$/, '');
    return bff.endsWith('/admin') ? bff : `${bff}/admin`;
  }
  return 'https://backendadmin.niklo.co/api/v1/admin';
};

export const apiClient = axios.create({
  baseURL: resolveBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach token & normalize endpoint paths (e.g. /admin/profile -> /profile or /api/v1/admin/...)
apiClient.interceptors.request.use((config) => {
  if (config.url) {
    // If calling /bus/* endpoints, route to /api/v1/bus instead of /api/v1/admin/bus
    if (config.url.startsWith('/bus/') || config.url === '/bus') {
      config.baseURL = '/api/v1';
    } else {
      // If the baseURL already ends with /api/v1/admin or /api/v1, strip redundant prefixes from url
      const currentBase = config.baseURL || '';
      if (currentBase.endsWith('/api/v1/admin')) {
        if (config.url.startsWith('/api/v1/admin/')) {
          config.url = config.url.replace('/api/v1/admin', '');
        } else if (config.url.startsWith('/admin/')) {
          config.url = config.url.replace('/admin', '');
        }
      } else if (currentBase.endsWith('/api/v1')) {
        if (config.url.startsWith('/admin/')) {
          config.url = `/admin${config.url.replace('/admin', '')}`;
        }
      }
    }
  }

  if (typeof window !== 'undefined') {
    // Try cookie first, then localStorage
    let token = '';
    const cookieMatch = document.cookie.match(/(?:^|;\s*)admin_token=([^;]+)/);
    if (cookieMatch) {
      token = decodeURIComponent(cookieMatch[1]);
    }
    if (!token) {
      token = localStorage.getItem('admin_access_token') || localStorage.getItem('niklo_token') || '';
    }
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor with standard unwrapping and 401 token refresh retry logic
let isRefreshing = false;
let failedQueue: Array<{ resolve: (token: string) => void; reject: (err: any) => void }> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token || '');
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => {
    // Automatically unwrap standard backend responses: { success: true, statusCode: 200, data: ... }
    if (response.data && response.data.success !== undefined && response.data.data !== undefined) {
      response.data = response.data.data;
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (originalRequest.url?.includes('/admin/auth/login') || originalRequest.url?.includes('/auth/token/refresh')) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken =
        typeof window !== 'undefined' ? localStorage.getItem('admin_refresh_token') || localStorage.getItem('refreshToken') : null;

      if (!refreshToken) {
        isRefreshing = false;
        if (typeof window !== 'undefined') {
          localStorage.removeItem('admin_access_token');
          document.cookie = 'admin_token=; Max-Age=0; path=/;';
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }

      try {
        const refreshEndpoint = typeof window !== 'undefined'
          ? '/api/v1/auth/token/refresh'
          : `${resolveBaseUrl().replace('/api/v1/admin', '')}/api/v1/auth/token/refresh`;
        const refreshRes = await axios.post(
          refreshEndpoint,
          { refreshToken },
        );
        const newToken = refreshRes.data?.token || refreshRes.data?.access_token;
        if (newToken) {
          if (typeof window !== 'undefined') {
            localStorage.setItem('admin_access_token', newToken);
            document.cookie = `admin_token=${encodeURIComponent(newToken)}; path=/; max-age=86400; SameSite=Lax;`;
          }
          apiClient.defaults.headers.common.Authorization = `Bearer ${newToken}`;
          processQueue(null, newToken);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return apiClient(originalRequest);
        }
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        if (typeof window !== 'undefined') {
          localStorage.removeItem('admin_access_token');
          localStorage.removeItem('admin_refresh_token');
          document.cookie = 'admin_token=; Max-Age=0; path=/;';
          window.location.href = '/login';
        }
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);
