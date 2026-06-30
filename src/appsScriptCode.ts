/**
 * @fileoverview Complete Code.gs Google Apps Script file for Elets Technomedia Mail Dispatch Tracker.
 * Copy this entire block into your Google Sheet -> Extensions -> Apps Script editor.
 */

export const APPS_SCRIPT_CODE_GS = `/**
 * ============================================================================
 * ELETS TECHNOMEDIA - BULK EMAIL CAMPAIGN DISPATCH TRACKER & APPROVAL LAYER
 * Production Code.gs (Container-Bound Apps Script)
 * ============================================================================
 * 
 * SETUP INSTRUCTIONS:
 * 1. Open your Google Sheet -> Extensions -> Apps Script.
 * 2. Delete any default code in Code.gs and paste this entire script.
 * 3. Save the project (Ctrl + S / Cmd + S).
 * 4. Return to your Google Sheet and reload the page.
 * 5. Click the new menu: "Mail Dispatch" -> "Setup / repair sheet" (run once).
 * 6. Authorize Gmail & Google Drive permissions when prompted.
 * 7. ADD INSTALLABLE EDIT TRIGGER (Required for automated approval emails):
 *    - In the Apps Script editor left sidebar, click "Triggers" (alarm clock icon).
 *    - Click "Add Trigger" (bottom right).
 *    - Choose which function to run: onEditHandler
 *    - Choose which deployment should run: Head
 *    - Select event source: From spreadsheet
 *    - Select event type: On edit
 *    - Click Save.
 * ============================================================================
 */

// ============================================================================
// CONFIGURATION CONSTANTS
// ============================================================================
const SHEET_NAME = 'Requests';
const ADMIN_EMAIL = 'vishal.kumar@elets.co.in'; // Notified on submit, test sent, approve, and reject
const MANAGERS = ['Danish', 'Shivam', 'Ashif', 'Anurag', 'Krishna Singh'];

// Verify exact corporate email addresses for each manager below
const MANAGER_EMAILS = {
  'Danish': 'danish@elets.co.in',
  'Shivam': 'shivam@elets.co.in',
  'Ashif': 'ashif@elets.co.in',
  'Anurag': 'anurag@elets.co.in',
  'Krishna Singh': 'krishna.singh@elets.co.in'
};

// 1-Indexed Column Map (Single Source of Truth)
const COL = {
  TIMESTAMP: 1,
  SENDER_NAME: 2,
  SENDER_EMAIL: 3,
  MANAGER: 4,
  PROJECT_NAME: 5,
  COMMENTS: 6,
  MAILER_HTML_LINK: 7,
  RECIPIENT_DATA_LINK: 8,
  STATUS: 9,
  TEST_MAIL_SENT_AT: 10,
  ADMIN_RESPONSE_DELAY: 11,
  DECISION_AT: 12,
  APPROVAL_DELAY: 13
};

const HEADERS = [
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

const STATUS_OPTIONS = ['New', 'Pending', 'Test Sent', 'Approved', 'Rejected'];

/**
 * Builds the custom "Mail Dispatch" menu when the spreadsheet is opened.
 */
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('Mail Dispatch')
    .addItem('Setup / repair sheet', 'setupOrRepairSheet')
    .addSeparator()
    .addItem('Submit selected request', 'submitSelectedRequest')
    .addItem('Send test mail for selected request', 'sendTestMailForSelectedRequest')
    .addToUi();
}

/**
 * Ensures the "Requests" sheet exists with exact bold frozen headers and Status data-validation.
 * Safe to run repeatedly.
 */
function setupOrRepairSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  // Set header row
  const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
  headerRange.setValues([HEADERS]);
  headerRange.setFontWeight('bold');
  headerRange.setBackground('#1E293B'); // Slate 800
  headerRange.setFontColor('#FFFFFF');
  
  // Freeze header row
  sheet.setFrozenRows(1);

  // Set column widths for better legibility
  sheet.setColumnWidth(COL.TIMESTAMP, 150);
  sheet.setColumnWidth(COL.SENDER_NAME, 140);
  sheet.setColumnWidth(COL.SENDER_EMAIL, 180);
  sheet.setColumnWidth(COL.PROJECT_NAME, 240);
  sheet.setColumnWidth(COL.COMMENTS, 200);
  sheet.setColumnWidth(COL.MAILER_HTML_LINK, 180);
  sheet.setColumnWidth(COL.STATUS, 120);

  // Apply data validation for Status column (Row 2 to max rows)
  const maxRows = Math.max(sheet.getMaxRows(), 100);
  const statusRange = sheet.getRange(2, COL.STATUS, maxRows - 1, 1);
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(STATUS_OPTIONS, true)
    .setAllowInvalid(false)
    .build();
  statusRange.setDataValidation(rule);

  // Apply Manager data validation
  const managerRange = sheet.getRange(2, COL.MANAGER, maxRows - 1, 1);
  const managerRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(MANAGERS, true)
    .setAllowInvalid(true)
    .build();
  managerRange.setDataValidation(managerRule);

  SpreadsheetApp.getUi().alert('Success', 'Sheet "' + SHEET_NAME + '" initialized and verified successfully.', SpreadsheetApp.getUi().ButtonSet.OK);
}

/**
 * Helper utility to format milliseconds into human readable Xh Ym or Ym.
 */
function formatDurationReadable(msDuration) {
  if (!msDuration || isNaN(msDuration) || msDuration < 0) return '0m';
  const totalMins = Math.floor(msDuration / 60000);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours > 0) {
    return hours + 'h ' + (mins < 10 ? '0' + mins : mins) + 'm';
  }
  return mins + 'm';
}

/**
 * MENU ACTION: Submit selected request. Operates on active row.
 */
function submitSelectedRequest() {
  const ui = SpreadsheetApp.getUi();
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  
  if (sheet.getName() !== SHEET_NAME) {
    ui.alert('Error', 'Please select a row in the "' + SHEET_NAME + '" sheet.', ui.ButtonSet.OK);
    return;
  }

  const row = sheet.getActiveCell().getRow();
  if (row < 2) {
    ui.alert('Error', 'Cannot submit header row. Please select a valid data row.', ui.ButtonSet.OK);
    return;
  }

  const rowData = sheet.getRange(row, 1, 1, HEADERS.length).getValues()[0];
  const senderName = String(rowData[COL.SENDER_NAME - 1]).trim();
  const senderEmail = String(rowData[COL.SENDER_EMAIL - 1]).trim();
  const managerName = String(rowData[COL.MANAGER - 1]).trim();
  const projectName = String(rowData[COL.PROJECT_NAME - 1]).trim();
  const comments = String(rowData[COL.COMMENTS - 1]).trim();
  const mailerLink = String(rowData[COL.MAILER_HTML_LINK - 1]).trim();
  const dataLink = String(rowData[COL.RECIPIENT_DATA_LINK - 1]).trim();

  // Validate required fields
  if (!senderName || !senderEmail || !managerName || !projectName || !mailerLink) {
    ui.alert(
      'Validation Failed',
      'Please fill in all required fields before submitting:\\n' +
      '- Sender Name\\n- Sender Email\\n- Manager\\n- Project Name\\n- Mailer HTML Link',
      ui.ButtonSet.OK
    );
    return;
  }

  const now = new Date();
  
  // Set Timestamp and Status = Pending
  sheet.getRange(row, COL.TIMESTAMP).setValue(now);
  sheet.getRange(row, COL.STATUS).setValue('Pending');

  // Notify Chosen Manager and Admin
  const managerEmail = MANAGER_EMAILS[managerName];
  const recipients = [ADMIN_EMAIL];
  if (managerEmail) {
    recipients.push(managerEmail);
  }

  const subject = '[CAMPAIGN SUBMISSION] ' + projectName + ' (' + senderName + ')';
  const body = 
    'New bulk email campaign dispatch request submitted for review.\\n\\n' +
    'Project: ' + projectName + '\\n' +
    'Requester: ' + senderName + ' - ' + senderEmail + '\\n' +
    'Assigned Manager: ' + managerName + '\\n' +
    'Comments: ' + (comments || 'None') + '\\n\\n' +
    'Mailer HTML Link: ' + mailerLink + '\\n' +
    'Recipient Data Link: ' + (dataLink || 'Not provided') + '\\n\\n' +
    'Open the Google Sheet to review and trigger test mailer.';

  try {
    MailApp.sendEmail({
      to: recipients.join(','),
      subject: subject,
      body: body
    });
  } catch (err) {
    Logger.log('Email send notification error: ' + err.message);
  }

  SpreadsheetApp.getActiveSpreadsheet().toast('Request for "' + projectName + '" submitted and team notified.', 'Success', 5);
}

/**
 * MENU ACTION: Send test mail for selected request. Operates on active row.
 */
function sendTestMailForSelectedRequest() {
  const ui = SpreadsheetApp.getUi();
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  
  if (sheet.getName() !== SHEET_NAME) return;
  const row = sheet.getActiveCell().getRow();
  if (row < 2) {
    ui.alert('Error', 'Please select a valid request row.', ui.ButtonSet.OK);
    return;
  }

  const rowData = sheet.getRange(row, 1, 1, HEADERS.length).getValues()[0];
  const timestampVal = rowData[COL.TIMESTAMP - 1];
  const senderName = String(rowData[COL.SENDER_NAME - 1]).trim();
  const senderEmail = String(rowData[COL.SENDER_EMAIL - 1]).trim();
  const projectName = String(rowData[COL.PROJECT_NAME - 1]).trim();
  const mailerLink = String(rowData[COL.MAILER_HTML_LINK - 1]).trim();

  if (!senderEmail || !mailerLink) {
    ui.alert('Error', 'Sender Email and Mailer HTML Link are required to send test mail.', ui.ButtonSet.OK);
    return;
  }

  let htmlContent = '';
  // Extract Drive File ID regex
  const fileIdMatch = mailerLink.match(/[-\\w]{25,}/);
  if (fileIdMatch) {
    try {
      const file = DriveApp.getFileById(fileIdMatch[0]);
      htmlContent = file.getBlob().getDataAsString();
    } catch (e) {
      ui.alert('Drive Read Warning', 'Could not read HTML file directly from Google Drive (' + e.message + '). Sending default notification wrapper instead.', ui.ButtonSet.OK);
      htmlContent = '<div style="font-family:sans-serif;padding:20px;border:1px solid #ccc;"><h3>Test Mailer Preview</h3><p>Could not extract Drive HTML blob directly. Please verify sharing permissions for link:</p><p><a href="' + mailerLink + '">' + mailerLink + '</a></p></div>';
    }
  } else {
    ui.alert('Warning', 'Could not identify valid Google Drive File ID in URL. Sending link wrapper.', ui.ButtonSet.OK);
    htmlContent = '<p>Please review campaign HTML mailer at: <a href="' + mailerLink + '">' + mailerLink + '</a></p>';
  }

  const testSubject = '[TEST MAILER] ' + projectName;

  try {
    MailApp.sendEmail({
      to: senderEmail,
      subject: testSubject,
      htmlBody: htmlContent
    });
  } catch (err) {
    ui.alert('Email Error', 'Failed to send test mailer: ' + err.message, ui.ButtonSet.OK);
    return;
  }

  const now = new Date();
  sheet.getRange(row, COL.STATUS).setValue('Test Sent');
  sheet.getRange(row, COL.TEST_MAIL_SENT_AT).setValue(now);

  // Calculate Admin Response Delay
  if (timestampVal instanceof Date) {
    const delayMs = now.getTime() - timestampVal.getTime();
    sheet.getRange(row, COL.ADMIN_RESPONSE_DELAY).setValue(formatDurationReadable(delayMs));
  }

  // Notify Sender
  try {
    MailApp.sendEmail({
      to: senderEmail,
      subject: '[ACTION REQUIRED] Test Mailer Sent for ' + projectName,
      body: 'Hello ' + senderName + ',\\n\\n' +
            'Your test mailer for "' + projectName + '" has been dispatched to your inbox: ' + senderEmail + '.\\n\\n' +
            'Once you have reviewed the rendering and links on mobile & desktop, please open the Requests Sheet and update your row\\'s Status dropdown to "Approved" or "Rejected".'
    });
  } catch (e) {}

  SpreadsheetApp.getActiveSpreadsheet().toast('Test mail dispatched to ' + senderEmail, 'Test Sent', 5);
}

/**
 * INSTALLABLE TRIGGER HANDLER: onEditHandler(e)
 * Fires when status dropdown is changed to Approved or Rejected.
 */
function onEditHandler(e) {
  if (!e || !e.range) return;
  const range = e.range;
  const sheet = range.getSheet();
  
  if (sheet.getName() !== SHEET_NAME) return;
  if (range.getColumn() !== COL.STATUS) return; // Ignore non-status column edits
  if (range.getRow() < 2) return;

  const newValue = String(e.value || '').trim();
  const oldValue = String(e.oldValue || '').trim();

  // Ignore non-transitions or same values
  if (newValue === oldValue || !newValue) return;
  if (newValue !== 'Approved' && newValue !== 'Rejected') return;

  const row = range.getRow();
  const rowData = sheet.getRange(row, 1, 1, HEADERS.length).getValues()[0];
  const senderName = String(rowData[COL.SENDER_NAME - 1]).trim();
  const projectName = String(rowData[COL.PROJECT_NAME - 1]).trim();
  const testMailSentAtVal = rowData[COL.TEST_MAIL_SENT_AT - 1];
  const timestampVal = rowData[COL.TIMESTAMP - 1];

  const now = new Date();
  sheet.getRange(row, COL.DECISION_AT).setValue(now);

  let approvalDelayStr = 'N/A';
  if (testMailSentAtVal instanceof Date) {
    approvalDelayStr = formatDurationReadable(now.getTime() - testMailSentAtVal.getTime());
    sheet.getRange(row, COL.APPROVAL_DELAY).setValue(approvalDelayStr);
  } else if (timestampVal instanceof Date) {
    approvalDelayStr = formatDurationReadable(now.getTime() - timestampVal.getTime());
    sheet.getRange(row, COL.APPROVAL_DELAY).setValue(approvalDelayStr);
  }

  // Email admin the outcome
  const adminSubject = '[' + newValue + '] ' + projectName + ' - ' + senderName;
  const adminBody = 
    'Campaign dispatch decision logged via Sheets tracking portal.\\n\\n' +
    'Decision: ' + newValue.toUpperCase() + '\\n' +
    'Project: ' + projectName + '\\n' +
    'Requester: ' + senderName + '\\n' +
    'Decision Recorded At: ' + now.toLocaleString() + '\\n' +
    'Approval Turnaround Time: ' + approvalDelayStr + '\\n\\n' +
    (newValue === 'Approved' ? 'Ready for bulk dispatch team handover.' : 'Campaign requires revision.');

  try {
    MailApp.sendEmail({
      to: ADMIN_EMAIL,
      subject: adminSubject,
      body: adminBody
    });
  } catch (err) {
    Logger.log('Admin decision notification error: ' + err.message);
  }
}
`;
