import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutGrid, List, Search, Filter, SortAsc, Plus, Info, CheckCircle2, Circle, HelpCircle, Edit3, Trash2 } from 'lucide-react';
import { Task, Status, Priority, Category } from '../types';
import TaskCard from './TaskCard';

interface TaskBoardProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, newStatus: Status) => void;
  onAddTaskClick: () => void;
}

type ViewMode = 'kanban' | 'list';
type SortBy = 'dueDate' | 'priority' | 'createdAt';

export default function TaskBoard({ tasks, onEdit, onDelete, onStatusChange, onAddTaskClick }: TaskBoardProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<Category | 'all'>('all');
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortBy>('dueDate');

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || task.category === filterCategory;
    const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
    return matchesSearch && matchesCategory && matchesPriority;
  });

  // Sort tasks
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'dueDate') {
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    if (sortBy === 'createdAt') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === 'priority') {
      const priorityWeights = { high: 3, medium: 2, low: 1 };
      return priorityWeights[b.priority] - priorityWeights[a.priority];
    }
    return 0;
  });

  const columns: { id: Status; title: string; color: string; bg: string }[] = [
    { id: 'todo', title: 'To Do', color: 'text-slate-500 border-slate-200', bg: 'bg-[#F1F5F9]' },
    { id: 'in_progress', title: 'In Progress', color: 'text-amber-600 border-amber-200', bg: 'bg-amber-50/30' },
    { id: 'completed', title: 'Completed', color: 'text-indigo-600 border-indigo-200', bg: 'bg-indigo-50/20' },
  ];

  return (
    <div id="task_board_layout" className="space-y-6">
      {/* Control Bar: Search, Filters, View Modes, Add Task Button */}
      <div className="p-4 bg-white border border-slate-200 rounded-2xl flex flex-col lg:flex-row gap-4 items-center justify-between shadow-xs">
        {/* Search */}
        <div className="relative w-full lg:max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="board_search"
            type="text"
            placeholder="Search specifications..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none rounded-xl text-slate-800 text-xs placeholder:text-slate-400 transition-all"
          />
        </div>

        {/* Filters and Sorting */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Category Filter */}
          <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-450" />
            <select
              id="filter_category"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value as Category | 'all')}
              className="bg-transparent text-slate-700 font-medium text-xs focus:outline-none cursor-pointer pr-1"
            >
              <option value="all">All Categories</option>
              <option value="work">Work 💼</option>
              <option value="personal">Personal 🏠</option>
              <option value="shopping">Shopping 🛒</option>
              <option value="health">Health ❤️</option>
              <option value="other">Other ✨</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
            <SortAsc className="w-3.5 h-3.5 text-slate-450" />
            <select
              id="filter_priority"
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value as Priority | 'all')}
              className="bg-transparent text-slate-700 font-medium text-xs focus:outline-none cursor-pointer pr-1"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Rating</option>
              <option value="medium">Medium Rating</option>
              <option value="low">Low Rating</option>
            </select>
          </div>

          {/* Sorter */}
          <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
            <span className="text-slate-400 text-xs font-semibold">Sort:</span>
            <select
              id="sort_selector"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="bg-transparent text-slate-700 font-medium text-xs focus:outline-none cursor-pointer pr-1"
            >
              <option value="dueDate">Due Date</option>
              <option value="priority">Priority Weight</option>
              <option value="createdAt">Creation Recency</option>
            </select>
          </div>
        </div>

        {/* View Mode toggler & Add Button */}
        <div className="flex items-center space-x-3 w-full lg:w-auto justify-end">
          <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200">
            <button
              id="view_toggle_kanban"
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'kanban' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Board View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              id="view_toggle_list"
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'list' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-400 hover:text-slate-600'
              }`}
              title="Table List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button
            id="add_task_btn"
            type="button"
            onClick={onAddTaskClick}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl flex items-center space-x-1.5 cursor-pointer transition-colors shadow-lg shadow-indigo-100"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Task</span>
          </button>
        </div>
      </div>

      {/* Main Board Area */}
      <AnimatePresence mode="wait">
        {viewMode === 'kanban' ? (
          /* KANBAN GRID VIEW */
          <motion.div
            key="kanban"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            id="kanban_columns"
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {columns.map((col) => {
              const columnTasks = sortedTasks.filter((t) => t.status === col.id);

              return (
                <div
                  key={col.id}
                  className={`p-4 rounded-2xl border border-slate-200 flex flex-col max-h-[70vh] ${col.bg}`}
                >
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4 shrink-0">
                    <span className={`text-xs font-bold tracking-wider uppercase flex items-center ${col.color}`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-current mr-2" />
                      {col.title}
                    </span>
                    <span className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[10px] text-slate-500 font-bold">
                      {columnTasks.length}
                    </span>
                  </div>

                  {/* Tasks list */}
                  <div className="space-y-4 overflow-y-auto pr-1 flex-1">
                    {columnTasks.length === 0 ? (
                      <div className="h-28 border border-dashed border-slate-200 bg-white/50 rounded-xl flex flex-col justify-center items-center text-center p-4">
                        <Info className="w-4 h-4 text-slate-400 mb-1" />
                        <span className="text-[10px] text-slate-450 font-semibold">No tasks here</span>
                      </div>
                    ) : (
                      columnTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onEdit={onEdit}
                          onDelete={onDelete}
                          onStatusChange={onStatusChange}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </motion.div>
        ) : (
          /* TABLE LIST VIEW */
          <motion.div
            key="list"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            id="list_table_container"
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden overflow-x-auto shadow-sm"
          >
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-4 px-5">Status</th>
                  <th className="py-4 px-4">Task Details</th>
                  <th className="py-4 px-4 text-center">Category</th>
                  <th className="py-4 px-4 text-center">Priority</th>
                  <th className="py-4 px-4 text-right">Due Date</th>
                  <th className="py-4 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {sortedTasks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-450 font-semibold">
                      <div className="flex flex-col items-center justify-center">
                        <HelpCircle className="w-6 h-6 text-slate-400 mb-2" />
                        <span className="text-xs">No specifications match current query filters.</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  sortedTasks.map((task) => {
                    const isOverdue = task.status !== 'completed' && new Date(task.dueDate) < new Date(new Date().setHours(0,0,0,0));
                    const isCompleted = task.status === 'completed';

                    return (
                      <tr
                        key={task.id}
                        className="hover:bg-slate-50/50 transition-colors group"
                      >
                        {/* Status Checkbox */}
                        <td className="py-4 px-5 align-middle">
                          <button
                            type="button"
                            onClick={() => onStatusChange(task.id, isCompleted ? 'todo' : 'completed')}
                            className="focus:outline-none transition-transform hover:scale-105 cursor-pointer text-slate-450 hover:text-indigo-600"
                          >
                            {isCompleted ? (
                              <CheckCircle2 className="w-5 h-5 text-indigo-600" />
                            ) : (
                              <Circle className="w-5 h-5 text-slate-300" />
                            )}
                          </button>
                        </td>

                        {/* Title & Description */}
                        <td className="py-4 px-4 max-w-sm align-middle">
                          <div className="font-bold text-slate-800 tracking-tight leading-snug">
                            <span className={isCompleted ? 'line-through text-slate-400 font-medium' : ''}>
                              {task.title}
                            </span>
                          </div>
                          {task.description && (
                            <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1 leading-relaxed font-medium">
                              {task.description}
                            </div>
                          )}
                        </td>

                        {/* Category tag */}
                        <td className="py-4 px-4 text-center align-middle">
                          <span className="inline-flex items-center text-[10px] px-2 py-0.5 bg-slate-50 border border-slate-150 rounded-full text-slate-600 font-semibold">
                            <span className="mr-1">
                              {task.category === 'work' && '💼'}
                              {task.category === 'personal' && '🏠'}
                              {task.category === 'shopping' && '🛒'}
                              {task.category === 'health' && '❤️'}
                              {task.category === 'other' && '✨'}
                            </span>
                            <span className="capitalize">{task.category}</span>
                          </span>
                        </td>

                        {/* Priority level */}
                        <td className="py-4 px-4 text-center align-middle">
                          <span
                            className={`inline-block text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 border rounded-md ${
                              task.priority === 'high'
                                ? 'text-rose-700 bg-rose-50 border-rose-100'
                                : task.priority === 'medium'
                                ? 'text-amber-700 bg-amber-50 border-amber-100'
                                : 'text-sky-700 bg-sky-50 border-sky-100'
                            }`}
                          >
                            {task.priority}
                          </span>
                        </td>

                        {/* Due Date */}
                        <td className="py-4 px-4 text-right align-middle text-[11px] font-semibold">
                          <span className={isOverdue ? 'text-rose-600 font-bold' : 'text-slate-500'}>
                            {new Date(task.dueDate).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                        </td>

                        {/* Action buttons */}
                        <td className="py-4 px-5 text-right align-middle">
                          <div className="flex items-center justify-end space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => onEdit(task)}
                              className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-850 rounded-lg transition-colors cursor-pointer"
                              title="Edit specifications"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete(task.id)}
                              className="p-1.5 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                              title="Delete task"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
