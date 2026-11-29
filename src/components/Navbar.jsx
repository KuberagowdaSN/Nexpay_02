import React from 'react';
import { ShieldCheck, ArrowUpRight, Scale, Clock, Lock } from 'lucide-react';

export default function Navbar({ onOpenRbiModal }) {
  return (
    <header className="nexpay-navbar">
      <div className="navbar-container">
        {/* Brand Logo & Name */}
        <div className="navbar-brand">
          <div className="brand-logo-wrapper">
            <div className="brand-icon-shield">
              <span className="brand-symbol">N</span>
            </div>
            <div className="brand-glow"></div>
          </div>
          <div className="brand-meta">
            <div className="brand-title-row">
              <span className="brand-name">NEX PAY</span>
              <span className="brand-badge">COMPLAINT DESK</span>
            </div>
            <span className="brand-tagline">Bank Grievance & Dispute Redressal</span>
          </div>
        </div>

        {/* Right Badges / Compliance Indicators */}
        <div className="navbar-actions">
          <button 
            type="button" 
            className="compliance-pill"
            onClick={onOpenRbiModal}
            title="Click to view RBI T+1 TAT Guidelines & Compensation Rules"
          >
            <Scale size={15} className="compliance-icon" />
            <span className="compliance-text">RBI Mandate: T+1 Reversal</span>
            <span className="compensation-chip">₹100/day</span>
          </button>

          <div className="security-pill">
            <ShieldCheck size={15} className="shield-icon" />
            <span>Official Verified Contacts</span>
          </div>
        </div>
      </div>
    </header>
  );
}
