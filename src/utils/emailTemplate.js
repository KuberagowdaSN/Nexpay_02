/**
 * Utility functions for parsing backend-generated complaint letters
 * and constructing Gmail / mailto compose URLs.
 */

export const parseComplaintLetter = (letter) => {
  if (!letter || typeof letter !== 'string') {
    return { subject: '', body: '', fullLetter: '' };
  }

  const normalized = letter.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const firstLine = lines[0] || '';

  if (firstLine.toLowerCase().startsWith('subject:')) {
    const subject = firstLine.slice('subject:'.length).trim();
    const rest = lines.slice(1).join('\n').replace(/^\n+/, '');
    return {
      subject,
      body: rest,
      fullLetter: normalized
    };
  }

  return {
    subject: '',
    body: normalized,
    fullLetter: normalized
  };
};

export const generateGmailComposeUrl = (email, subject, body, cc) => {
  const cleanEmail = email || '';
  const params = [
    'view=cm',
    'fs=1',
    `to=${encodeURIComponent(cleanEmail)}`,
    `su=${encodeURIComponent(subject || '')}`,
    `body=${encodeURIComponent(body || '')}`
  ];

  if (cc) {
    params.push(`cc=${encodeURIComponent(cc)}`);
  }

  return `https://mail.google.com/mail/?${params.join('&')}`;
};

export const generateMailtoUrl = (email, subject, body, cc) => {
  const cleanEmail = email || '';
  const params = [
    `subject=${encodeURIComponent(subject || '')}`,
    `body=${encodeURIComponent(body || '')}`
  ];

  if (cc) {
    params.push(`cc=${encodeURIComponent(cc)}`);
  }

  return `mailto:${cleanEmail}?${params.join('&')}`;
};
