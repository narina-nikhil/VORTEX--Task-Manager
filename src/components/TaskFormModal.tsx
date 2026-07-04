import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Text, Tag, Star, BarChart } from 'lucide-react';
import { Task, Priority, Status, Category } from '../types';

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (taskData: Partial<Task>) => void;
  task?: Task | null; // If editing, pass the task
}

const priorities: { value: Priority; label: string; color: string; bg: string }[] = [
  { value: 'low', label: 'Low', color: 'text-sky-700 border-sky-150', bg: 'bg-sky-50' },
  { value: 'medium', label: 'Medium', color: 'text-amber-700 border-amber-150', bg: 'bg-amber-50' },
  { value: 'high', label: 'High', color: 'text-rose-700 border-rose-150', bg: 'bg-rose-50' },
];

const statuses: { value: Status; label: string; bg: string }[] = [
  { value: 'todo', label: 'To Do', bg: 'bg-slate-100 text-slate-800' },
  { value: 'in_progress', label: 'In Progress', bg: 'bg-amber-50 text-amber-700' },
  { value: 'completed', label: 'Completed', bg: 'bg-indigo-50 text-indigo-700' },
];

const categories: { value: Category; label: string; emoji: string }[] = [
  { value: 'work', label: 'Work', emoji: '💼' },
  { value: 'personal', label: 'Personal', emoji: '🏠' },
  { value: 'shopping', label: 'Shopping', emoji: '🛒' },
  { value: 'health', label: 'Health', emoji: '❤️' },
  { value: 'other', label: 'Other', emoji: '✨' },
];

export default function TaskFormModal({ isOpen, onClose, onSubmit, task }: TaskFormModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [status, setStatus] = useState<Status>('todo');
  const [category, setCategory] = useState<Category>('work');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setPriority(task.priority);
      setStatus(task.status);
      setCategory(task.category);
      setDueDate(task.dueDate);
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setStatus('todo');
      setCategory('work');
      setDueDate(new Date().toISOString().split('T')[0]);
    }
  }, [task, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      category,
      dueDate,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: 'spring', duration: 0.35 }}
            className="relative z-10 w-full max-w-lg bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl flex flex-col text-slate-800"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold tracking-tight text-slate-900 flex items-center space-x-2">
                <span>{task ? 'Edit Task Specifications' : 'Draft New Task Specification'}</span>
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
              {/* Title input */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Task Title
                </label>
                <input
                  id="task_form_title"
                  type="text"
                  required
                  placeholder="e.g. Integrate WebSocket Gateway"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none rounded-xl text-slate-800 text-xs placeholder:text-slate-400 transition-all"
                />
              </div>

              {/* Description input */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <div className="relative">
                  <textarea
                    id="task_form_desc"
                    rows={3}
                    placeholder="Provide a detailed breakdown of the deliverables and metrics..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none rounded-xl text-slate-800 text-xs placeholder:text-slate-400 transition-all resize-none"
                  />
                </div>
              </div>

              {/* Custom Segment Selector: Priority */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Priority Rating
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {priorities.map((p) => {
                    const isSelected = priority === p.value;
                    return (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setPriority(p.value)}
                        className={`py-2 px-3 border rounded-xl text-xs font-bold text-center transition-all cursor-pointer ${
                          isSelected
                            ? `${p.color} ${p.bg} border-current`
                            : 'border-slate-200 text-slate-400 hover:border-slate-300 hover:text-slate-700'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Segment Selector: Status */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Workflow Status
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {statuses.map((s) => {
                    const isSelected = status === s.value;
                    return (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => setStatus(s.value)}
                        className={`py-2 px-3 border rounded-xl text-xs font-bold text-center transition-all cursor-pointer ${
                          isSelected
                            ? s.value === 'completed'
                              ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-extrabold'
                              : s.value === 'in_progress'
                              ? 'bg-amber-50 border-amber-200 text-amber-700 font-extrabold'
                              : 'bg-slate-100 border-slate-300 text-slate-800 font-extrabold'
                            : 'border-slate-200 text-slate-400 hover:border-slate-300 hover:text-slate-700'
                        }`}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Category selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Category Tag
                  </label>
                  <div className="relative">
                    <select
                      id="task_form_category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as Category)}
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-850 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all cursor-pointer appearance-none font-semibold"
                    >
                      {categories.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.emoji} {c.label}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-xs">
                      ▼
                    </div>
                  </div>
                </div>

                {/* Due date picker */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Completion Deadline
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      id="task_form_duedate"
                      type="date"
                      required
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all cursor-pointer font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-800 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  id="task_form_submit"
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-100"
                >
                  {task ? 'Commit Changes' : 'Publish Task'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
