import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.tsx';
import { 
  LayoutDashboard, 
  Briefcase, 
  CheckSquare, 
  Users, 
  LogOut, 
  Menu, 
  X, 
  Bell,
  User as UserIcon
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Set initial state on mount and handle viewport resizing dynamically
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    handleResize(); // Call on mount to set initial responsive state
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Projects', path: '/projects', icon: Briefcase },
    { name: 'My Tasks', path: '/tasks', icon: CheckSquare },
    { name: 'Profile', path: '/profile', icon: UserIcon },
    ...(user?.role === 'admin' ? [{ name: 'Team', path: '/users', icon: Users }] : []),
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-neutral-50 text-neutral-900 font-sans overflow-hidden">
      {/* Backdrop overlay for smaller viewports when sidebar is open */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="fixed lg:static inset-y-0 left-0 bg-white border-r border-neutral-200 overflow-hidden flex flex-col hide-scrollbar z-50 h-full shadow-2xl lg:shadow-none"
          >
            <div className="p-6 flex items-center justify-between gap-3 border-b border-neutral-100 lg:border-none">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rotate-45" />
                </div>
                <span className="font-bold text-xl tracking-tight">TeamTask</span>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)} 
                className="lg:hidden p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-500 hover:text-black"
                aria-label="Close sidebar"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-1 bg-[#0a0a0a] text-white font-sans pr-[80px]">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => {
                    if (window.innerWidth < 1024) {
                      setIsSidebarOpen(false);
                    }
                  }}
                  className={({ isActive }) => cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    isActive 
                      ? "bg-neutral-800 text-white shadow-lg shadow-black/20" 
                      : "text-neutral-400 hover:bg-neutral-800 hover:text-white"
                  )}
                >
                  <item.icon size={20} />
                  {item.name}
                </NavLink>
              ))}
            </nav>

            <div className="p-4 border-t border-neutral-200 bg-white">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut size={20} />
                Logout
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <header className="h-16 bg-white border-b border-neutral-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2 sm:gap-4 overflow-hidden">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-neutral-100 rounded-lg transition-colors text-neutral-600 hover:text-black"
              aria-label="Toggle sidebar"
            >
              <Menu size={20} />
            </button>
            <div className="h-8 w-px bg-neutral-200 mx-1 hidden sm:block" />
            <NavLink to="/profile" className="flex items-center gap-3 pr-2 group max-w-[150px] sm:max-w-none">
              <div className="w-9 h-9 bg-neutral-100 border border-neutral-200 rounded-full flex items-center justify-center text-neutral-600 group-hover:border-black transition-colors shrink-0">
                <UserIcon size={20} />
              </div>
              <div className="text-left hidden xs:block truncate">
                <p className="text-sm font-semibold group-hover:text-black transition-colors truncate">{user?.username}</p>
                <p className="text-xs text-neutral-500 capitalize">{user?.role}</p>
              </div>
            </NavLink>
            <div className="h-8 w-px bg-neutral-200 mx-1 hidden md:block" />
            <h1 className="text-xs sm:text-sm font-medium text-neutral-500 uppercase tracking-widest truncate hidden md:block">
              {navItems.find(item => item.path === window.location.pathname)?.name || 'Team Task Manager'}
            </h1>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <button className="p-2 text-neutral-500 hover:bg-neutral-100 rounded-lg relative transition-colors">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
            </button>
            <div className="w-px h-6 bg-neutral-200" />
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 border border-neutral-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600 rounded-xl text-neutral-600 text-xs font-black uppercase tracking-widest transition-all"
              title="Logout from TeamTask"
              id="header-logout-btn"
            >
              <LogOut size={16} />
              <span className="hidden xs:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-10 h-full backdrop-blur-sm">
          <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8 pb-12">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
