import React from 'react';
import { Building2, CheckCircle2, AlertTriangle, ShieldCheck, Mail, Phone, ExternalLink } from 'lucide-react';
import { BANKS_CONFIG } from '../config/banks';

export default function BankSelector({ selectedBankId, onSelectBank }) {
  const selectedBank = BANKS_CONFIG.find((b) => b.id === selectedBankId) || BANKS_CONFIG[0];

  return (
    <section className="bank-selection-card">
      <div className="section-header-row">
        <div className="section-title-group">
          <div className="section-icon-badge">
            <Building2 size={20} className="text-navy" />
          </div>
          <div>
            <h2 className="section-title">Select Your Bank</h2>
            <p className="section-subtitle">
              Choose the bank from which your failed UPI transaction was debited.
            </p>
          </div>
        </div>

        {/* Verification Status Banner */}
        <div className="verification-badge-top">
          {selectedBank.email.isVerified && selectedBank.helpline.isVerified ? (
            <span className="badge-verified">
              <ShieldCheck size={14} />
              <span>Official Bank Verified</span>
            </span>
          ) : (
            <span className="badge-unverified">
              <AlertTriangle size={14} />
              <span>Details Under Verification</span>
            </span>
          )}
        </div>
      </div>

      {/* Select Dropdown (for quick selection or screen readers) */}
      <div className="dropdown-control-wrapper">
        <label htmlFor="bank-select-dropdown" className="field-label">
          Active Bank Selection
        </label>
        <div className="select-container">
          <select
            id="bank-select-dropdown"
            className="bank-dropdown"
            value={selectedBankId}
            onChange={(e) => onSelectBank(e.target.value)}
          >
            {BANKS_CONFIG.map((bank) => (
              <option key={bank.id} value={bank.id}>
                {bank.name} ({bank.shortName}) - {bank.email.isVerified ? '✓ Verified' : '⚠ Unverified'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Visual Bank Cards Grid */}
      <div className="bank-grid" role="radiogroup" aria-label="Supported Indian Banks">
        {BANKS_CONFIG.map((bank) => {
          const isSelected = bank.id === selectedBankId;
          const allVerified = bank.email.isVerified && bank.helpline.isVerified && bank.portal.isVerified;

          return (
            <div
              key={bank.id}
              role="radio"
              aria-checked={isSelected}
              tabIndex={0}
              className={`bank-card-tile ${isSelected ? 'active' : ''}`}
              onClick={() => onSelectBank(bank.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectBank(bank.id);
                }
              }}
            >
              <div className="bank-tile-top">
                <div
                  className="bank-avatar"
                  style={{
                    backgroundColor: bank.brandColor,
                    color: '#ffffff'
                  }}
                >
                  {bank.logoText}
                </div>
                <div className="bank-tile-info">
                  <div className="bank-tile-name">{bank.shortName}</div>
                  <div className="bank-tile-full">{bank.name}</div>
                </div>

                {isSelected && (
                  <div className="selection-indicator">
                    <CheckCircle2 size={18} className="check-icon" />
                  </div>
                )}
              </div>

              {/* Status Verification Tag */}
              <div className="bank-verification-tag">
                {allVerified ? (
                  <span className="verified-chip" title={bank.email.verifiedSource}>
                    <ShieldCheck size={12} />
                    <span>Verified Contact</span>
                  </span>
                ) : (
                  <span className="unverified-chip">
                    <AlertTriangle size={12} />
                    <span>Unverified Details</span>
                  </span>
                )}
              </div>

              {/* Fast preview of bank contact */}
              <div className="bank-quick-meta">
                <div className="quick-meta-item">
                  <Phone size={12} />
                  <span>{bank.helpline.display.split('/')[0].trim()}</span>
                </div>
                <div className="quick-meta-item">
                  <Mail size={12} />
                  <span className="truncate">{bank.email.primary}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Bank Verification Details Callout */}
      <div className="selected-bank-summary">
        <div className="summary-left">
          <div className="summary-title">
            Active Bank: <strong>{selectedBank.name}</strong>
          </div>
          <div className="summary-source">
            Verification Source: <em>{selectedBank.email.verifiedSource}</em>
          </div>
        </div>
        <div className="summary-right">
          <span className="tat-badge">
            TAT: {selectedBank.rbiTurnaroundTime.tatDays}
          </span>
        </div>
      </div>
    </section>
  );
}
