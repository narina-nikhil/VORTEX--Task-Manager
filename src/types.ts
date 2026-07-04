export type Priority = 'low' | 'medium' | 'high';
export type Status = 'todo' | 'in_progress' | 'completed';
export type Category = 'work' | 'personal' | 'shopping' | 'health' | 'other';

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  category: Category;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  username: string;
  name: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface RealtimeMessage {
  type: 'auth' | 'task_created' | 'task_updated' | 'task_deleted' | 'presence_update';
  payload: any;
}
