import React, { useState } from 'react';
import {
  Globe,
  ExternalLink,
  CheckCircle,
  Copy,
  Check,
  ShieldCheck,
  ClipboardList,
  AlertCircle
} from 'lucide-react';

export default function WebsiteCard({ bank, transaction, evaluation, onShowToast }) {
  const [copiedDetails, setCopiedDetails] = useState(false);

  const portal = bank.portal;

  // Format all details for easy pasting into bank portal web forms
  const handleCopyDetailsForPortal = async () => {
    const summaryText = `--- NEX PAY DISPUTE DETAILS SUMMARY ---
Bank: ${bank.name}
Transaction Type: ${transaction.txnType || 'p2p'}
Transaction Reference / UTR Number: ${transaction.referenceId || 'Pending entry'}
Transaction Date: ${transaction.txnDate || 'Pending entry'}
Status Check Date: ${transaction.checkDate || 'Pending entry'}
Amount Debited: ₹${transaction.amount || '0'}
RBI Reversal Deadline: ${evaluation?.deadline || 'Evaluate first'}
Days Past Deadline: ${evaluation?.days_late ?? 'Evaluate first'}
Eligible Delay Compensation: ₹${evaluation?.compensation_rupees ?? '0'}
Customer Name: ${transaction.name || 'N/A'}
Registered Mobile: ${transaction.mobile || 'N/A'}
----------------------------------------`;

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedDetails(true);
      onShowToast({
        type: 'success',
        title: 'Details Copied!',
        message: 'All transaction details copied. You can paste them directly into the bank portal form.'
      });
      setTimeout(() => setCopiedDetails(false), 2500);
    } catch (err) {
      onShowToast({
        type: 'error',
        message: 'Could not copy details.'
      });
    }
  };

  return (
    <div className="complaint-action-card portal-card">
      <div className="card-top-header">
        <div className="card-icon-wrapper portal-icon-bg">
          <Globe size={22} className="card-primary-icon" />
        </div>
        <div className="card-header-titles">
          <div className="card-step-badge teal-step">OPTION 3 • OFFICIAL WEB PORTAL</div>
          {/* Requirement 6: Card called "Visit Bank Complaint Portal" */}
          <h3 className="card-title">Visit Bank Complaint Portal</h3>
        </div>
      </div>

      <p className="card-description">
        File an online dispute ticket directly on {bank.name}'s official grievance redressal portal.
      </p>

      {/* Official URL display */}
      <div className="portal-url-box">
        <div className="portal-url-label">Official Grievance Redressal URL:</div>
        <div className="portal-url-display">
          <Globe size={14} className="portal-icon-inline" />
          <span className="portal-url-text">{portal.displayUrl}</span>
        </div>
        <div className="portal-category-tag">
          Category: <strong>{portal.category}</strong>
        </div>
      </div>

      {/* Requirement 6: Remind the user to keep transaction details ready */}
      <div className="checklist-reminder-box">
        <div className="checklist-title-row">
          <ClipboardList size={16} className="checklist-icon" />
          <h4 className="checklist-title">Keep These Details Ready:</h4>
        </div>
        <ul className="checklist-items">
          {portal.checklist.map((item, index) => (
            <li key={index} className="checklist-item">
              <CheckCircle size={13} className="check-bullet" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {/* Quick copy helper button */}
        <button
          type="button"
          onClick={handleCopyDetailsForPortal}
          className="btn-copy-all-details"
          title="Copy all entered transaction fields to clipboard for easy pasting into portal"
        >
          {copiedDetails ? <Check size={14} className="text-emerald" /> : <Copy size={14} />}
          <span>{copiedDetails ? 'Details Copied for Form' : 'Copy All Details for Web Form'}</span>
        </button>
      </div>

      {/* Visit Bank Complaint Portal Button */}
      <div className="card-actions-group">
        <a
          href={portal.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary-action btn-visit-portal"
          id="btn-visit-portal"
          onClick={() => {
            onShowToast({
              type: 'info',
              title: 'Opening Bank Portal',
              message: `Navigating to ${bank.name}'s verified complaint portal in a new tab.`
            });
          }}
        >
          <span>Open {bank.shortName} Complaint Portal</span>
          <ExternalLink size={17} className="btn-icon" />
        </a>

        <div className="portal-verification-footer">
          <ShieldCheck size={13} className="text-emerald" />
          <span>{portal.verifiedSource}</span>
        </div>
      </div>
    </div>
  );
}
