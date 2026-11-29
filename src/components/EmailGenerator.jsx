
import React, { useState } from 'react';
import {
  Mail,
  Send,
  Copy,
  Check,
  ShieldCheck,
  FileCheck,
  AlertCircle
} from 'lucide-react';

import { generateGmailComposeUrl } from '../utils/emailTemplate';

export default function EmailGenerator({
  bank,
  generatedLetter = '',
  onShowToast,
  onOpenPreview
}) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedSubject, setCopiedSubject] = useState(false);

  const recipientEmail = bank?.email?.primary || '';
  const ccEmail = bank?.email?.escalation || '';

  const subject = `Bank Complaint - ${bank.name}`;
  const body = generatedLetter || '';

  const showToast = (type, title, message) => {
    onShowToast?.({ type, title, message });
  };

  const handleOpenGmail = () => {
    if (!recipientEmail) {
      showToast(
        'error',
        'Email Address Missing',
        'This bank does not have a configured complaint email address.'
      );
      return;
    }

    const gmailUrl = generateGmailComposeUrl(
      recipientEmail,
      subject,
      body,
      ccEmail
    );

    window.open(gmailUrl, '_blank');

    showToast(
      'success',
      'Gmail Opened',
      'Review the email in Gmail before sending.'
    );
  };

  const handleCopyEmailDetails = async () => {
    const text =
      `To: ${recipientEmail}` +
      `${ccEmail ? `\nCC: ${ccEmail}` : ''}` +
      `\nSubject: ${subject}` +
      `\n\n${body}`;

    try {
      await navigator.clipboard.writeText(text);

      setCopiedEmail(true);

      showToast(
        'success',
        'Copied',
        'Email details copied to clipboard.'
      );

      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      showToast(
        'error',
        'Copy Failed',
        'Unable to copy email details.'
      );
    }
  };

  const handleCopySubject = async () => {
    try {
      await navigator.clipboard.writeText(subject);

      setCopiedSubject(true);

      showToast(
        'success',
        'Subject Copied',
        'Email subject copied.'
      );

      setTimeout(() => setCopiedSubject(false), 2000);
    } catch {
      showToast(
        'error',
        'Copy Failed',
        'Unable to copy subject.'
      );
    }
  };

  return (
    <div className="complaint-action-card email-card">

      {/* Header */}
      <div className="card-top-header">

        <div className="card-icon-wrapper email-icon-bg">
          <Mail size={22} className="card-primary-icon" />
        </div>

        <div className="card-header-titles">

          <div className="card-step-badge">
            OPTION 1 • EMAIL
          </div>

          <h3 className="card-title">
            Send Formal Grievance Email
          </h3>

        </div>
      </div>

      <p className="card-description">
        Prepare an email to your bank's official grievance
        department using Gmail.
      </p>

      {/* Recipient Details */}
      <div className="recipient-box">

        <div className="recipient-row">
          <span className="recipient-label">
            To (Official Grievance):
          </span>

          <span className="recipient-email">
            {recipientEmail || 'Email address not configured'}
          </span>
        </div>

        {ccEmail && (
          <div className="recipient-row secondary">
            <span className="recipient-label">
              CC (Escalation / Nodal):
            </span>

            <span className="recipient-email">
              {ccEmail}
            </span>
          </div>
        )}

        <div className="recipient-verification">
          <ShieldCheck size={13} className="text-emerald" />

          <span>
            {bank.email.isVerified
              ? `Verified against ${bank.email.verifiedSource}`
              : 'Please verify contact details before sending'}
          </span>
        </div>

      </div>

      {/* Subject */}
      <div className="subject-preview-box">

        <div className="subject-header">

          <span className="subject-label">
            Email Subject:
          </span>

          <button
            type="button"
            className="btn-tiny-copy"
            onClick={handleCopySubject}
          >
            {copiedSubject
              ? <Check size={12} />
              : <Copy size={12} />}

            <span>
              {copiedSubject ? 'Copied' : 'Copy'}
            </span>
          </button>

        </div>

        <div className="subject-text">
          {subject}
        </div>

      </div>

      {/* Integration Status */}
      <div className="generated-complaint-box">

        <div className="generated-complaint-header">
          <span className="subject-label">
            Complaint Letter
          </span>
        </div>

        <div className="generated-complaint-empty">

          <AlertCircle size={16} />

          <span>
            {body
              ? 'Complaint received from the complaint-generation module.'
              : 'The complaint letter will be connected from the complaint-generation module during integration.'}
          </span>

        </div>

      </div>

      {/* Actions */}
      <div className="card-actions-group">

        <button
          type="button"
          onClick={handleOpenGmail}
          className="btn-primary-action btn-send-email"
          id="btn-send-complaint"
        >
          <Send size={18} className="btn-icon" />

          <span>Open Gmail</span>
        </button>

        <div className="secondary-buttons-row">

          <button
            type="button"
            onClick={handleCopyEmailDetails}
            className="btn-secondary-action btn-copy-email"
            id="btn-copy-email"
          >
            {copiedEmail
              ? <Check size={16} className="text-emerald" />
              : <Copy size={16} />}

            <span>
              {copiedEmail
                ? 'Copied'
                : 'Copy Email Details'}
            </span>
          </button>

          {body && (
            <button
              type="button"
              onClick={onOpenPreview}
              className="btn-secondary-action btn-preview-email"
            >
              <FileCheck size={16} />

              <span>Preview Complaint</span>
            </button>
          )}

        </div>

      </div>

      {/* Footer */}
      <div className="card-footer-notice">
        <FileCheck size={13} />

        <span>
          Gmail opens with the recipient and subject prepared.
          Review the email and send it yourself.
        </span>
      </div>

    </div>
  );
}
