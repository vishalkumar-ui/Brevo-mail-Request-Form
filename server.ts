import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory / file-backed persistent store for dispatch requests
export interface DispatchRequest {
  id: string;
  timestamp: string;
  senderName: string;
  senderEmail: string;
  campaignFromEmail: string;
  manager: string;
  projectName: string;
  comments: string;
  mailerHtmlLink: string;
  recipientDataLink: string;
  status: 'New' | 'Pending' | 'Test Sent' | 'Approved' | 'Rejected' | 'Completed';
  testMailSentAt: string;
  adminResponseDelay: string;
  decisionAt: string;
  approvalDelay: string;
}

export interface NotificationItem {
  id: string;
  timestamp: string;
  type: 'SUBMIT' | 'TEST_SENT' | 'APPROVED' | 'REJECTED' | 'COMPLETED';
  recipients: string[];
  subject: string;
  summary: string;
  projectName: string;
}

export interface ManagerItem {
  name: string;
  email: string;
}

export interface EmployeeItem {
  name: string;
  email: string;
}

export interface ConfigData {
  managers: ManagerItem[];
  employees: EmployeeItem[];
}

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'requests.json');
const NOTIF_FILE = path.join(DATA_DIR, 'notifications.json');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');

// Ensure data dir exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DEFAULT_CONFIG: ConfigData = {
  managers: [
    { name: 'Danish', email: 'danish@elets.co.in' },
    { name: 'Shivam', email: 'shivam@elets.co.in' },
    { name: 'Ashif', email: 'ashif@elets.co.in' },
    { name: 'Anurag', email: 'anurag@elets.co.in' },
    { name: 'Krishna Singh', email: 'krishna.singh@elets.co.in' }
  ],
  employees: [
    { name: 'Rohit Sharma', email: 'rohit.sharma@elets.co.in' },
    { name: 'Priya Verma', email: 'priya.verma@elets.co.in' },
    { name: 'Suresh Menon', email: 'suresh.menon@elets.co.in' },
    { name: 'Vishal Kumar', email: 'vishal.kumar@elets.co.in' }
  ]
};

function getConfig(): ConfigData {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
    }
  } catch (err) {
    console.error('Error reading config file:', err);
  }
  saveConfig(DEFAULT_CONFIG);
  return DEFAULT_CONFIG;
}

function saveConfig(config: ConfigData) {
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving config file:', err);
  }
}

// Initial seed data representing real Elets Technomedia B2B campaigns
const SEED_REQUESTS: DispatchRequest[] = [
  {
    id: 'REQ-1001',
    timestamp: new Date(Date.now() - 3600000 * 26).toISOString(),
    senderName: 'Rohit Sharma',
    senderEmail: 'rohit.sharma@elets.co.in',
    campaignFromEmail: 'events@elets.in',
    manager: 'Danish',
    projectName: 'GovTech Innovation Summit India - VIP Delegate Invite',
    comments: 'Bulk invite for Tier-1 Secretaries & IT Directors. Urgent priority.',
    mailerHtmlLink: 'https://drive.google.com/file/d/1A2b3C4d5E6f7G8h9I0j-govtech-vip/view',
    recipientDataLink: 'https://docs.google.com/spreadsheets/d/1XyZ_govtech_delegates_list/edit',
    status: 'Approved',
    testMailSentAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    adminResponseDelay: '2h 00m',
    decisionAt: new Date(Date.now() - 3600000 * 21).toISOString(),
    approvalDelay: '3h 00m'
  },
  {
    id: 'REQ-1002',
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
    senderName: 'Priya Verma',
    senderEmail: 'priya.verma@elets.co.in',
    campaignFromEmail: 'bfsi@elets.in',
    manager: 'Shivam',
    projectName: 'BFSI Leadership Awards 2026 - Nominations Open Mailer',
    comments: 'Please check footer disclaimer and unsubscribe tracking link.',
    mailerHtmlLink: 'https://drive.google.com/file/d/1PqRsTuVwXyZ_bfsi_awards_nomination/view',
    recipientDataLink: 'https://docs.google.com/spreadsheets/d/1Bfsi_cmo_database_north/edit',
    status: 'Test Sent',
    testMailSentAt: new Date(Date.now() - 3600000 * 3.5).toISOString(),
    adminResponseDelay: '1h 30m',
    decisionAt: '',
    approvalDelay: ''
  },
  {
    id: 'REQ-1003',
    timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
    senderName: 'Suresh Menon',
    senderEmail: 'suresh.menon@elets.co.in',
    campaignFromEmail: 'egov@elets.co.in',
    manager: 'Ashif',
    projectName: 'eGov Magazine Special Edition - Digital Health Infrastructure',
    comments: 'Editorial newsletter blast for healthcare ministry subscribers.',
    mailerHtmlLink: 'https://drive.google.com/file/d/1MnoPqrStUvWx_egov_health_mag/view',
    recipientDataLink: 'https://docs.google.com/spreadsheets/d/1Health_subscribers_active/edit',
    status: 'Pending',
    testMailSentAt: '',
    adminResponseDelay: '',
    decisionAt: '',
    approvalDelay: ''
  }
];

