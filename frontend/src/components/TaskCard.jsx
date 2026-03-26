import { FiEdit2, FiTrash2, FiCalendar } from "react-icons/fi";

const priorityColors = {
  low: "bg-green-100 text-green-700",
  medium: "bg-yellow-100 text-yellow-700",
  high: "bg-red-100 text-red-700",
};

const statusColors = {
  todo: "bg-gray-100 text-gray-700",
  "in-progress": "bg-blue-100 text-blue-700",
  done: "bg-emerald-100 text-emerald-700",
};

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-semibold text-gray-900 text-lg leading-tight">
          {task.title}
        </h3>
        <div className="flex gap-1 ml-2 shrink-0">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
          >
            <FiEdit2 size={16} />
          </button>
          <button
            onClick={() => onDelete(task.taskId)}
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
          >
            <FiTrash2 size={16} />
          </button>
        </div>
      </div>

      {task.description && (
        <p className="text-gray-500 text-sm mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      <div className="flex flex-wrap gap-2 items-center">
        <select
          value={task.status}
          onChange={(e) => onStatusChange(task.taskId, e.target.value)}
          className={`text-xs font-medium px-2.5 py-1 rounded-full border-0 cursor-pointer ${statusColors[task.status] || statusColors.todo}`}
        >
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        <span
          className={`text-xs font-medium px-2.5 py-1 rounded-full ${priorityColors[task.priority] || priorityColors.medium}`}
        >
          {task.priority}
        </span>

        {task.dueDate && (
          <span className="text-xs text-gray-400 flex items-center gap-1 ml-auto">
            <FiCalendar size={12} />
            {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
      </div>
    </div>
  );
}
