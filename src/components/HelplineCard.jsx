import React, { useState } from 'react';
import {
  PhoneCall,
  Phone,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Copy,
  Check,
  Headphones,
  Info
} from 'lucide-react';

export default function HelplineCard({ bank, onShowToast }) {
  const [copiedPhone, setCopiedPhone] = useState(false);

  const helpline = bank.helpline;
  const isWorkingHoursVerified = helpline.isVerified && !!helpline.workingHours;

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(helpline.dialNumber);
      setCopiedPhone(true);
      onShowToast({
        type: 'success',
        title: 'Number Copied!',
        message: `${bank.shortName} helpline number (${helpline.dialNumber}) copied to clipboard.`
      });
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch (err) {
      onShowToast({
        type: 'error',
        message: 'Could not copy phone number.'
      });
    }
  };

  return (
    <div className="complaint-action-card helpline-card">
      <div className="card-top-header">
        <div className="card-icon-wrapper helpline-icon-bg">
          <PhoneCall size={22} className="card-primary-icon" />
        </div>
        <div className="card-header-titles">
          <div className="card-step-badge blue-step">OPTION 2 • IMMEDIATE PHONE SUPPORT</div>
          {/* Requirement 5: Card called "Call Bank Helpline" */}
          <h3 className="card-title">Call Bank Helpline</h3>
        </div>
      </div>

      <p className="card-description">
        Connect directly with {bank.name}'s customer care unit to log a failed UPI payment dispute over phone.
      </p>

      {/* Primary Helpline Number Display */}
      <div className="helpline-display-box">
        <div className="helpline-label-row">
          <span className="helpline-label">Official Toll-Free Number</span>
          <button
            type="button"
            className="btn-tiny-copy"
            onClick={handleCopyPhone}
            title="Copy helpline number"
          >
            {copiedPhone ? <Check size={12} /> : <Copy size={12} />}
            <span>{copiedPhone ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <div className="helpline-digits-row">
          <span className="helpline-digits">{helpline.display}</span>
        </div>

        {/* Display Working Hours ONLY when verified */}
        {isWorkingHoursVerified ? (
          <div className="working-hours-badge verified">
            <Clock size={13} className="hours-icon" />
            <span>Working Hours: <strong>{helpline.workingHours}</strong></span>
          </div>
        ) : (
          <div className="working-hours-badge unverified">
            <AlertTriangle size={13} />
            <span>Working hours: Unverified. Check bank website.</span>
          </div>
        )}
      </div>

      {/* IVR Guidance Hint */}
      {helpline.ivrHint && (
        <div className="ivr-hint-card">
          <div className="ivr-hint-header">
            <Headphones size={14} className="text-navy" />
            <span>Recommended IVR Path:</span>
          </div>
          <div className="ivr-hint-body">{helpline.ivrHint}</div>
        </div>
      )}

      {/* Call Now Button with tel: link */}
      <div className="card-actions-group">
        <a
          href={`tel:${helpline.dialNumber}`}
          className="btn-primary-action btn-call-now"
          id="btn-call-helpline"
          onClick={() => {
            onShowToast({
              type: 'info',
              title: 'Opening Phone Dialer',
              message: `Calling ${bank.shortName} official helpline: ${helpline.dialNumber}`
            });
          }}
        >
          <PhoneCall size={18} className="btn-icon" />
          <span>Call Now ({helpline.dialNumber})</span>
        </a>

        <div className="helpline-verification-footer">
          <ShieldCheck size={13} className="text-emerald" />
          <span>Verified against {helpline.verifiedSource}</span>
        </div>
      </div>
    </div>
  );
}
