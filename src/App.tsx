import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, CheckSquare, LayoutDashboard, User as UserIcon, Plus } from 'lucide-react';
import { Task, User, Status } from './types';
import { api, getStoredToken, getStoredUser, setupRealtime } from './lib/api';
import AuthScreen from './components/AuthScreen';
import StatsSection from './components/StatsSection';
import PresenceIndicator from './components/PresenceIndicator';
import TaskBoard from './components/TaskBoard';
import TaskFormModal from './components/TaskFormModal';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeUsers, setActiveUsers] = useState<{ userId: string; name: string }[]>([]);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isTasksLoading, setIsTasksLoading] = useState(false);

  // Modal controls
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Authenticate user on initial mount
  useEffect(() => {
    const storedToken = getStoredToken();
    const storedUser = getStoredUser();

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(storedUser);
      // Validate token on the server asynchronously
      api.auth.me()
        .then(({ user: verifiedUser }) => {
          setUser(verifiedUser);
        })
        .catch((err) => {
          console.error('Session expired, logging out', err);
          handleLogout();
        })
        .finally(() => {
          setIsAuthLoading(false);
        });
    } else {
      setIsAuthLoading(false);
    }
  }, []);

  // Fetch tasks when user is verified
  const fetchTasks = useCallback(async () => {
    if (!token) return;
    setIsTasksLoading(true);
    try {
      const data = await api.tasks.list();
      setTasks(data);
    } catch (err) {
      console.error('Error fetching tasks', err);
    } finally {
      setIsTasksLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchTasks();
    }
  }, [token, fetchTasks]);

  // Realtime events handler
  const handleRealtimeMessage = useCallback((type: string, payload: any) => {
    switch (type) {
      case 'task_created':
        setTasks((prev) => {
          if (prev.some((t) => t.id === payload.id)) return prev; // Avoid duplicates
          return [...prev, payload];
        });
        break;
      case 'task_updated':
        setTasks((prev) => prev.map((t) => (t.id === payload.id ? payload : t)));
        break;
      case 'task_deleted':
        setTasks((prev) => prev.filter((t) => t.id !== payload.id));
        break;
      case 'presence_update':
        setActiveUsers(payload.activeUsers || []);
        break;
      default:
        break;
    }
  }, []);

  // Setup WebSocket connection
  useEffect(() => {
    if (!token) {
      setActiveUsers([]);
      return;
    }

    const cleanup = setupRealtime(token, handleRealtimeMessage);
    return cleanup;
  }, [token, handleRealtimeMessage]);

  const handleAuthSuccess = (data: { user: User; token: string }) => {
    setToken(data.token);
    setUser(data.user);
  };

  const handleLogout = () => {
    api.auth.logout();
    setToken(null);
    setUser(null);
    setTasks([]);
  };

  // CRUD operation triggers
  const handleCreateOrUpdateTask = async (taskData: Partial<Task>) => {
    if (!token) return;

    try {
      if (editingTask) {
        // Optimistic update
        const updatedTask = { ...editingTask, ...taskData } as Task;
        setTasks((prev) => prev.map((t) => (t.id === editingTask.id ? updatedTask : t)));

        await api.tasks.update(editingTask.id, taskData);
      } else {
        const newTask = await api.tasks.create(taskData);
        // Socket broadcast handles adding it, but we can verify/update state locally just in case
        setTasks((prev) => {
          if (prev.some((t) => t.id === newTask.id)) return prev;
          return [...prev, newTask];
        });
      }
    } catch (err) {
      console.error('Failed to save task', err);
      // Re-fetch database state to reconcile on failure
      fetchTasks();
    }
  };

  const handleDeleteTask = async (id: string) => {
    // Optimistic delete
    setTasks((prev) => prev.filter((t) => t.id !== id));

    try {
      await api.tasks.delete(id);
    } catch (err) {
      console.error('Failed to delete task', err);
      fetchTasks();
    }
  };

  const handleStatusChange = async (id: string, newStatus: Status) => {
    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: newStatus, updatedAt: new Date().toISOString() } : t))
    );

    try {
      await api.tasks.update(id, { status: newStatus });
    } catch (err) {
      console.error('Failed to update task status', err);
      fetchTasks();
    }
  };

  const handleEditClick = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleAddTaskClick = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center font-sans text-slate-600">
        <div className="w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
        <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">
          Loading User Session...
        </span>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-xl">
              <CheckSquare className="w-5 h-5" />
            </div>
            <span className="font-bold tracking-tight text-base text-slate-900">Vortex Task Manager</span>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="w-5 h-5 rounded-full bg-indigo-100 border border-indigo-200 text-indigo-700 flex items-center justify-center text-[10px] font-bold">
                {user.name[0].toUpperCase()}
              </div>
              <div className="text-left leading-none">
                <p className="text-[11px] font-bold text-slate-800">{user.name}</p>
                <p className="text-[9px] text-slate-500 mt-0.5">@{user.username}</p>
              </div>
            </div>

            <button
              id="header_logout_btn"
              type="button"
              onClick={handleLogout}
              className="p-2 bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-100 text-slate-500 hover:text-rose-600 rounded-xl transition-all cursor-pointer"
              title="Logout session"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Real-time active indicators */}
        <PresenceIndicator activeUsers={activeUsers} currentUserId={user.id} />

        {/* Dashboard Title & Introduction */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
              <LayoutDashboard className="w-5 h-5 text-indigo-600 mr-1" />
              <span>Workspace Dashboard</span>
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Analyze statistics, schedule deadlines, and monitor prioritized items with real-time updates.
            </p>
          </div>
        </div>

        {/* Statistics section */}
        <StatsSection tasks={tasks} />

        {/* Main Task List/Board view */}
        {isTasksLoading && tasks.length === 0 ? (
          <div className="h-64 bg-white border border-slate-200 rounded-2xl flex flex-col justify-center items-center text-slate-400 text-xs shadow-sm">
            <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
            <span>Fetching database items...</span>
          </div>
        ) : (
          <TaskBoard
            tasks={tasks}
            onEdit={handleEditClick}
            onDelete={handleDeleteTask}
            onStatusChange={handleStatusChange}
            onAddTaskClick={handleAddTaskClick}
          />
        )}
      </main>

      {/* Task Creation & Modification Modal */}
      <TaskFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrUpdateTask}
        task={editingTask}
      />
    </div>
  );
}
