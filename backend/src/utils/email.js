const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}
const logFile = path.join(logDir, 'emails.log');

const sendEmail = async ({ to, subject, html }) => {
  const emailApiKey = process.env.EMAIL_API_KEY;

  if (!emailApiKey) {
    const logEntry = `
========================================
[EMAIL SENT]
Timestamp: ${new Date().toISOString()}
To: ${to}
Subject: ${subject}
Content:
${html}
========================================
`;
    fs.appendFileSync(logFile, logEntry);
    console.log(`[MOCK EMAIL] Email sent to ${to}. Subject: ${subject}. Check backend/logs/emails.log`);
    return { success: true, mock: true };
  }

  // Real API key configured
  try {
    console.log(`[EMAIL] Real API key configured, but no external mailer library installed. Logging instead to keep flow safe. Target: ${to}, Subject: ${subject}`);
    const logEntry = `[REAL API KEY PRESENT - MOCK SENT] To: ${to}, Subject: ${subject}`;
    fs.appendFileSync(logFile, logEntry + '\n');
    return { success: true, mock: true };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendEmail
};
