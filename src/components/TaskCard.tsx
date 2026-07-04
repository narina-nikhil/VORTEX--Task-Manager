import React from 'react';
import { motion } from 'motion/react';
import { Calendar, Trash2, Edit3, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { Task, Priority, Status, Category } from '../types';

interface TaskCardProps {
  key?: string;
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, newStatus: Status) => void;
}

const priorityColors: Record<Priority, { text: string; bg: string; border: string }> = {
  low: { text: 'text-sky-700', bg: 'bg-sky-50', border: 'border-sky-150' },
  medium: { text: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-150' },
  high: { text: 'text-rose-700', bg: 'bg-rose-50', border: 'border-rose-150' },
};

const categoryEmojis: Record<Category, string> = {
  work: '💼',
  personal: '🏠',
  shopping: '🛒',
  health: '❤️',
  other: '✨',
};

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }: TaskCardProps) {
  const pStyle = priorityColors[task.priority];
  const emoji = categoryEmojis[task.category];

  // Helper to format deadline and detect if overdue
  const isOverdue = task.status !== 'completed' && new Date(task.dueDate) < new Date(new Date().setHours(0,0,0,0));
  const dateFormatted = new Date(task.dueDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <motion.div
      layout
      id={`task_card_${task.id}`}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="p-4 bg-white hover:bg-slate-50/50 border border-slate-200 hover:border-slate-300 rounded-2xl flex flex-col justify-between shadow-xs hover:shadow-md transition-all group"
    >
      <div>
        {/* Category Badge & Priority Header */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-[10px] px-2 py-0.5 bg-slate-50 border border-slate-150 rounded-full text-slate-600 font-semibold">
            <span className="mr-1">{emoji}</span>
            <span className="capitalize">{task.category}</span>
          </span>

          <span className={`text-[10px] uppercase font-extrabold tracking-wider px-2 py-0.5 border rounded-md ${pStyle.text} ${pStyle.bg} ${pStyle.border}`}>
            {task.priority}
          </span>
        </div>

        {/* Task Title */}
        <h4 className={`text-xs font-bold tracking-tight text-slate-800 mb-1.5 line-clamp-2 leading-snug ${task.status === 'completed' ? 'line-through text-slate-400 font-semibold' : ''}`}>
          {task.title}
        </h4>

        {/* Task Description */}
        {task.description && (
          <p className="text-[11px] text-slate-500 font-medium leading-relaxed line-clamp-3 mb-4">
            {task.description}
          </p>
        )}
      </div>

      <div>
        {/* Due Date Indicator */}
        <div className="flex items-center space-x-1.5 mb-4 text-[10px]">
          <Calendar className={`w-3.5 h-3.5 ${isOverdue ? 'text-rose-600' : 'text-slate-400'}`} />
          <span className={isOverdue ? 'text-rose-600 font-bold' : 'text-slate-500 font-medium'}>
            {dateFormatted}
          </span>
          {isOverdue && (
            <span className="flex items-center text-rose-600 font-bold ml-1.5">
              <AlertCircle className="w-3 h-3 mr-0.5" />
              Overdue
            </span>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          {/* Status quick transitions */}
          <div className="flex items-center space-x-1">
            {task.status === 'todo' && (
              <button
                type="button"
                onClick={() => onStatusChange(task.id, 'in_progress')}
                className="p-1 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded-md transition-colors cursor-pointer"
                title="Start Task"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            {task.status === 'in_progress' && (
              <>
                <button
                  type="button"
                  onClick={() => onStatusChange(task.id, 'todo')}
                  className="p-1 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-md transition-colors cursor-pointer"
                  title="Move back to Todo"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onStatusChange(task.id, 'completed')}
                  className="p-1 hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 rounded-md transition-colors cursor-pointer"
                  title="Complete Task"
                >
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </>
            )}
            {task.status === 'completed' && (
              <button
                type="button"
                onClick={() => onStatusChange(task.id, 'in_progress')}
                className="p-1 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded-md transition-colors cursor-pointer"
                title="Reopen Task"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Edit / Delete utilities */}
          <div className="flex items-center space-x-1 opacity-60 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Edit specifications"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task.id)}
              className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
              title="Delete task"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
