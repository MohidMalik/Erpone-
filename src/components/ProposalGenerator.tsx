// src/components/ProposalGenerator.tsx
import React, { useState } from 'react';
import { CompanyData, Client } from '../types.ts';
import { FileSpreadsheet, Plus, Trash2, Send, Download, Printer, Check, Briefcase, Sparkles } from 'lucide-react';

interface ProposalGeneratorProps {
  data: CompanyData;
  currencySymbol: string;
}

export default function ProposalGenerator({ data, currencySymbol }: ProposalGeneratorProps) {
  const { company, clients } = data;
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [proposalTitle, setProposalTitle] = useState('Enterprise Cloud Solutions & Agile ERP Integration');
  const [validUntil, setValidUntil] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  
  // Editorial Section inputs
  const [objective, setObjective] = useState(
    `Our primary objective is to migrate ${company.name}'s legacy client relationships and cashflow parameters into a single secure Cloud ERP instance. This will consolidate and streamline development timelines, staff performance indicators, and fiscal accounts.`
  );
  const [scope, setScope] = useState(
    `- Consolidate up to 5 individual business modules into a unified dashboard.\n- Enable custom real-time staff attendance, performance tracking, and automated payroll operations.\n- Launch real-time customer invoice engines and automated WhatsApp notification interfaces.`
  );
  const [pricing, setPricing] = useState(
    `The complete scope of work is structured under a flat milestones scheme:\n- Phase 1: Environment Provisioning & Schema Sync (25%)\n- Phase 2: Staff Registry & WhatsApp API Pipeline Setup (45%)\n- Phase 3: Final Launch, Audit Reporting, & Custom Training (30%)`
  );
  const [terms, setTerms] = useState(
    `All deliverables are backed by a 60-day post-launch technical warranty. Any scope alterations will trigger a secondary evaluation. Invoices are generated digitally and are payable net-15.`
  );

  const selectedClient = clients.find(c => c.id === parseInt(selectedClientId));

  return (
    <div className="space-y-6" id="proposal-generator-view">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm flex items-center justify-between" id="proposal-header">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-emerald-500" /> B2B Proposal Creator
          </h2>
          <p className="text-xs text-slate-400 mt-1">Generate customized, high-conversion business pitches. Style scope, deliverables, and payment milestones.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="proposal-grid">
        {/* Editor Settings */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm" id="proposal-editor">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2">Proposal Designer</h3>
          
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Target Client *</label>
              <select
                required
                value={selectedClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
              >
                <option value="">-- Choose Client --</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.name} {c.companyName ? `(${c.companyName})` : ''}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Proposal Pitch Title</label>
              <input
                type="text"
                required
                value={proposalTitle}
                onChange={(e) => setProposalTitle(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Offer Expiration Date</label>
              <input
                type="date"
                required
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Objective Summary</label>
              <textarea
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Deliverables & Scope</label>
              <textarea
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none resize-none font-mono text-[10px]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Milestones & Pricing</label>
              <textarea
                value={pricing}
                onChange={(e) => setPricing(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none resize-none font-mono text-[10px]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">SLA Terms & Conditions</label>
              <textarea
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none resize-none"
              />
            </div>
          </div>
        </div>

        {/* Beautiful Proposal Document Render */}
        <div className="lg:col-span-7 space-y-6" id="proposal-preview-panel">
          <div className="bg-white text-slate-900 border border-slate-200 rounded-3xl p-8 shadow-md font-sans leading-relaxed text-xs" id="proposal-document">
            
            {/* Header section with brand color block */}
            <div className="border-l-4 border-emerald-500 pl-4 py-1 mb-8">
              <span className="text-[10px] font-bold tracking-widest text-emerald-600 block uppercase">B2B STRATEGIC PARTNERSHIP PROPOSAL</span>
              <h1 className="text-lg font-extrabold text-slate-800 mt-1 leading-snug">{proposalTitle}</h1>
            </div>

            {/* Parties info row */}
            <div className="grid grid-cols-2 gap-6 border-b border-slate-100 pb-5 mb-5 text-[11px]">
              <div>
                <span className="text-[9px] font-bold text-slate-400 block uppercase mb-1">PREPARED BY:</span>
                <strong className="text-slate-800">{company.name}</strong>
                <p className="text-slate-400 text-[10px] mt-0.5">{company.email || 'corporate@erpone.com'}</p>
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-400 block uppercase mb-1">PREPARED FOR:</span>
                {selectedClient ? (
                  <div>
                    <strong className="text-slate-800">{selectedClient.name}</strong>
                    <p className="text-slate-400 text-[10px] mt-0.5">{selectedClient.companyName || 'Corporate Client'}</p>
                  </div>
                ) : (
                  <span className="text-red-500 italic font-semibold">Select Client to Complete Pitch</span>
                )}
              </div>
            </div>

            {/* Timeline info block */}
            <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl mb-6 flex justify-between items-center text-[11px]">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-slate-500">Proposal Validity: <strong className="text-slate-800">Until {validUntil}</strong></span>
              </div>
              <span className="text-[9px] uppercase font-extrabold text-slate-400 tracking-wider">Ecosystem SLA v2.4</span>
            </div>

            {/* Editorial blocks */}
            <div className="space-y-5">
              <div>
                <h4 className="font-extrabold text-slate-800 border-b border-slate-50 pb-1.5 mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                  1. Executive Objective
                </h4>
                <p className="text-slate-600 leading-relaxed text-[10.5px]">
                  {objective}
                </p>
              </div>

              <div>
                <h4 className="font-extrabold text-slate-800 border-b border-slate-50 pb-1.5 mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                  2. Execution Scope & Deliverables
                </h4>
                <p className="text-slate-600 whitespace-pre-line leading-relaxed text-[10.5px]">
                  {scope}
                </p>
              </div>

              <div>
                <h4 className="font-extrabold text-slate-800 border-b border-slate-50 pb-1.5 mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                  3. Project Milestones & Budget Plan
                </h4>
                <p className="text-slate-600 whitespace-pre-line leading-relaxed text-[10.5px] font-mono bg-slate-50/50 p-2.5 rounded-lg border border-slate-100">
                  {pricing}
                </p>
              </div>

              <div>
                <h4 className="font-extrabold text-slate-800 border-b border-slate-50 pb-1.5 mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                  4. Terms, Conditions, & Compliance
                </h4>
                <p className="text-slate-600 leading-relaxed text-[10.5px]">
                  {terms}
                </p>
              </div>
            </div>

            {/* Signature Area */}
            <div className="grid grid-cols-2 gap-8 pt-10 mt-8 border-t border-slate-100 text-[10px]">
              <div>
                <div className="border-b border-slate-300 h-8 flex items-end">
                  <span className="font-serif italic text-slate-400 text-xs pl-2">Executive Lead</span>
                </div>
                <span className="block mt-1 font-bold text-slate-500">Authorized Agent, {company.name}</span>
              </div>
              <div>
                <div className="border-b border-slate-300 h-8 flex items-end"></div>
                <span className="block mt-1 font-bold text-slate-500">Representative, {selectedClient?.name || 'Corporate Stakeholder'}</span>
              </div>
            </div>

          </div>

          {/* Action triggers */}
          <div className="flex gap-3 bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-4 rounded-3xl" id="proposal-actions">
            <button
              onClick={() => window.print()}
              className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-500/10 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Printer className="w-4 h-4" /> Print / Save Pitch Document
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
