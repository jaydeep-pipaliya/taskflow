import { useState, useEffect } from "react";
import { taskApi } from "../services/api";
import TaskCard from "../components/TaskCard";
import TaskModal from "../components/TaskModal";
import Navbar from "../components/Navbar";
import { FiPlus, FiSearch, FiFilter, FiInbox } from "react-icons/fi";
import toast from "react-hot-toast";

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await taskApi.getAll();
      setTasks(res.data);
    } catch (err) {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (formData) => {
    try {
      if (editingTask) {
        const res = await taskApi.update(editingTask.taskId, formData);
        setTasks(tasks.map((t) => (t.taskId === editingTask.taskId ? res.data : t)));
        toast.success("Task updated");
      } else {
        const res = await taskApi.create(formData);
        setTasks([res.data, ...tasks]);
        toast.success("Task created");
      }
      setModalOpen(false);
      setEditingTask(null);
    } catch (err) {
      toast.error("Failed to save task");
    }
  };

  const handleDelete = async (taskId) => {
    if (!confirm("Delete this task?")) return;
    try {
      await taskApi.delete(taskId);
      setTasks(tasks.filter((t) => t.taskId !== taskId));
      toast.success("Task deleted");
    } catch (err) {
      toast.error("Failed to delete task");
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      const res = await taskApi.update(taskId, { status });
      setTasks(tasks.map((t) => (t.taskId === taskId ? res.data : t)));
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const filtered = tasks
    .filter((t) => filter === "all" || t.status === filter)
    .filter(
      (t) =>
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.description?.toLowerCase().includes(search.toLowerCase())
    );

  const counts = {
    all: tasks.length,
    todo: tasks.filter((t) => t.status === "todo").length,
    "in-progress": tasks.filter((t) => t.status === "in-progress").length,
    done: tasks.filter((t) => t.status === "done").length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              My Tasks
            </h1>
            <p className="text-gray-500 mt-1">
              {counts.all} total, {counts.done} completed
            </p>
          </div>
          <button
            onClick={() => {
              setEditingTask(null);
              setModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors cursor-pointer"
          >
            <FiPlus />
            New Task
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "All", key: "all", color: "bg-gray-50 border-gray-200" },
            { label: "To Do", key: "todo", color: "bg-orange-50 border-orange-200" },
            { label: "In Progress", key: "in-progress", color: "bg-blue-50 border-blue-200" },
            { label: "Done", key: "done", color: "bg-emerald-50 border-emerald-200" },
          ].map((s) => (
            <button
              key={s.key}
              onClick={() => setFilter(s.key)}
              className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                filter === s.key
                  ? "ring-2 ring-indigo-500 " + s.color
                  : s.color + " hover:shadow-sm"
              }`}
            >
              <p className="text-sm text-gray-500">{s.label}</p>
              <p className="text-2xl font-bold text-gray-900">{counts[s.key]}</p>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            placeholder="Search tasks..."
          />
        </div>

        {/* Task Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <FiInbox className="mx-auto text-4xl text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg">
              {tasks.length === 0
                ? "No tasks yet. Create your first one!"
                : "No tasks match your filter."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((task) => (
              <TaskCard
                key={task.taskId}
                task={task}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}
      </main>

      {modalOpen && (
        <TaskModal
          task={editingTask}
          onSave={handleSave}
          onClose={() => {
            setModalOpen(false);
            setEditingTask(null);
          }}
        />
      )}
    </div>
  );
}
