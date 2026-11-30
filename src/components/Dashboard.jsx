import React, { useState } from 'react';
import { ArrowRight, Scale } from 'lucide-react';

import BankSelector from './BankSelector';
import EmailGenerator from './EmailGenerator';
import HelplineCard from './HelplineCard';
import WebsiteCard from './WebsiteCard';
import EmailPreviewModal from './EmailPreviewModal';
import RbiModal from './RbiModal';

import {
  DEFAULT_BANK_ID,
  getBankById
} from '../config/banks';

export default function Dashboard({ onShowToast }) {
  const [selectedBankId, setSelectedBankId] = useState(DEFAULT_BANK_ID);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isRbiModalOpen, setIsRbiModalOpen] = useState(false);

  const selectedBank = getBankById(selectedBankId);

  const handleSelectBank = (bankId) => {
    setSelectedBankId(bankId);

    const bank = getBankById(bankId);

    onShowToast({
      type: 'info',
      title: 'Bank Selected',
      message: `Switched active bank to ${bank.name}`
    });
  };

  return (
    <main className="nexpay-dashboard-container">

      {/* Hero Section */}
      <section className="dashboard-hero">
        <div className="hero-content">

          <div className="hero-badge">
            <span className="hero-badge-dot"></span>
            <span>Fintech Dispute Redressal Desk</span>
          </div>

          <h1 className="hero-heading">
            Bank Complaint Assistance
          </h1>

          <p className="hero-subtitle">
            Find the right channel to submit your bank complaint.
          </p>

          <p className="hero-description">
            Select your bank and access its complaint email,
            customer helpline and official grievance portal.
          </p>

          <div className="hero-stats-row">

            <div className="hero-stat-item">
              <span className="stat-value">12 Banks</span>
              <span className="stat-label">
                Bank Contact Directory
              </span>
            </div>

            <div className="stat-divider"></div>

            <div className="hero-stat-item">
              <span className="stat-value">Email</span>
              <span className="stat-label">
                Complaint Submission
              </span>
            </div>

            <div className="stat-divider"></div>

            <div className="hero-stat-item">
              <span className="stat-value">RBI</span>
              <span className="stat-label">
                Escalation Information
              </span>
            </div>

          </div>
        </div>
      </section>

      {/* Main Dashboard */}
      <div className="dashboard-grid">

        {/* Left Column */}
        <div className="dashboard-column-left">

          <BankSelector
            selectedBankId={selectedBankId}
            onSelectBank={handleSelectBank}
          />

        </div>

        {/* Right Column */}
        <div className="dashboard-column-right">

          <div className="complaint-options-header">

            <div className="options-title-group">

              <h2 className="options-heading">
                Complaint Submission Options
              </h2>

              <p className="options-subheading">
                Choose a grievance channel for {selectedBank.shortName}.
              </p>

            </div>

          </div>

          <div className="complaint-cards-stack">

            <EmailGenerator
              bank={selectedBank}
              generatedLetter=""
              onShowToast={onShowToast}
              onOpenPreview={() => setIsPreviewOpen(true)}
            />

            <HelplineCard
              bank={selectedBank}
              onShowToast={onShowToast}
            />

            <WebsiteCard
              bank={selectedBank}
              onShowToast={onShowToast}
            />

          </div>

        </div>

      </div>

      {/* RBI Consumer Rights Banner */}
      <section className="consumer-rights-banner">

        <div className="banner-left">

          <div className="banner-icon-bg">
            <Scale size={24} className="text-purple" />
          </div>

          <div>

            <h3 className="banner-title">
              Know Your Consumer Rights
            </h3>

            <p className="banner-desc">
              If your bank does not resolve your complaint within
              the prescribed period, you may be eligible to escalate
              through the RBI Integrated Ombudsman Scheme,
              subject to eligibility requirements.
            </p>

          </div>

        </div>

        <button
          type="button"
          className="btn-view-rbi"
          onClick={() => setIsRbiModalOpen(true)}
        >
          <span>View RBI Guidelines</span>
          <ArrowRight size={16} />
        </button>

      </section>

      {/* Complaint Preview Modal */}
      <EmailPreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        generatedLetter=""
        bank={selectedBank}
        onShowToast={onShowToast}
      />

      {/* RBI Modal */}
      <RbiModal
        isOpen={isRbiModalOpen}
        onClose={() => setIsRbiModalOpen(false)}
      />

    </main>
  );
}