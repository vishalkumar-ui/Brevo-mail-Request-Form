import React, { useState } from 'react';
import { DispatchRequest } from '../../server';
import { ExternalLink, Send, CheckCircle2, XCircle, Clock, Eye, FileCode2, Link as LinkIcon, Filter, Search, CheckSquare } from 'lucide-react';
import { MANAGERS } from '../types';

interface TrackingTableProps {
  requests: DispatchRequest[];
  onTriggerTestMail: (request: DispatchRequest) => void;
  onStatusChange: (id: string, newStatus: DispatchRequest['status']) => void;
  loadingId: string | null;
  config: {
    managers: { name: string; email: string }[];
    employees: { name: string; email: string }[];
  };
}

export const TrackingTable: React.FC<TrackingTableProps> = ({
  requests,
  onTriggerTestMail,
  onStatusChange,
  loadingId,
  config
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [managerFilter, setManagerFilter] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'Active' | 'Completed'>('Active');

  // Dynamic managers list filter
  const managersList = config?.managers && config.managers.length > 0
    ? config.managers.map(m => m.name)
    : MANAGERS;

  // 1. Separate requests by Completed status for Tab division
  const activeRequests = requests.filter(r => r.status !== 'Completed');
  const completedRequests = requests.filter(r => r.status === 'Completed');

  // 2. Select data source based on active tab
  const currentTabRequests = activeTab === 'Active' ? activeRequests : completedRequests;

  // 3. Apply search and filters to the selected source
  const filtered = currentTabRequests.filter(req => {
    const matchesSearch = 
      req.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.senderName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.comments.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesStatus = statusFilter === 'All' ? true : req.status === statusFilter;
    const matchesManager = managerFilter === 'All' ? true : req.manager === managerFilter;

    return matchesSearch && matchesStatus && matchesManager;
  });

  const getStatusBadge = (status: DispatchRequest['status']) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold';
      case 'Approved':
        return 'bg-blue-100 text-blue-800 border-blue-300 font-bold';
      case 'Rejected':
        return 'bg-rose-100 text-rose-800 border-rose-300 font-bold';
      case 'Test Sent':
        return 'bg-sky-100 text-sky-800 border-sky-300 font-medium';
      case 'Pending':
        return 'bg-amber-100 text-amber-800 border-amber-300 font-medium';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  const formatDate = (isoString: string) => {
    if (!isoString) return '—';
    try {
      const d = new Date(isoString);
      return d.toLocaleString('en-IN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
      
      {/* Tab Selection Bar */}
      <div className="bg-slate-100 border-b border-slate-200 flex items-center justify-between px-4">
        <div className="flex">
          <button
            onClick={() => {
              setActiveTab('Active');
              setStatusFilter('All');
            }}
            className={`py-3 px-5 text-xs font-bold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'Active'
                ? 'border-blue-600 text-blue-700 bg-white font-extrabold'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Active Requests ({activeRequests.length})</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('Completed');
              setStatusFilter('All');
            }}
            className={`py-3 px-5 text-xs font-bold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'Completed'
                ? 'border-emerald-600 text-emerald-700 bg-white font-extrabold'
                : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <CheckSquare className="w-4 h-4" />
            <span>Completed &amp; Dispatched ({completedRequests.length})</span>
          </button>
        </div>

        <span className="text-[10px] bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full font-mono font-medium">
          Showing {filtered.length} of {currentTabRequests.length} campaigns
        </span>
      </div>

      {/* Table Top Filter Controls */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        
        {/* Search */}
        <div className="relative min-w-64 flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={`Search ${activeTab === 'Active' ? 'Active' : 'Completed'} requests by ID, project name...`}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex items-center space-x-2 text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-500" />
          
          {/* Status filter (Only show in Active Tab, as Completed is always Completed) */}
          {activeTab === 'Active' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-300 px-2.5 py-1.5 rounded-lg focus:ring-1 focus:ring-blue-600 font-medium text-slate-700"
            >
              <option value="All">All Active Statuses</option>
              <option value="New">New</option>
              <option value="Pending">Pending</option>
              <option value="Test Sent">Test Sent</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          )}

          {/* Manager filter */}
          <select
            value={managerFilter}
            onChange={(e) => setManagerFilter(e.target.value)}
            className="bg-white border border-slate-300 px-2.5 py-1.5 rounded-lg focus:ring-1 focus:ring-blue-600 font-medium text-slate-700"
          >
            <option value="All">All Managers</option>
            {managersList.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

      </div>

      {/* Responsive Horizontal Scroll Container */}
      <div className="overflow-x-auto max-h-[65vh]">
        <table className="w-full text-left border-collapse min-w-[1450px]">
          
          {/* Bold Frozen Header Row matching exact prompt columns + History */}
          <thead className="bg-slate-800 text-white sticky top-0 z-30 font-bold text-xs uppercase tracking-wider shadow">
            <tr>
              <th className="py-3 px-4 border-r border-slate-700">Timestamp</th>
              <th className="py-3 px-4 border-r border-slate-700">Sender Name</th>
              <th className="py-3 px-4 border-r border-slate-700">Sender Email</th>
              <th className="py-3 px-4 border-r border-slate-700">Manager</th>
              <th className="py-3 px-4 border-r border-slate-700 min-w-48">Project Name</th>
              <th className="py-3 px-4 border-r border-slate-700 min-w-44">Comments</th>
              <th className="py-3 px-4 border-r border-slate-700">Mailer HTML Link</th>
              <th className="py-3 px-4 border-r border-slate-700">Recipient Data Link</th>
              <th className="py-3 px-4 border-r border-slate-700 text-center">Status</th>
              <th className="py-3 px-4 border-r border-slate-700 text-center">History</th>
              <th className="py-3 px-4 border-r border-slate-700">Test Mail Sent At</th>
              <th className="py-3 px-4 border-r border-slate-700">Admin Delay</th>
              <th className="py-3 px-4 border-r border-slate-700">Decision At</th>
              <th className="py-3 px-4 border-r border-slate-700">Approval Delay</th>
              <th className="py-3 px-4 text-center sticky right-0 bg-slate-800 shadow-l">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-normal">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={15} className="py-12 text-center text-slate-400 font-medium">
                  No dispatch requests match your search or filters.
                </td>
              </tr>
            ) : (
              filtered.map((req) => (
                <tr 
                  key={req.id}
                  className="hover:bg-blue-50/40 transition duration-100"
                >
                  
                  {/* Timestamp */}
                  <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] text-slate-500 border-r border-slate-100">
                    <div>{formatDate(req.timestamp)}</div>
                    <div className="text-[9px] text-blue-600 font-bold">{req.id}</div>
                  </td>

                  {/* Sender Name */}
                  <td className="py-3 px-4 font-semibold text-slate-900 border-r border-slate-100">
                    {req.senderName}
                  </td>

                  {/* Sender Email */}
                  <td className="py-3 px-4 text-slate-600 font-mono text-[11px] border-r border-slate-100">
                    <a href={`mailto:${req.senderEmail}`} className="hover:text-blue-600 hover:underline">
                      {req.senderEmail}
                    </a>
                  </td>

                  {/* Manager */}
                  <td className="py-3 px-4 font-medium text-slate-800 border-r border-slate-100 whitespace-nowrap">
                    <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-semibold border border-slate-200">
                      {req.manager}
                    </span>
                  </td>

                  {/* Project Name */}
                  <td className="py-3 px-4 font-bold text-slate-900 border-r border-slate-100">
                    {req.projectName}
                  </td>

                  {/* Comments */}
                  <td className="py-3 px-4 text-slate-600 border-r border-slate-100 max-w-xs truncate" title={req.comments}>
                    {req.comments || <span className="text-slate-400 italic">None</span>}
                  </td>

                  {/* Mailer HTML Link */}
                  <td className="py-3 px-4 border-r border-slate-100 whitespace-nowrap">
                    {req.mailerHtmlLink ? (
                      <a 
                        href={req.mailerHtmlLink} 
                        target="_blank" 
                        rel="noreferrer"
                        className="inline-flex items-center space-x-1 text-blue-600 font-semibold hover:underline bg-blue-50 px-2 py-1 rounded border border-blue-200/60"
                      >
                        <FileCode2 className="w-3.5 h-3.5" />
                        <span>Drive HTML</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : '—'}
                  </td>

                  {/* Recipient Data Link */}
                  <td className="py-3 px-4 border-r border-slate-100 whitespace-nowrap">
                    {req.recipientDataLink ? (
                      <a 
                        href={req.recipientDataLink} 
                        target="_blank" 
                        rel="noreferrer"
                        className="inline-flex items-center space-x-1 text-emerald-700 font-medium hover:underline bg-emerald-50 px-2 py-1 rounded border border-emerald-200/60"
                      >
                        <LinkIcon className="w-3.5 h-3.5" />
                        <span>List Sheet</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : <span className="text-slate-400 italic">N/A</span>}
                  </td>

                  {/* Status Dropdown Trigger */}
                  <td className="py-3 px-4 border-r border-slate-100 text-center whitespace-nowrap">
                    <div className="relative inline-block">
                      <select
                        value={req.status}
                        onChange={(e) => onStatusChange(req.id, e.target.value as any)}
                        disabled={loadingId === req.id}
                        className={`text-xs px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold transition ${getStatusBadge(req.status)}`}
                      >
                        <option value="New">New</option>
                        <option value="Pending">Pending</option>
                        <option value="Test Sent">Test Sent</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  </td>

                  {/* Dedicated Timeline History Column with Tooltip on Hover */}
                  <td className="py-3 px-4 text-center border-r border-slate-100 whitespace-nowrap relative group">
                    <div className="inline-flex items-center justify-center cursor-help text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition duration-150 p-2 rounded-lg border border-slate-200/60 bg-slate-50">
                      <Clock className="w-4 h-4" />
                    </div>
                    
                    {/* Tooltip Popup container */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 hidden group-hover:block w-72 bg-slate-900 text-white rounded-xl shadow-2xl border border-slate-700 p-3.5 z-50 text-left font-sans normal-case">
                      <div className="font-bold text-[10px] border-b border-slate-800 pb-1.5 mb-2.5 text-blue-400 tracking-wider uppercase flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Status Change Timeline</span>
                      </div>
                      
                      <div className="space-y-3 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800/80">
                        {/* 1. Submitted */}
                        <div className="flex items-start gap-2.5 relative">
                          <span className="w-4 h-4 rounded-full bg-blue-600 border-2 border-slate-900 flex items-center justify-center text-[8px] font-extrabold text-white z-10">1</span>
                          <div>
                            <div className="font-bold text-xs text-white">Created &amp; Logged</div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">{formatDate(req.timestamp)}</div>
                          </div>
                        </div>

                        {/* 2. Test Sent */}
                        <div className="flex items-start gap-2.5 relative">
                          <span className={`w-4 h-4 rounded-full border-2 border-slate-900 flex items-center justify-center text-[8px] font-extrabold text-white z-10 ${
                            req.testMailSentAt ? 'bg-sky-500' : 'bg-slate-800 text-slate-500'
                          }`}>2</span>
                          <div>
                            <div className="font-bold text-xs text-white">Test Mailer Issued</div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                              {req.testMailSentAt ? formatDate(req.testMailSentAt) : 'Pending Send'}
                            </div>
                          </div>
                        </div>

                        {/* 3. Decision / Completion */}
                        <div className="flex items-start gap-2.5 relative">
                          <span className={`w-4 h-4 rounded-full border-2 border-slate-900 flex items-center justify-center text-[8px] font-extrabold text-white z-10 ${
                            req.decisionAt 
                              ? (req.status === 'Completed' ? 'bg-emerald-500' : req.status === 'Approved' ? 'bg-blue-500' : req.status === 'Rejected' ? 'bg-rose-500' : 'bg-amber-500')
                              : 'bg-slate-800 text-slate-500'
                          }`}>3</span>
                          <div>
                            <div className="font-bold text-xs text-white">
                              {req.status === 'Completed' ? 'Bulk Dispatch Finished' : (req.status === 'Approved' ? 'Approved by Manager' : req.status === 'Rejected' ? 'Rejected by Manager' : 'Decision Status')}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                              {req.decisionAt ? formatDate(req.decisionAt) : 'Pending Action'}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Tooltip triangle arrow */}
                      <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-slate-900"></div>
                    </div>
                  </td>

                  {/* Test Mail Sent At */}
                  <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] text-slate-500 border-r border-slate-100">
                    {formatDate(req.testMailSentAt)}
                  </td>

                  {/* Admin Response Delay */}
                  <td className="py-3 px-4 whitespace-nowrap border-r border-slate-100">
                    {req.adminResponseDelay ? (
                      <span className="bg-slate-100 font-mono text-[11px] font-bold px-2 py-0.5 rounded text-slate-800 border border-slate-300">
                        {req.adminResponseDelay}
                      </span>
                    ) : '—'}
                  </td>

                  {/* Decision At */}
                  <td className="py-3 px-4 whitespace-nowrap font-mono text-[11px] text-slate-500 border-r border-slate-100">
                    {formatDate(req.decisionAt)}
                  </td>

                  {/* Approval Delay */}
                  <td className="py-3 px-4 whitespace-nowrap border-r border-slate-100">
                    {req.approvalDelay ? (
                      <span className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded border ${
                        req.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                          : req.status === 'Approved' 
                          ? 'bg-blue-50 text-blue-700 border-blue-300'
                          : 'bg-rose-50 text-rose-700 border-rose-300'
                      }`}>
                        {req.approvalDelay}
                      </span>
                    ) : '—'}
                  </td>

                  {/* Interactive Actions Column */}
                  <td className="py-3 px-3 text-center whitespace-nowrap sticky right-0 bg-white shadow-l">
                    <div className="flex items-center justify-center space-x-1.5">
                      
                      {req.status === 'Completed' ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Sent &amp; Finished</span>
                        </span>
                      ) : (
                        <>
                          {/* Send Test Mail Button */}
                          <button
                            onClick={() => onTriggerTestMail(req)}
                            disabled={loadingId === req.id}
                            title="Extract Drive HTML & Dispatch Test Mailer"
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded text-[11px] transition shadow-xs flex items-center gap-1 disabled:opacity-50"
                          >
                            <Send className="w-3 h-3" />
                            <span>Test Mail</span>
                          </button>

                          {/* Kaam Complete Mark option for Approved campaigns */}
                          {req.status === 'Approved' ? (
                            <button
                              onClick={() => onStatusChange(req.id, 'Completed')}
                              disabled={loadingId === req.id}
                              title="Mark Campaign Dispatch as Complete"
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-[11px] transition shadow flex items-center gap-1 disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Complete Send</span>
                            </button>
                          ) : (
                            <>
                              {/* Quick Approve button */}
                              <button
                                onClick={() => onStatusChange(req.id, 'Approved')}
                                disabled={loadingId === req.id}
                                title="Quick Approve Campaign"
                                className="p-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded transition"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </button>

                              {/* Quick Reject button */}
                              {req.status !== 'Rejected' && (
                                <button
                                  onClick={() => onStatusChange(req.id, 'Rejected')}
                                  disabled={loadingId === req.id}
                                  title="Reject Campaign"
                                  className="p-1.5 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded transition"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </>
                          )}
                        </>
                      )}

                    </div>
                  </td>

                </tr>
              ))
            )}
          </tbody>

        </table>
      </div>

      {/* Table Footer info */}
      <div className="bg-slate-50 p-3 border-t border-slate-200 text-[11px] text-slate-500 flex justify-between items-center">
        <span>
          💡 <strong>Workflow Tip:</strong> After testing, campaigns are approved. Click <strong className="text-emerald-700">"Complete Send"</strong> on any Approved campaign to mark it finished and move it to the Completed tab.
        </span>
        <span className="font-mono text-slate-400">Sheet: Requests ({activeTab})</span>
      </div>

    </div>
  );
};
