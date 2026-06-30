export interface DispatchRequest {
  id: string;
  timestamp: string;
  senderName: string; // Requester / employee name
  senderEmail: string; // Requester email
  campaignFromEmail: string; // Which official Elets mailbox will send the bulk mail (e.g. events@elets.in)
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

export const SENDING_MAILBOXES = [
  'events@elets.in',
  'egov@elets.co.in',
  'bfsi@elets.in',
  'health@elets.in',
  'marketing@elets.co.in',
  'newsletter@elets.in',
  'webinar@elets.co.in',
  'no-reply@elets.co.in'
];

export const ADMIN_EMAIL = 'vishal.kumar@elets.co.in';

export const MANAGERS = [
  'Danish',
  'Shivam',
  'Ashif',
  'Anurag',
  'Krishna Singh'
];

export const MANAGER_EMAILS: Record<string, string> = {
  'Danish': 'danish@elets.co.in',
  'Shivam': 'shivam@elets.co.in',
  'Ashif': 'ashif@elets.co.in',
  'Anurag': 'anurag@elets.co.in',
  'Krishna Singh': 'krishna.singh@elets.co.in'
};

export type CurrentUserRole = 'Requester' | 'Manager' | 'Admin';

export interface UserContext {
  role: CurrentUserRole;
  name: string;
  email: string;
}
