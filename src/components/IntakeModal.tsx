import React, { useState, useEffect } from 'react';
import { X, Send, AlertCircle, Link, FileCode2, User, MessageSquare, AtSign, ShieldAlert } from 'lucide-react';
import Select from 'react-select';
import { SENDING_MAILBOXES, UserContext } from '../types';

interface IntakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: {
    senderName: string;
    senderEmail: string;
    campaignFromEmail: string;
    manager: string;
    projectName: string;
    comments: string;
    mailerHtmlLink: string;
    recipientDataLink: string;
  }) => Promise<void>;
  userContext: UserContext;
  config: {
    managers: { name: string; email: string }[];
    employees: { name: string; email: string }[];
  };
}

export const IntakeModal: React.FC<IntakeModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  userContext,
  config
}) => {
  const employeesList = config.employees && config.employees.length > 0
    ? config.employees
    : [
        { name: 'Rohit Sharma', email: 'rohit.sharma@elets.co.in' },
        { name: 'Priya Verma', email: 'priya.verma@elets.co.in' },
        { name: 'Suresh Menon', email: 'suresh.menon@elets.co.in' },
        { name: 'Vishal Kumar', email: 'vishal.kumar@elets.co.in' }
      ];

  const managersList = config.managers && config.managers.length > 0
    ? config.managers
    : [
        { name: 'Danish', email: 'danish@elets.co.in' },
        { name: 'Shivam', email: 'shivam@elets.co.in' },
        { name: 'Ashif', email: 'ashif@elets.co.in' },
        { name: 'Anurag', email: 'anurag@elets.co.in' },
        { name: 'Krishna Singh', email: 'krishna.singh@elets.co.in' }
      ];

  const [senderName, setSenderName] = useState(userContext.name || '');
  const [senderEmail, setSenderEmail] = useState(userContext.email || '');
  const [campaignFromEmail, setCampaignFromEmail] = useState(SENDING_MAILBOXES[0]);
  const [manager, setManager] = useState(managersList[0]?.name || 'Danish');
  const [projectName, setProjectName] = useState('');
  const [comments, setComments] = useState('');
  const [mailerHtmlLink, setMailerHtmlLink] = useState('');
  const [recipientDataLink, setRecipientDataLink] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Auto-sync form when user simulation view changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setSenderName(userContext.name || '');
      setSenderEmail(userContext.email || '');
    }
  }, [isOpen, userContext]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Strict validation matching prompt rules
    if (!senderName.trim() || !senderEmail.trim() || !campaignFromEmail || !manager || !projectName.trim() || !mailerHtmlLink.trim()) {
      setError('Required field missing. Please fill in Sender Name, Sender Email, Campaign Mailbox, Manager, Project Name, and Mailer HTML Link.');
      return;
    }

    try {
      setLoading(true);
      await onSubmit({
        senderName: senderName.trim(),
        senderEmail: senderEmail.trim(),
        campaignFromEmail,
        manager,
        projectName: projectName.trim(),
        comments: comments.trim(),
        mailerHtmlLink: mailerHtmlLink.trim(),
        recipientDataLink: recipientDataLink.trim()
      });
      // Reset & close
      setProjectName('');
      setComments('');
      setMailerHtmlLink('');
      setRecipientDataLink('');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  // Select Options formatting
  const employeeOptions = employeesList.map(emp => ({
    label: `${emp.name} (${emp.email})`,
    value: emp.email,
    name: emp.name,
    email: emp.email
  }));

  const managerOptions = managersList.map(mgr => ({
    label: `${mgr.name} (${mgr.email})`,
    value: mgr.name,
    name: mgr.name,
    email: mgr.email
  }));

  const currentEmployeeVal = employeeOptions.find(o => o.name === senderName) || 
    (senderName ? { label: `${senderName} (${senderEmail})`, value: senderEmail, name: senderName, email: senderEmail } : null);

  const currentManagerVal = managerOptions.find(o => o.value === manager) || 
    (manager ? { label: manager, value: manager, name: manager, email: '' } : null);

  const customSelectStyles = {
    control: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: '#F8FAFC', // bg-slate-50
      borderColor: state.isFocused ? '#2563EB' : '#CBD5E1', // border-slate-300 / focus-blue-600
      boxShadow: state.isFocused ? '0 0 0 2px rgba(37, 99, 235, 0.2)' : 'none',
      fontSize: '13px',
      borderRadius: '8px',
      paddingTop: '2px',
      paddingBottom: '2px',
    }),
    menu: (provided: any) => ({
      ...provided,
      backgroundColor: '#FFFFFF',
      zIndex: 50,
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: state.isSelected ? '#2563EB' : state.isFocused ? '#EFF6FF' : '#FFFFFF',
      color: state.isSelected ? '#FFFFFF' : '#1E293B',
      fontSize: '13px',
      cursor: 'pointer',
    }),
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">Log Campaign Dispatch Request</h3>
            <p className="text-xs text-slate-400 mt-0.5">Automated intake logging & approval trigger for Elets team</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[85vh] overflow-y-auto">
          
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl flex items-start gap-3 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Searchable Requester Dropdown */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Select Requester (Employee) <span className="text-rose-500">*</span>
            </label>
            <Select
              options={employeeOptions}
              value={currentEmployeeVal}
              onChange={(val: any) => {
                if (val) {
                  setSenderName(val.name);
                  setSenderEmail(val.email);
                }
              }}
              placeholder="Search or select requester name/email..."
              styles={customSelectStyles}
              isSearchable
            />
            {senderEmail && (
              <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500 font-medium pl-1">
                <span>Selected:</span>
                <strong className="text-slate-700">{senderName}</strong>
                <span>•</span>
                <code className="text-blue-600">{senderEmail}</code>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Sending Mailbox (Which Mail account will send mass mail) */}
            <div>
              <label className="block text-xs font-bold text-blue-900 mb-1 flex items-center gap-1">
                <AtSign className="w-3.5 h-3.5 text-blue-600" />
                <span>Bulk Dispatch Mailbox <span className="text-rose-500">*</span></span>
              </label>
              <select
                value={campaignFromEmail}
                onChange={(e) => setCampaignFromEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none bg-blue-50/50 font-bold text-blue-950"
              >
                {SENDING_MAILBOXES.map(box => (
                  <option key={box} value={box}>Send via: {box}</option>
                ))}
              </select>
            </div>

            {/* Searchable Assigned Manager */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Review Manager <span className="text-rose-500">*</span>
              </label>
              <Select
                options={managerOptions}
                value={currentManagerVal}
                onChange={(val: any) => {
                  if (val) {
                    setManager(val.value);
                  }
                }}
                placeholder="Search or select manager..."
                styles={customSelectStyles}
                isSearchable
              />
            </div>

          </div>

          {/* Project Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Project Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g. BFSI Leadership Awards Invite"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
            />
          </div>

          {/* Mailer HTML Link */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
              <span>Mailer HTML Link (Google Drive URL) <span className="text-rose-500">*</span></span>
              <span className="text-[10px] text-slate-400 font-normal">Team uploads .html file to Drive</span>
            </label>
            <div className="relative">
              <FileCode2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="url"
                required
                value={mailerHtmlLink}
                onChange={(e) => setMailerHtmlLink(e.target.value)}
                placeholder="https://drive.google.com/file/d/1A2b3C4d5E6f7G8h9I0j..."
                className="w-full pl-9 pr-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Recipient Data Link */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Recipient Data Link (Informational Sheet URL)
            </label>
            <div className="relative">
              <Link className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="url"
                value={recipientDataLink}
                onChange={(e) => setRecipientDataLink(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/1XyZ..."
                className="w-full pl-9 pr-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Comments */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Instructions & Campaign Comments
            </label>
            <textarea
              rows={2}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="Target audience notes, urgent schedule requirements, etc."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
            />
          </div>

          {/* Footer actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition shadow flex items-center gap-2 disabled:opacity-50"
            >
              <Send className={`w-4 h-4 ${loading ? 'animate-bounce' : ''}`} />
              <span>{loading ? 'Submitting...' : 'Submit Request & Notify Team'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
