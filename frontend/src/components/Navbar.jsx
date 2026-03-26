import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FiLogOut, FiCheckSquare } from "react-icons/fi";

export default function Navbar() {
  const { user, signOut } = useAuth();

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-indigo-600">
            <FiCheckSquare className="text-2xl" />
            TaskFlow
          </Link>

          {user && (
            <div className="flex items-center gap-4">
              <span className="hidden sm:block text-sm text-gray-600">
                {user.email}
              </span>
              <button
                onClick={signOut}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-500 transition-colors cursor-pointer"
              >
                <FiLogOut />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