const SEED_NOTIFS: NotificationItem[] = [
  {
    id: 'NOTIF-1',
    timestamp: new Date(Date.now() - 3600000 * 21).toISOString(),
    type: 'APPROVED',
    recipients: ['vishal.kumar@elets.co.in'],
    subject: '[Approved] GovTech Innovation Summit India - Rohit Sharma',
    summary: 'Campaign dispatch decision Approved logged. Turnaround: 3h 00m.',
    projectName: 'GovTech Innovation Summit India - VIP Delegate Invite'
  },
  {
    id: 'NOTIF-2',
    timestamp: new Date(Date.now() - 3600000 * 3.5).toISOString(),
    type: 'TEST_SENT',
    recipients: ['priya.verma@elets.co.in'],
    subject: '[ACTION REQUIRED] Test Mailer Sent for BFSI Leadership Awards 2026',
    summary: 'Simulated test mailer sent via MailApp from bfsi@elets.in to priya.verma@elets.co.in.',
    projectName: 'BFSI Leadership Awards 2026 - Nominations Open Mailer'
  },
  {
    id: 'NOTIF-3',
    timestamp: new Date(Date.now() - 3600000 * 1).toISOString(),
    type: 'SUBMIT',
    recipients: ['vishal.kumar@elets.co.in', 'ashif@elets.co.in'],
    subject: '[CAMPAIGN SUBMISSION] eGov Magazine Special Edition (Suresh Menon)',
    summary: 'New campaign submitted. Sending ID: egov@elets.co.in. Assigned Manager: Ashif.',
    projectName: 'eGov Magazine Special Edition - Digital Health Infrastructure'
  }
];

function getNotifications(): NotificationItem[] {
  try {
    if (fs.existsSync(NOTIF_FILE)) {
      return JSON.parse(fs.readFileSync(NOTIF_FILE, 'utf-8'));
    }
  } catch (err) {}
  saveNotifications(SEED_NOTIFS);
  return SEED_NOTIFS;
}

function saveNotifications(notifs: NotificationItem[]) {
  try {
    fs.writeFileSync(NOTIF_FILE, JSON.stringify(notifs, null, 2), 'utf-8');
  } catch (err) {}
}

