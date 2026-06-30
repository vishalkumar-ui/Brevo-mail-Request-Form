import React, { useState } from 'react';
import { DispatchRequest } from '../../server';
import { X, Send, CheckCircle, Mail, Smartphone, Monitor, ExternalLink, ShieldAlert } from 'lucide-react';

interface TestMailModalProps {
  request: DispatchRequest | null;
  onClose: () => void;
  onConfirmSend: (id: string) => Promise<void>;
}

export const TestMailModal: React.FC<TestMailModalProps> = ({
  request,
  onClose,
  onConfirmSend
}) => {
  const [loading, setLoading] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');

  if (!request) return null;

  const handleDispatch = async () => {
    try {
      setLoading(true);
      await onConfirmSend(request.id);
      setSentSuccess(true);
      setTimeout(() => {
        setSentSuccess(false);
        onClose();
      }, 2000);
    } catch (e) {
      alert('Failed to send test mail');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-300 animate-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-md font-bold flex items-center gap-2">
                <span>[TEST MAILER] {request.projectName}</span>
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Recipient: <strong className="text-blue-300">{request.senderEmail}</strong> • Manager: {request.manager}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Email Metadata Notice */}
        <div className="bg-blue-50 px-6 py-3 border-b border-blue-100 flex items-center justify-between shrink-0 text-xs text-blue-900">
          <span className="flex items-center gap-2 font-medium">
            <Send className="w-4 h-4 text-blue-600" />
            Simulating Google Apps Script <code className="bg-blue-100 px-1 py-0.5 rounded font-bold">MailApp.sendEmail()</code> execution
          </span>
          <div className="flex items-center gap-1 bg-white border border-blue-200 rounded-lg p-1">
            <button
              onClick={() => setViewMode('desktop')}
              className={`px-2 py-0.5 rounded flex items-center gap-1 font-semibold ${viewMode === 'desktop' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}
            >
              <Monitor className="w-3.5 h-3.5" /> Desktop
            </button>
            <button
              onClick={() => setViewMode('mobile')}
              className={`px-2 py-0.5 rounded flex items-center gap-1 font-semibold ${viewMode === 'mobile' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}
            >
              <Smartphone className="w-3.5 h-3.5" /> Mobile
            </button>
          </div>
        </div>

        {/* Simulated Inbox Render Container */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-100 flex justify-center">
          <div className={`bg-white shadow-md border border-slate-300 rounded-xl overflow-hidden transition-all duration-300 ${viewMode === 'mobile' ? 'max-w-sm w-full' : 'w-full'}`}>
            
            {/* Mock Email Client Bar */}
            <div className="bg-slate-50 border-b border-slate-200 p-4 text-xs font-sans space-y-1 text-slate-700">
              <div className="flex justify-between">
                <div><strong>From:</strong> Elets Technomedia Campaign Engine &lt;no-reply@elets.co.in&gt;</div>
                <div className="text-slate-400">{new Date().toLocaleTimeString()}</div>
              </div>
              <div><strong>To:</strong> {request.senderName} &lt;{request.senderEmail}&gt;</div>
              <div className="text-slate-900 font-bold"><strong>Subject:</strong> [TEST MAILER] {request.projectName}</div>
            </div>

            {/* Email Body Preview */}
            <div className="p-6 font-sans space-y-4 text-sm text-slate-800 leading-relaxed min-h-64 flex flex-col justify-between">
              
              <div className="space-y-3">
                <div className="bg-amber-50 border-l-4 border-amber-500 p-3 text-xs text-amber-900 font-medium">
                  ⚠️ <strong>TEST CAMPAIGN NOTICE:</strong> This is a mandatory test dispatch before mass B2B sending. Please click all links to verify UTM parameters and mobile responsiveness.
                </div>

                <div className="p-4 border border-dashed border-slate-300 rounded-xl bg-slate-50 text-center space-y-2 my-4">
                  <p className="font-bold text-slate-900">Campaign HTML Asset Uploaded to Google Drive:</p>
                  <p className="font-mono text-xs text-blue-600 break-all">{request.mailerHtmlLink}</p>
                  <div className="pt-2">
                    <a
                      href={request.mailerHtmlLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-xs font-bold shadow hover:bg-blue-500"
                    >
                      <span>Open Original HTML Mailer in Drive</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <p>Hello {request.senderName},</p>
                <p>Please review your test email campaign above. If everything is accurate, return to the tracker dashboard and set your campaign status to <strong>Approved</strong>.</p>
              </div>

              {/* Corporate Footer */}
              <div className="pt-6 border-t border-slate-200 text-center text-xs text-slate-400 space-y-1">
                <p>Elets Technomedia Pvt Ltd • B2B Media &amp; Government Conferences</p>
                <p>Knowledge Boulevard, Sector 62, Noida, India</p>
              </div>

            </div>

          </div>
        </div>

        {/* Footer Confirmation */}
        <div className="bg-white px-6 py-4 border-t border-slate-200 shrink-0 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Records <span className="font-mono font-bold text-slate-800">Test Mail Sent At</span> &amp; calculates <span className="font-mono font-bold text-slate-800">Admin Response Delay</span>.
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleDispatch}
              disabled={loading || sentSuccess}
              className={`px-6 py-2 text-sm font-bold text-white rounded-xl shadow transition flex items-center gap-2 ${
                sentSuccess ? 'bg-emerald-600' : 'bg-blue-600 hover:bg-blue-500'
              }`}
            >
              {sentSuccess ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>Test Sent!</span>
                </>
              ) : (
                <>
                  <Send className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  <span>{loading ? 'Dispatching...' : 'Confirm & Log Test Mail'}</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
