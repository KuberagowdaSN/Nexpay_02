import React, { useState, useEffect } from 'react';
import {
  X,
  Copy,
  Check,
  Send,
  Mail,
  ShieldCheck,
  Info
} from 'lucide-react';
import { parseComplaintLetter, generateGmailComposeUrl } from '../utils/emailTemplate';

export default function EmailPreviewModal({
  isOpen,
  onClose,
  generatedLetter,
  bank,
  onShowToast
}) {
  const [subjectText, setSubjectText] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const parsed = parseComplaintLetter(generatedLetter);
      setSubjectText(parsed.subject);
      setBodyText(parsed.body);
      setCopied(false);
    }
  }, [isOpen, generatedLetter]);

  if (!isOpen) return null;

  const recipientEmail = bank.email.primary;
  const ccEmail = bank.email.escalation || '';

  const handleCopy = async () => {
    const fullMessage = `To: ${recipientEmail}${ccEmail ? `\nCC: ${ccEmail}` : ''}\nSubject: ${subjectText}\n\n${bodyText}`;
    try {
      await navigator.clipboard.writeText(fullMessage);
      setCopied(true);
      onShowToast({
        type: 'success',
        title: 'Copied to Clipboard!',
        message: 'The email draft and recipient details have been copied.'
      });
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      onShowToast({
        type: 'error',
        message: 'Could not copy to clipboard.'
      });
    }
  };

  const handleLaunchEmailClient = () => {
    const gmailUrl = generateGmailComposeUrl(recipientEmail, subjectText, bodyText, ccEmail);
    let opened = false;
    try {
      const newTab = window.open(gmailUrl, '_blank');
      if (newTab && !newTab.closed) {
        opened = true;
        try { newTab.focus(); } catch (e) {}
      }
    } catch (err) {
      opened = false;
    }

    if (opened) {
      onClose();
      onShowToast({
        type: 'success',
        title: 'Opening Gmail',
        message: 'Opened Gmail in a new tab with your complaint ready for review.'
      });
    } else {
      onShowToast({
        type: 'error',
        title: 'Could Not Open Gmail',
        message: 'Pop-up was blocked. Please click "Copy Full Draft" to copy the complaint.'
      });
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon-badge">
              <Mail size={18} className="text-purple" />
            </div>
            <div>
              <h3 className="modal-title">Review Formal Bank Complaint Draft</h3>
              <p className="modal-subtitle">
                Inspect or modify the generated draft below before opening Gmail.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          <div className="email-meta-fields">
            <div className="meta-field-row">
              <span className="meta-tag">TO:</span>
              <span className="meta-val font-bold">{recipientEmail}</span>
              <span className="meta-badge-verified">
                <ShieldCheck size={12} /> Verified
              </span>
            </div>
            {ccEmail && (
              <div className="meta-field-row">
                <span className="meta-tag">CC:</span>
                <span className="meta-val">{ccEmail}</span>
                <span className="meta-subnote">(Nodal Redressal)</span>
              </div>
            )}
            <div className="meta-field-row">
              <span className="meta-tag">SUBJECT:</span>
              <input
                type="text"
                className="modal-subject-input font-bold"
                value={subjectText}
                onChange={(e) => setSubjectText(e.target.value)}
              />
            </div>
          </div>

          <div className="draft-body-wrapper">
            <label className="field-label">Complaint Body (Fully Editable):</label>
            <textarea
              className="modal-body-textarea text-mono"
              rows={14}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
            />
          </div>

          <div className="modal-rbi-notice">
            <Info size={15} className="text-purple" />
            <span>
              This complaint was generated using RBI Circular DPSS.CO.PD No.629/02.01.014/2019-20 rules.
              Gmail will open in a new tab so you can review and click send manually.
            </span>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="modal-footer">
          <button
            type="button"
            className="btn-modal-secondary"
            onClick={handleCopy}
          >
            {copied ? <Check size={16} className="text-emerald" /> : <Copy size={16} />}
            <span>{copied ? 'Copied to Clipboard' : 'Copy Full Draft'}</span>
          </button>

          <div className="modal-footer-right">
            <button
              type="button"
              className="btn-modal-cancel"
              onClick={onClose}
            >
              Close
            </button>
            <button
              type="button"
              className="btn-modal-send"
              onClick={handleLaunchEmailClient}
            >
              <Send size={16} />
              <span>Open in Gmail</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
