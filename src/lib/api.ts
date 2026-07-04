import { Task, User, AuthResponse } from '../types';

const API_BASE = '/api';

export function getStoredToken(): string | null {
  return localStorage.getItem('task_manager_token');
}

export function setStoredToken(token: string) {
  localStorage.setItem('task_manager_token', token);
}

export function removeStoredToken() {
  localStorage.removeItem('task_manager_token');
}

export function getStoredUser(): User | null {
  const data = localStorage.getItem('task_manager_user');
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export function setStoredUser(user: User) {
  localStorage.setItem('task_manager_user', JSON.stringify(user));
}

export function removeStoredUser() {
  localStorage.removeItem('task_manager_user');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  auth: {
    login: async (credentials: any) => {
      const res = await request<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
      setStoredToken(res.token);
      setStoredUser(res.user);
      return res;
    },
    signup: async (data: any) => {
      const res = await request<AuthResponse>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      setStoredToken(res.token);
      setStoredUser(res.user);
      return res;
    },
    me: async () => {
      return request<{ user: User }>('/auth/me');
    },
    logout: () => {
      removeStoredToken();
      removeStoredUser();
    }
  },
  tasks: {
    list: async () => {
      return request<Task[]>('/tasks');
    },
    create: async (taskData: Partial<Task>) => {
      return request<Task>('/tasks', {
        method: 'POST',
        body: JSON.stringify(taskData),
      });
    },
    update: async (id: string, taskData: Partial<Task>) => {
      return request<Task>(`/tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify(taskData),
      });
    },
    delete: async (id: string) => {
      return request<{ success: boolean; id: string }>(`/tasks/${id}`, {
        method: 'DELETE',
      });
    }
  }
};

export function setupRealtime(
  token: string,
  onMessage: (type: string, payload: any) => void
): () => void {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const host = window.location.host;
  const wsUrl = `${protocol}//${host}/ws?token=${encodeURIComponent(token)}`;
  
  let ws: WebSocket;
  let reconnectTimer: NodeJS.Timeout;
  let isClosedByCleanup = false;

  const connect = () => {
    if (isClosedByCleanup) return;
    
    ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('Real-time WebSocket connected');
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data && data.type) {
          onMessage(data.type, data.payload);
        }
      } catch (err) {
        console.error('WebSocket parsing error:', err);
      }
    };

    ws.onclose = (event) => {
      if (isClosedByCleanup) return;
      console.log(`WebSocket closed (code: ${event.code}), reconnecting in 3s...`);
      reconnectTimer = setTimeout(connect, 3000);
    };

    ws.onerror = (err) => {
      console.error('WebSocket connection error:', err);
    };
  };

  connect();

  return () => {
    isClosedByCleanup = true;
    clearTimeout(reconnectTimer);
    if (ws) {
      ws.close();
    }
  };
}
