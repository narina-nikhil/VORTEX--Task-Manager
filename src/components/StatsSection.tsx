import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Clock, AlertTriangle, ListTodo, Award, PieChart } from 'lucide-react';
import { Task } from '../types';

interface StatsSectionProps {
  tasks: Task[];
}

export default function StatsSection({ tasks }: StatsSectionProps) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const todo = tasks.filter((t) => t.status === 'todo').length;

  const highPriority = tasks.filter((t) => t.priority === 'high' && t.status !== 'completed').length;
  const mediumPriority = tasks.filter((t) => t.priority === 'medium' && t.status !== 'completed').length;
  const lowPriority = tasks.filter((t) => t.priority === 'low' && t.status !== 'completed').length;

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div id="stats_container" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {/* Total Completion Progress */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        id="stat_completion"
        className="p-5 bg-white border border-slate-200 rounded-2xl flex flex-col justify-between shadow-xs"
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Completion Rate</span>
          <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
            <Award className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-slate-900">{completionRate}%</span>
            <span className="text-xs text-slate-400 font-medium">
              ({completed}/{total} tasks)
            </span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${completionRate}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="bg-indigo-600 h-full rounded-full"
            />
          </div>
        </div>
      </motion.div>

      {/* High Priority Active Items */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
        id="stat_urgent"
        className="p-5 bg-white border border-slate-200 rounded-2xl flex flex-col justify-between shadow-xs"
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Urgent (High)</span>
          <div className="p-2 bg-rose-50 rounded-xl text-rose-600">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-slate-900">{highPriority}</span>
            <span className="text-xs text-slate-400 font-medium">active high-priority</span>
          </div>
          <p className="text-[10px] text-slate-500 font-medium mt-3">
            {highPriority > 0 ? 'Requires immediate action.' : 'All high-priority items cleared!'}
          </p>
        </div>
      </motion.div>

      {/* Task Status Overview */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        id="stat_active_flow"
        className="p-5 bg-white border border-slate-200 rounded-2xl flex flex-col justify-between shadow-xs"
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Active Pipeline</span>
          <div className="p-2 bg-amber-50 rounded-xl text-amber-600">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="flex justify-between items-end">
            <div>
              <span className="text-3xl font-extrabold text-slate-900">{inProgress}</span>
              <span className="text-xs text-slate-400 font-semibold ml-1.5">In Progress</span>
            </div>
            <div className="text-right">
              <span className="text-lg font-bold text-slate-700">{todo}</span>
              <span className="text-xs text-slate-400 font-semibold ml-1">Todo</span>
            </div>
          </div>
          <div className="flex space-x-1 h-1.5 mt-3 rounded-full overflow-hidden bg-slate-100">
            <div className="bg-amber-500 rounded-full" style={{ width: `${total > 0 ? (inProgress / total) * 100 : 0}%` }} />
            <div className="bg-indigo-400 rounded-full" style={{ width: `${total > 0 ? (todo / total) * 100 : 0}%` }} />
            <div className="bg-emerald-500 rounded-full" style={{ width: `${total > 0 ? (completed / total) * 100 : 0}%` }} />
          </div>
        </div>
      </motion.div>

      {/* Priorities Distribution Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.15 }}
        id="stat_priorities"
        className="p-5 bg-white border border-slate-200 rounded-2xl flex flex-col justify-between shadow-xs"
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Active Priorities</span>
          <div className="p-2 bg-purple-50 rounded-xl text-purple-600">
            <PieChart className="w-4 h-4" />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] font-medium">
            <span className="text-rose-600 flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5" /> High</span>
            <span className="text-slate-800 font-bold">{highPriority}</span>
          </div>
          <div className="flex justify-between text-[11px] font-medium">
            <span className="text-amber-600 flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5" /> Medium</span>
            <span className="text-slate-800 font-bold">{mediumPriority}</span>
          </div>
          <div className="flex justify-between text-[11px] font-medium">
            <span className="text-sky-600 flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-sky-500 mr-1.5" /> Low</span>
            <span className="text-slate-800 font-bold">{lowPriority}</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
