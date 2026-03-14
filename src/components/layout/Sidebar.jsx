import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, LayoutDashboard, FileText, Bell, Users, BarChart2, ClipboardList, X } from 'lucide-react';

const MENU = {
  worker: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/worker/dashboard' },
    { label: 'My Reports', icon: FileText, path: '/worker/reports' },
    { label: 'Notifications', icon: Bell, path: '/notifications' },
  ],
  supervisor: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/supervisor/dashboard' },
    { label: 'Team Reports', icon: FileText, path: '/supervisor/reports' },
    { label: 'Notifications', icon: Bell, path: '/notifications' },
  ],
  safety_officer: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/safety-officer/dashboard' },
    { label: 'Assigned Cases', icon: ClipboardList, path: '/safety-officer/cases' },
    { label: 'Notifications', icon: Bell, path: '/notifications' },
  ],
  management: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/management/dashboard' },
    { label: 'All Incidents', icon: FileText, path: '/management/incidents' },
    { label: 'Analytics', icon: BarChart2, path: '/management/analytics' },
    { label: 'Reports', icon: ClipboardList, path: '/management/reports' },
  ],
};

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const menuItems = MENU[user?.role] || [];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={onClose} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 z-30
        transform transition-transform duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <ShieldCheck size={20} className="text-white" />
            </div>
            <span className="font-bold text-gray-800">HSE System</span>
          </div>
          <button onClick={onClose} className="lg:hidden p-1 rounded hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>

        {/* Menu */}
        <nav className="p-3 flex flex-col gap-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-100'}
              `}
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;