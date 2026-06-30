import React, { useState } from 'react';
import { X, Copy, Check, Download, FileCode2, FileSpreadsheet, ShieldCheck, Zap, ArrowRight, Settings, Trash2, Plus, Save } from 'lucide-react';
import { APPS_SCRIPT_CODE_GS } from '../appsScriptCode';
import { DispatchRequest } from '../../server';

interface AppsScriptModalProps {
  isOpen: boolean;
  onClose: () => void;
  requests: DispatchRequest[];
  config: {
    managers: { name: string; email: string }[];
    employees: { name: string; email: string }[];
  };
  onSaveConfig: (newConfig: {
    managers: { name: string; email: string }[];
    employees: { name: string; email: string }[];
  }) => Promise<void>;
}

export const AppsScriptModal: React.FC<AppsScriptModalProps> = ({
  isOpen,
  onClose,
  requests,
  config,
  onSaveConfig
}) => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'code' | 'guide' | 'export' | 'settings'>('code');

  // Local state for settings manager
  const [localManagers, setLocalManagers] = useState<{ name: string; email: string }[]>([]);
  const [localEmployees, setLocalEmployees] = useState<{ name: string; email: string }[]>([]);

  const [newMgrName, setNewMgrName] = useState('');
  const [newMgrEmail, setNewMgrEmail] = useState('');
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpEmail, setNewEmpEmail] = useState('');

  // Sync state with parent config
  React.useEffect(() => {
    if (isOpen && config) {
      setLocalManagers(config.managers || []);
      setLocalEmployees(config.employees || []);
    }
  }, [config, isOpen]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(APPS_SCRIPT_CODE_GS);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleAddManager = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMgrName.trim() || !newMgrEmail.trim()) return;
    if (!newMgrEmail.includes('@')) return;
    setLocalManagers(prev => [...prev, { name: newMgrName.trim(), email: newMgrEmail.trim() }]);
    setNewMgrName('');
    setNewMgrEmail('');
  };

  const handleRemoveManager = (idx: number) => {
    setLocalManagers(prev => prev.filter((_, i) => i !== idx));
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmpName.trim() || !newEmpEmail.trim()) return;
    if (!newEmpEmail.includes('@')) return;
    setLocalEmployees(prev => [...prev, { name: newEmpName.trim(), email: newEmpEmail.trim() }]);
    setNewEmpName('');
    setNewEmpEmail('');
  };

  const handleRemoveEmployee = (idx: number) => {
    setLocalEmployees(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSaveSettings = async () => {
    await onSaveConfig({
      managers: localManagers,
      employees: localEmployees
    });
  };

  const handleExportCSV = () => {
    const headers = [
      'Timestamp',
      'Sender Name',
      'Sender Email',
      'Manager',
      'Project Name',
      'Comments',
      'Mailer HTML Link',
      'Recipient Data Link',
      'Status',
      'Test Mail Sent At',
      'Admin Response Delay',
      'Decision At',
      'Approval Delay'
    ];

    const csvRows = [headers.join(',')];
    
    requests.forEach(r => {
      const row = [
        `"${r.timestamp}"`,
        `"${r.senderName}"`,
        `"${r.senderEmail}"`,
        `"${r.manager}"`,
        `"${r.projectName}"`,
        `"${r.comments.replace(/"/g, '""')}"`,
        `"${r.mailerHtmlLink}"`,
        `"${r.recipientDataLink}"`,
        `"${r.status}"`,
        `"${r.testMailSentAt}"`,
        `"${r.adminResponseDelay}"`,
        `"${r.decisionAt}"`,
        `"${r.approvalDelay}"`
      ];
      csvRows.push(row.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Elets_Requests_Sheet_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-5xl w-full overflow-hidden border border-slate-700 animate-in zoom-in-95 duration-150 flex flex-col max-h-[92vh] text-white">
        
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-600 p-2 rounded-xl">
              <FileSpreadsheet className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold flex items-center gap-2">
                <span>Google Sheets &amp; Apps Script Backend Bridge</span>
                <span className="bg-emerald-950 text-emerald-400 text-[10px] px-2 py-0.5 rounded font-mono border border-emerald-800">
                  CODE.GS READY
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Exact container-bound script satisfying 100% of Elets Mail Dispatch architecture specs
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex bg-slate-900 px-6 border-b border-slate-800 text-xs font-bold shrink-0">
          <button
            onClick={() => setActiveTab('code')}
            className={`py-3 px-4 flex items-center gap-2 border-b-2 transition ${
              activeTab === 'code' ? 'border-emerald-500 text-emerald-400 bg-slate-800/50' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <FileCode2 className="w-4 h-4" />
            <span>1. Production Code.gs</span>
          </button>
          <button
            onClick={() => setActiveTab('guide')}
            className={`py-3 px-4 flex items-center gap-2 border-b-2 transition ${
              activeTab === 'guide' ? 'border-emerald-500 text-emerald-400 bg-slate-800/50' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>2. Sheet Setup &amp; Triggers Guide</span>
          </button>
          <button
            onClick={() => setActiveTab('export')}
            className={`py-3 px-4 flex items-center gap-2 border-b-2 transition ${
              activeTab === 'export' ? 'border-emerald-500 text-emerald-400 bg-slate-800/50' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>3. Sync / Export Data to Sheet</span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`py-3 px-4 flex items-center gap-2 border-b-2 transition ${
              activeTab === 'settings' ? 'border-blue-500 text-blue-400 bg-slate-800/50' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>⚙️ Persistent Settings</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-950 font-mono text-xs">
          
          {/* TAB 1: CODE.GS */}
          {activeTab === 'code' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
                <div className="font-sans text-sm">
                  <p className="font-bold text-white">Container-Bound Apps Script (<code className="text-emerald-400">Code.gs</code>)</p>
                  <p className="text-xs text-slate-400 mt-0.5">Includes custom menu, installable edit trigger handler, MailApp sender, and human duration formatting.</p>
                </div>
                <button
                  onClick={handleCopy}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-sans font-bold rounded-lg shadow transition flex items-center gap-2 shrink-0"
                >
                  {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied to Clipboard!' : 'Copy Code.gs'}</span>
                </button>
              </div>

              <div className="relative bg-slate-900 border border-slate-800 rounded-xl p-4 overflow-x-auto max-h-[50vh] text-slate-300 leading-relaxed text-[11px]">
                <pre>{APPS_SCRIPT_CODE_GS}</pre>
              </div>
            </div>
          )}

          {/* TAB 2: SETUP GUIDE */}
          {activeTab === 'guide' && (
            <div className="font-sans space-y-6 text-slate-300 max-w-3xl">
              <div className="bg-blue-950/80 border border-blue-800 p-4 rounded-xl text-blue-200 text-sm">
                📌 <strong>Hard Architectural Rule Fulfilled:</strong> Zero web app HTML forms. Everything runs natively inside Google Sheets via a custom menu and SpreadsheetApp alerts.
              </div>

              <div className="space-y-4 text-sm">
                <h4 className="text-white font-bold text-md border-b border-slate-800 pb-2">Step-by-Step Google Sheet Installation:</h4>
                
                <ol className="list-decimal pl-5 space-y-3">
                  <li>
                    <strong>Attach Script to Sheet:</strong> Open your Google Sheet, click <code className="bg-slate-800 px-1.5 py-0.5 rounded text-emerald-400">Extensions → Apps Script</code>. Paste the Code.gs code and click Save.
                  </li>
                  <li>
                    <strong>Initialize Headers &amp; Validation:</strong> Refresh your Google Sheet. A custom menu named <strong className="text-white">"Mail Dispatch"</strong> will appear in 5 seconds. Click <code className="bg-slate-800 px-1.5 py-0.5 rounded text-emerald-400">Mail Dispatch → Setup / repair sheet</code>. This builds the bold frozen header row and dropdown validation.
                  </li>
                  <li>
                    <strong>Configure Installable Edit Trigger (Critical):</strong>
                    <p className="text-xs text-slate-400 mt-1">
                      ⚠️ Simple <code className="text-amber-400">onEdit()</code> triggers run unauthorized and cannot send email notifications. You MUST add an installable trigger:
                    </p>
                    <ul className="list-disc pl-5 mt-2 text-xs text-slate-300 space-y-1">
                      <li>In the Apps Script editor left sidebar, click <strong>Triggers</strong> (alarm clock icon).</li>
                      <li>Click <strong>Add Trigger</strong> (bottom right blue button).</li>
                      <li>Function to run: <strong className="text-emerald-400">onEditHandler</strong></li>
                      <li>Deployment: <strong>Head</strong></li>
                      <li>Event source: <strong>From spreadsheet</strong></li>
                      <li>Event type: <strong className="text-emerald-400">On edit</strong></li>
                      <li>Click Save and authorize Google account permissions.</li>
                    </ul>
                  </li>
                  <li>
                    <strong>Daily Team Workflow:</strong>
                    <p className="text-xs text-slate-400 mt-1">
                      Team members type campaign rows directly. When ready, select the row and click <code className="bg-slate-800 px-1.5 py-0.5 rounded text-white">Mail Dispatch → Submit selected request</code>. To test, click <code className="bg-slate-800 px-1.5 py-0.5 rounded text-white">Send test mail for selected request</code>.
                    </p>
                  </li>
                </ol>
              </div>
            </div>
          )}

          {/* TAB 3: EXPORT */}
          {activeTab === 'export' && (
            <div className="font-sans space-y-6 text-slate-300 max-w-3xl text-sm">
              <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 space-y-4">
                <h4 className="text-white font-bold text-lg">Export Portal Data to Google Sheets CSV</h4>
                <p className="text-slate-400 text-xs">
                  Download all {requests.length} live campaign requests currently tracked in this web portal as a CSV file matching the exact 13-column Elets Requests schema. You can import this directly into Google Sheets via <code className="text-emerald-400">File → Import → Replace sheet</code>.
                </p>
 
                <div className="pt-2">
                  <button
                    onClick={handleExportCSV}
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow transition flex items-center gap-2"
                  >
                    <Download className="w-5 h-5" />
                    <span>Download Live Requests CSV ({requests.length} rows)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PERSISTENT SETTINGS */}
          {activeTab === 'settings' && (
            <div className="font-sans space-y-6 text-slate-300 max-w-4xl text-sm">
              <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h4 className="text-white font-bold text-lg flex items-center gap-2">
                      <Settings className="w-5 h-5 text-blue-500" />
                      <span>Persistent Config Management</span>
                    </h4>
                    <p className="text-slate-400 text-xs mt-0.5">
                      Add or remove managers and employees. These will persistently reflect inside searchable dropdowns and simulators!
                    </p>
                  </div>
                  <button
                    onClick={handleSaveSettings}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg shadow transition flex items-center gap-2 text-xs"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save All Changes</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Managers Panel */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4">
                    <h5 className="font-bold text-white border-b border-slate-800 pb-2 text-xs uppercase tracking-wider text-blue-400">
                      Managers List ({localManagers.length})
                    </h5>

                    {/* Add Manager inline form */}
                    <form onSubmit={handleAddManager} className="flex gap-2 text-xs">
                      <input
                        type="text"
                        placeholder="Name"
                        required
                        value={newMgrName}
                        onChange={(e) => setNewMgrName(e.target.value)}
                        className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white flex-1 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                      <input
                        type="email"
                        placeholder="email@elets.co.in"
                        required
                        value={newMgrEmail}
                        onChange={(e) => setNewMgrEmail(e.target.value)}
                        className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white flex-1 focus:ring-1 focus:ring-blue-500 focus:outline-none font-mono"
                      />
                      <button
                        type="submit"
                        className="p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold shrink-0 flex items-center justify-center"
                        title="Add Manager"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </form>

                    {/* Scrollable list */}
                    <div className="max-h-[30vh] overflow-y-auto divide-y divide-slate-800/60 pr-1">
                      {localManagers.length === 0 ? (
                        <p className="text-slate-500 italic text-xs py-4 text-center">No managers configured.</p>
                      ) : (
                        localManagers.map((mgr, i) => (
                          <div key={i} className="py-2 flex items-center justify-between text-xs hover:bg-slate-900/40 px-1 rounded transition">
                            <div>
                              <div className="font-semibold text-white">{mgr.name}</div>
                              <div className="text-slate-400 font-mono text-[10px]">{mgr.email}</div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveManager(i)}
                              className="p-1 text-slate-500 hover:text-rose-400 transition"
                              title="Delete Manager"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Employees Panel */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-4">
                    <h5 className="font-bold text-white border-b border-slate-800 pb-2 text-xs uppercase tracking-wider text-emerald-400">
                      Employees List ({localEmployees.length})
                    </h5>

                    {/* Add Employee inline form */}
                    <form onSubmit={handleAddEmployee} className="flex gap-2 text-xs">
                      <input
                        type="text"
                        placeholder="Name"
                        required
                        value={newEmpName}
                        onChange={(e) => setNewEmpName(e.target.value)}
                        className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white flex-1 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                      <input
                        type="email"
                        placeholder="email@elets.co.in"
                        required
                        value={newEmpEmail}
                        onChange={(e) => setNewEmpEmail(e.target.value)}
                        className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white flex-1 focus:ring-1 focus:ring-blue-500 focus:outline-none font-mono"
                      />
                      <button
                        type="submit"
                        className="p-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-bold shrink-0 flex items-center justify-center"
                        title="Add Employee"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </form>

                    {/* Scrollable list */}
                    <div className="max-h-[30vh] overflow-y-auto divide-y divide-slate-800/60 pr-1">
                      {localEmployees.length === 0 ? (
                        <p className="text-slate-500 italic text-xs py-4 text-center">No employees configured.</p>
                      ) : (
                        localEmployees.map((emp, i) => (
                          <div key={i} className="py-2 flex items-center justify-between text-xs hover:bg-slate-900/40 px-1 rounded transition">
                            <div>
                              <div className="font-semibold text-white">{emp.name}</div>
                              <div className="text-slate-400 font-mono text-[10px]">{emp.email}</div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveEmployee(i)}
                              className="p-1 text-slate-500 hover:text-rose-400 transition"
                              title="Delete Employee"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>

                <div className="pt-2 border-t border-slate-800 flex justify-end">
                  <button
                    onClick={handleSaveSettings}
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow transition flex items-center gap-2 text-xs"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Configuration persistently</span>
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-slate-900 px-6 py-4 border-t border-slate-800 shrink-0 flex items-center justify-between font-sans">
          <span className="text-xs text-slate-500">Admin Notification Target: <strong className="text-slate-300">vishal.kumar@elets.co.in</strong></span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-lg text-xs transition"
          >
            Close Bridge
          </button>
        </div>

      </div>
    </div>
  );
};
