import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  Building2,
  Tags,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLE_LINKS = {
  citizen: [
    { to: '/citizen/dashboard', label: 'My Complaints', icon: LayoutDashboard },
    { to: '/citizen/submit', label: 'Submit Complaint', icon: PlusCircle },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Analytics Overview', icon: LayoutDashboard },
    { to: '/admin/complaints', label: 'All Complaints', icon: ClipboardList },
    { to: '/admin/departments', label: 'Departments', icon: Building2 },
    { to: '/admin/categories', label: 'Categories', icon: Tags },
    { to: '/admin/users', label: 'Users & Officers', icon: Users },
  ],
  officer: [
    { to: '/officer/dashboard', label: 'Assigned Work', icon: LayoutDashboard },
  ],
};

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const links = ROLE_LINKS[user?.role] || [];

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="mb-4 flex items-center justify-between px-2 lg:hidden">
          <span className="text-sm font-semibold uppercase tracking-wider text-slate-400">
            Navigation
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-5 rounded-xl bg-slate-50 p-3 border border-slate-200">
          <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
          <p className="truncate text-xs text-slate-500">{user?.email}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-indigo-700">
              {user?.role}
            </span>
            {user?.department?.name && (
              <span className="rounded bg-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                {user.department.name}
              </span>
            )}
          </div>
        </div>

        <nav className="space-y-1">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <p className="px-2 text-xs text-slate-400">
        Smart Complaint Management System
      </p>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onClose}
          />
          <aside className="relative z-50 w-64 bg-white shadow-xl">{navContent}</aside>
        </div>
      )}
    </>
  );
}
