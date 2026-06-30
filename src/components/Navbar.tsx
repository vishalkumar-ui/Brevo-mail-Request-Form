import React from 'react';
import { Mail, Plus, FileSpreadsheet, ShieldCheck, User, RefreshCw } from 'lucide-react';
import { CurrentUserRole, UserContext } from '../types';

interface NavbarProps {
  userContext: UserContext;
  onRoleChange: (role: CurrentUserRole, name: string, email: string) => void;
  onOpenIntake: () => void;
  onOpenAppsScript: () => void;
  onRefresh: () => void;
  loading: boolean;
  autoRefresh: boolean;
  onToggleAutoRefresh: () => void;
  config: {
    managers: { name: string; email: string }[];
    employees: { name: string; email: string }[];
  };
}

export const Navbar: React.FC<NavbarProps> = ({
  userContext,
  onRoleChange,
  onOpenIntake,
  onOpenAppsScript,
  onRefresh,
  loading,
  autoRefresh,
  onToggleAutoRefresh,
  config
}) => {
  const managersList = config.managers && config.managers.length > 0
    ? config.managers
    : [
        { name: 'Danish', email: 'danish@elets.co.in' },
        { name: 'Shivam', email: 'shivam@elets.co.in' },
        { name: 'Ashif', email: 'ashif@elets.co.in' },
        { name: 'Anurag', email: 'anurag@elets.co.in' },
        { name: 'Krishna Singh', email: 'krishna.singh@elets.co.in' }
      ];

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand & App Title */}
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg shadow-inner flex items-center justify-center">
              <Mail className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                  Elets Technomedia
                </span>
                <span className="bg-blue-900/80 text-blue-300 text-[10px] px-2 py-0.5 rounded font-mono font-medium border border-blue-700/50">
                  B2B CAMPAIGNS
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">Mail Campaign Intake & Dispatch Tracker</p>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center space-x-3">
            
            {/* Auto-Refresh Toggle Switch */}
            <div className="hidden lg:flex items-center space-x-2 bg-slate-800 border border-slate-700/80 rounded-lg px-2.5 py-1 text-[11px] text-slate-300 font-medium">
              <span>Auto-refresh (60s)</span>
              <button
                onClick={onToggleAutoRefresh}
                title="Toggle automatic data polling every 60s"
                className={`relative inline-flex h-4.5 w-8 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                  autoRefresh ? 'bg-blue-600' : 'bg-slate-600'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    autoRefresh ? 'translate-x-3.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Refresh */}
            <button
              onClick={onRefresh}
              disabled={loading}
              title="Refresh Live Data"
              className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {/* Role Simulator Switcher */}
            <div className="hidden md:flex items-center bg-slate-800/90 border border-slate-700 rounded-lg p-1 text-xs">
              <span className="text-slate-400 px-2 flex items-center gap-1 font-medium">
                <User className="w-3.5 h-3.5" />
                Simulate:
              </span>
              
              {/* Requester */}
              <button
                onClick={() => onRoleChange('Requester', 'Rohit Sharma', 'rohit.sharma@elets.co.in')}
                className={`px-2.5 py-1 rounded font-medium transition ${
                  userContext.role === 'Requester'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Requester
              </button>

              {/* Manager Dropdown / Quick */}
              <select
                value={userContext.role === 'Manager' ? userContext.name : ''}
                onChange={(e) => {
                  if (e.target.value) {
                    const matched = managersList.find(m => m.name === e.target.value);
                    const email = matched ? matched.email : `${e.target.value.toLowerCase().replace(/\s+/g, '.')}@elets.co.in`;
                    onRoleChange('Manager', e.target.value, email);
                  }
                }}
                className={`ml-1 bg-transparent px-2 py-1 rounded font-medium focus:outline-none cursor-pointer ${
                  userContext.role === 'Manager'
                    ? 'bg-blue-600 text-white font-bold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <option value="" className="bg-slate-900 text-slate-400">Select Manager...</option>
                {managersList.map(m => (
                  <option key={m.name} value={m.name} className="bg-slate-900 text-white">{m.name} (Mgr)</option>
                ))}
              </select>

              {/* Admin */}
              <button
                onClick={() => onRoleChange('Admin', 'Vishal Kumar', 'vishal.kumar@elets.co.in')}
                className={`ml-1 px-2.5 py-1 rounded font-medium flex items-center gap-1 transition ${
                  userContext.role === 'Admin'
                    ? 'bg-amber-600 text-white shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </button>
            </div>

            {/* Google Sheets & Apps Script Bridge */}
            <button
              onClick={onOpenAppsScript}
              className="flex items-center space-x-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium transition shadow-sm"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span className="hidden sm:inline">Sheets / Code.gs</span>
            </button>

            {/* New Dispatch Request Button */}
            <button
              onClick={onOpenIntake}
              className="flex items-center space-x-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold transition shadow"
            >
              <Plus className="w-4 h-4" />
              <span>New Request</span>
            </button>

          </div>

        </div>
      </div>
      
      {/* Current Active Banner for mobile / clear role indicator */}
      <div className="bg-slate-950 px-4 py-1.5 text-[11px] border-t border-slate-800/80 flex items-center justify-between text-slate-400">
        <div className="flex items-center gap-2 max-w-7xl mx-auto w-full justify-between sm:justify-start sm:gap-6">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Mode: <strong className="text-white">{userContext.role} View</strong> ({userContext.name} — {userContext.email})
          </span>
          <span className="hidden sm:inline text-slate-500">
            • Admin Email: <code className="text-slate-300">vishal.kumar@elets.co.in</code>
          </span>
        </div>
      </div>
    </header>
  );
};
