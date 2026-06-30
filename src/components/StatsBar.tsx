import React from 'react';
import { DispatchRequest } from '../../server';
import { Clock, Send, CheckCircle2, XCircle, AlertCircle, TrendingUp } from 'lucide-react';

interface StatsBarProps {
  requests: DispatchRequest[];
}

export const StatsBar: React.FC<StatsBarProps> = ({ requests }) => {
  const total = requests.length;
  const pending = requests.filter(r => r.status === 'Pending' || r.status === 'New').length;
  const testSent = requests.filter(r => r.status === 'Test Sent').length;
  const approved = requests.filter(r => r.status === 'Approved').length;
  const rejected = requests.filter(r => r.status === 'Rejected').length;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
      
      {/* Total Logged */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Requests</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{total}</p>
        </div>
        <div className="bg-slate-100 p-2.5 rounded-lg text-slate-600">
          <TrendingUp className="w-5 h-5" />
        </div>
      </div>

      {/* Pending Review */}
      <div className="bg-white border border-amber-200/80 rounded-xl p-4 shadow-xs flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-amber-600 uppercase tracking-wider">Pending Review</p>
          <p className="text-2xl font-bold text-amber-700 mt-1">{pending}</p>
        </div>
        <div className="bg-amber-50 p-2.5 rounded-lg text-amber-600">
          <Clock className="w-5 h-5" />
        </div>
      </div>

      {/* Test Mail Dispatched */}
      <div className="bg-white border border-blue-200/80 rounded-xl p-4 shadow-xs flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">Test Mail Sent</p>
          <p className="text-2xl font-bold text-blue-700 mt-1">{testSent}</p>
        </div>
        <div className="bg-blue-50 p-2.5 rounded-lg text-blue-600">
          <Send className="w-5 h-5" />
        </div>
      </div>

      {/* Approved */}
      <div className="bg-white border border-emerald-200/80 rounded-xl p-4 shadow-xs flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-emerald-600 uppercase tracking-wider">Approved</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{approved}</p>
        </div>
        <div className="bg-emerald-50 p-2.5 rounded-lg text-emerald-600">
          <CheckCircle2 className="w-5 h-5" />
        </div>
      </div>

      {/* Rejected / Revise */}
      <div className="bg-white border border-rose-200/80 rounded-xl p-4 shadow-xs flex items-center justify-between col-span-2 sm:col-span-1">
        <div>
          <p className="text-xs font-medium text-rose-600 uppercase tracking-wider">Rejected</p>
          <p className="text-2xl font-bold text-rose-700 mt-1">{rejected}</p>
        </div>
        <div className="bg-rose-50 p-2.5 rounded-lg text-rose-600">
          <XCircle className="w-5 h-5" />
        </div>
      </div>

    </div>
  );
};
