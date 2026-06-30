import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { StatsBar } from './components/StatsBar';
import { TrackingTable } from './components/TrackingTable';
import { IntakeModal } from './components/IntakeModal';
import { TestMailModal } from './components/TestMailModal';
import { AppsScriptModal } from './components/AppsScriptModal';
import { CurrentUserRole, UserContext } from './types';
import { DispatchRequest } from '../server';

export interface ConfigData {
  managers: { name: string; email: string }[];
  employees: { name: string; email: string }[];
}

export default function App() {
  const [requests, setRequests] = useState<DispatchRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);

  // Dynamic configuration list for managers and employees
  const [config, setConfig] = useState<ConfigData>({
    managers: [],
    employees: []
  });
  
  // User simulation mode
  const [userContext, setUserContext] = useState<UserContext>({
    role: 'Admin',
    name: 'Vishal Kumar',
    email: 'vishal.kumar@elets.co.in'
  });

  // Modal active state
  const [isIntakeOpen, setIsIntakeOpen] = useState(false);
  const [isAppsScriptOpen, setIsAppsScriptOpen] = useState(false);
  const [selectedForTestMail, setSelectedForTestMail] = useState<DispatchRequest | null>(null);

  // Toast notification state
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'info' | 'warn' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'info' | 'warn' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast(prev => prev?.msg === msg ? null : prev);
    }, 4500);
  };

  // Fetch Requests
  const fetchRequests = async (showLoadingIndicator = true) => {
    try {
      if (showLoadingIndicator) setLoading(true);
      const res = await fetch('/api/requests');
      if (res.ok) {
        const data = await res.json();
        setRequests(data);
      }
    } catch (err) {
      console.error('Fetch requests error:', err);
    } finally {
      if (showLoadingIndicator) setLoading(false);
    }
  };

  // Fetch dynamic managers and employees list
  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/config');
      if (res.ok) {
        const data = await res.json();
        setConfig(data);
      }
    } catch (err) {
      console.error('Fetch config error:', err);
    }
  };

  // Save new config
  const handleSaveConfig = async (newConfig: ConfigData) => {
    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newConfig)
      });
      if (res.ok) {
        const data = await res.json();
        setConfig(data.config);
        showToast('Persistent settings updated successfully!', 'success');
      } else {
        throw new Error('Failed to update config');
      }
    } catch (err) {
      console.error('Save config error:', err);
      showToast('Failed to save settings', 'warn');
    }
  };

  useEffect(() => {
    fetchRequests();
    fetchConfig();
  }, []);

  // Handle auto-refresh interval (every 60 seconds)
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchRequests(false); // poll silently without full loading spinner
    }, 60000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  // Submit new request
  const handleCreateRequest = async (formData: {
    senderName: string;
    senderEmail: string;
    manager: string;
    projectName: string;
    comments: string;
    mailerHtmlLink: string;
    recipientDataLink: string;
  }) => {
    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Submission failed');
    }

    const newReq = await res.json();
    setRequests(prev => [newReq, ...prev]);
    showToast(`Campaign request "${formData.projectName}" logged and team notified!`);
  };

  // Trigger test mail simulation
  const handleTriggerTestMail = async (id: string) => {
    setLoadingId(id);
    try {
      const res = await fetch(`/api/requests/${id}/test-mail`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to simulate test mail');
      
      const { request } = await res.json();
      setRequests(prev => prev.map(r => r.id === id ? request : r));
      showToast(`Test mailer dispatched to ${request.senderEmail}. Admin Response Time recorded.`);
    } catch (err: any) {
      showToast(err.message, 'warn');
      throw err;
    } finally {
      setLoadingId(null);
    }
  };

  // Update campaign status
  const handleStatusChange = async (id: string, newStatus: DispatchRequest['status']) => {
    setLoadingId(id);
    try {
      const res = await fetch(`/api/requests/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (!res.ok) throw new Error('Failed to update status');
      const updated = await res.json();

      setRequests(prev => prev.map(r => r.id === id ? updated : r));

      if (newStatus === 'Approved') {
        showToast(`🎉 Campaign Approved! Approval turnaround time recorded and admin vishal.kumar@elets.co.in notified.`);
      } else if (newStatus === 'Rejected') {
        showToast(`⚠️ Campaign marked as Rejected. Turnaround delay recorded and team notified to revise.`, 'warn');
      } else if (newStatus === 'Completed') {
        showToast(`✅ Campaign marked as COMPLETED. Dispatched to users and moved to the Completed tab!`);
      } else {
        showToast(`Status updated to ${newStatus}`);
      }
    } catch (err: any) {
      showToast('Error updating campaign status', 'warn');
    } finally {
      setLoadingId(null);
    }
  };

  const handleRoleChange = (role: CurrentUserRole, name: string, email: string) => {
    setUserContext({ role, name, email });
    showToast(`Switched simulator view to ${role} (${name})`, 'info');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-800 antialiased selection:bg-blue-600 selection:text-white">
      
      {/* Toast Popover */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 fade-in duration-200">
          <div className={`px-5 py-3.5 rounded-xl shadow-xl border flex items-center gap-3 text-xs font-bold ${
            toast.type === 'warn'
              ? 'bg-amber-950 border-amber-700 text-amber-200'
              : toast.type === 'info'
              ? 'bg-slate-900 border-slate-700 text-blue-300'
              : 'bg-emerald-900 border-emerald-700 text-white'
          }`}>
            <span>{toast.msg}</span>
          </div>
        </div>
      )}

      {/* Navbar */}
      <Navbar
        userContext={userContext}
        onRoleChange={handleRoleChange}
        onOpenIntake={() => setIsIntakeOpen(true)}
        onOpenAppsScript={() => setIsAppsScriptOpen(true)}
        onRefresh={() => fetchRequests(true)}
        loading={loading}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={() => setAutoRefresh(prev => !prev)}
        config={config}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Title & Introduction */}
        <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Campaign Intake &amp; Dispatch Tracker
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Centralized web portal &amp; Google Sheets intake layer for logging campaign reviews, test-mail notifications, and approval turnaround metrics.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="bg-white border border-slate-200 shadow-xs px-3 py-1.5 rounded-lg text-slate-600 font-medium">
              🏢 Org: <strong className="text-slate-900">Elets Technomedia</strong>
            </span>
            <span className="bg-blue-50 border border-blue-200 shadow-xs px-3 py-1.5 rounded-lg text-blue-700 font-semibold">
              📊 Backend: <strong className="text-blue-900">Sheets / JSON API</strong>
            </span>
          </div>
        </div>

        {/* Stats Summary Bar */}
        <StatsBar requests={requests} />

        {/* Core Requests Table */}
        <TrackingTable
          requests={requests}
          onTriggerTestMail={(req) => setSelectedForTestMail(req)}
          onStatusChange={handleStatusChange}
          loadingId={loadingId}
          config={config}
        />

      </main>

      {/* Modals */}
      <IntakeModal
        isOpen={isIntakeOpen}
        onClose={() => setIsIntakeOpen(false)}
        onSubmit={handleCreateRequest}
        userContext={userContext}
        config={config}
      />

      <TestMailModal
        request={selectedForTestMail}
        onClose={() => setSelectedForTestMail(null)}
        onConfirmSend={handleTriggerTestMail}
      />

      <AppsScriptModal
        isOpen={isAppsScriptOpen}
        onClose={() => setIsAppsScriptOpen(false)}
        requests={requests}
        config={config}
        onSaveConfig={handleSaveConfig}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Elets Technomedia Pvt Ltd. All rights reserved.</p>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Intake &amp; Tracking Portal</span>
            <span>•</span>
            <span>Admin Target: vishal.kumar@elets.co.in</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