function logNotification(notif: Omit<NotificationItem, 'id' | 'timestamp'>) {
  const notifs = getNotifications();
  const newItem: NotificationItem = {
    ...notif,
    id: `NOTIF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString()
  };
  notifs.unshift(newItem);
  saveNotifications(notifs);
}

function getRequests(): DispatchRequest[] {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const content = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(content);
    }
  } catch (err) {
    console.error('Error reading requests file:', err);
  }
  // Write seed if missing
  saveRequests(SEED_REQUESTS);
  return SEED_REQUESTS;
}

function saveRequests(requests: DispatchRequest[]) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(requests, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving requests file:', err);
  }
}

// Helper to format duration in Xh Ym
function formatDuration(ms: number): string {
  if (ms <= 0 || isNaN(ms)) return '0m';
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) {
    return `${hours}h ${minutes < 10 ? '0' + minutes : minutes}m`;
  }
  return `${minutes}m`;
}

// API Routes
app.get('/api/config', (req, res) => {
  res.json(getConfig());
});

app.post('/api/config', (req, res) => {
  const { managers, employees } = req.body;
  if (!Array.isArray(managers) || !Array.isArray(employees)) {
    return res.status(400).json({ error: 'Invalid config payload' });
  }
  saveConfig({ managers, employees });
  res.json({ message: 'Configuration saved successfully', config: { managers, employees } });
});

app.get('/api/requests', (req, res) => {
  res.json(getRequests());
});

app.get('/api/notifications', (req, res) => {
  res.json(getNotifications());
});

app.post('/api/requests', (req, res) => {
  const { senderName, senderEmail, campaignFromEmail, manager, projectName, comments, mailerHtmlLink, recipientDataLink } = req.body;
  
  if (!senderName || !senderEmail || !manager || !projectName || !mailerHtmlLink) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const requests = getRequests();
  const newReq: DispatchRequest = {
    id: `REQ-${1000 + requests.length + 1}`,
    timestamp: new Date().toISOString(),
    senderName,
    senderEmail,
    campaignFromEmail: campaignFromEmail || 'events@elets.in',
    manager,
    projectName,
    comments: comments || '',
    mailerHtmlLink,
    recipientDataLink: recipientDataLink || '',
    status: 'Pending',
    testMailSentAt: '',
    adminResponseDelay: '',
    decisionAt: '',
    approvalDelay: ''
  };

  requests.unshift(newReq);
  saveRequests(requests);

  logNotification({
    type: 'SUBMIT',
    recipients: ['vishal.kumar@elets.co.in', `${manager.toLowerCase().replace(/\s+/g, '.')}@elets.co.in`],
    subject: `[CAMPAIGN SUBMISSION] ${projectName} (${senderName})`,
    summary: `New campaign dispatch request submitted. Sending Mailbox: ${newReq.campaignFromEmail}. Manager: ${manager}.`,
    projectName
  });

  res.status(201).json(newReq);
});

app.post('/api/requests/:id/test-mail', (req, res) => {
  const { id } = req.params;
  const requests = getRequests();
  const idx = requests.findIndex(r => r.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Request not found' });

  const reqItem = requests[idx];
  const now = new Date();
  reqItem.status = 'Test Sent';
  reqItem.testMailSentAt = now.toISOString();

  const submitTime = new Date(reqItem.timestamp).getTime();
  reqItem.adminResponseDelay = formatDuration(now.getTime() - submitTime);

  saveRequests(requests);

  logNotification({
    type: 'TEST_SENT',
    recipients: [reqItem.senderEmail],
    subject: `[TEST MAILER] ${reqItem.projectName}`,
    summary: `Simulated test mailer sent via MailApp from ${reqItem.campaignFromEmail || 'events@elets.in'} to ${reqItem.senderEmail}.`,
    projectName: reqItem.projectName
  });

  res.json({ message: 'Test mail simulated and logged successfully', request: reqItem });
});

app.patch('/api/requests/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const requests = getRequests();
  const idx = requests.findIndex(r => r.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Request not found' });

  const reqItem = requests[idx];
  const prevStatus = reqItem.status;
  
  if ((status === 'Approved' || status === 'Rejected' || status === 'Completed') && prevStatus !== status) {
    const now = new Date();
    reqItem.decisionAt = now.toISOString();
    
    if (reqItem.testMailSentAt) {
      const testTime = new Date(reqItem.testMailSentAt).getTime();
      reqItem.approvalDelay = formatDuration(now.getTime() - testTime);
    } else {
      const submitTime = new Date(reqItem.timestamp).getTime();
      reqItem.approvalDelay = formatDuration(now.getTime() - submitTime);
    }

    const typeValue = status === 'Completed' ? 'COMPLETED' : (status as any).toUpperCase();

    logNotification({
      type: typeValue as any,
      recipients: ['vishal.kumar@elets.co.in'],
      subject: `[${status}] ${reqItem.projectName} - ${reqItem.senderName}`,
      summary: status === 'Completed'
        ? `Campaign bulk dispatch completed via ${reqItem.campaignFromEmail}. Turnaround delay: ${reqItem.approvalDelay}. Requester: ${reqItem.senderName}.`
        : `Decision ${status.toUpperCase()} recorded. Turnaround delay: ${reqItem.approvalDelay}. Requester: ${reqItem.senderName}.`,
      projectName: reqItem.projectName
    });
  }

  reqItem.status = status;
  saveRequests(requests);
  res.json(reqItem);
});

// Vite Middleware & Static Fallback
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Elets Mail Dispatch Tracker Server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
