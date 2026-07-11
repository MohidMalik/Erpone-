// src/components/WhatsAppIntegration.tsx
import React, { useState } from 'react';
import { CompanyData } from '../types.ts';
import { MessageSquare, Phone, Send, UserCheck, AlertCircle, Sparkles, Smartphone } from 'lucide-react';

interface WhatsAppIntegrationProps {
  data: CompanyData;
  currencySymbol: string;
}

export default function WhatsAppIntegration({ data, currencySymbol }: WhatsAppIntegrationProps) {
  const { clients, employees, company } = data;
  const [recipientType, setRecipientType] = useState<'client' | 'employee'>('client');
  const [selectedId, setSelectedId] = useState<string>('');
  const [templateId, setTemplateId] = useState<string>('invoice');
  const [customMsg, setCustomMsg] = useState('');
  
  // Custom temporary fields
  const [invoiceId, setInvoiceId] = useState('INV-82743');
  const [invoiceAmount, setInvoiceAmount] = useState('1250');
  const [dueDate, setDueDate] = useState('2026-07-20');
  const [jobTitle, setJobTitle] = useState('Software Engineer');
  const [startDate, setStartDate] = useState('2026-07-15');

  // Find target recipient phone & name
  let targetName = '';
  let targetPhone = '';
  if (recipientType === 'client') {
    const cl = clients.find(c => c.id === parseInt(selectedId));
    if (cl) {
      targetName = cl.name;
      targetPhone = cl.phone || '';
    }
  } else {
    const emp = employees.find(e => e.id === parseInt(selectedId));
    if (emp) {
      targetName = emp.name;
      targetPhone = emp.phone || '';
    }
  }

  // Predefined templates
  const templates = {
    invoice: `Dear *${targetName || '[Client]'}*, this is a friendly notification from *${company.name}*. Your invoice *#${invoiceId}* for *${currencySymbol}${invoiceAmount}* is scheduled for payment on *${dueDate}*. Thank you for your continued business!`,
    welcome: `Hi *${targetName || '[Employee]'}*! We are absolutely thrilled to welcome you to the team at *${company.name}*! Your profile is verified as our new *${jobTitle}*, starting on *${startDate}*. Let's build something incredible together!`,
    custom: customMsg
  };

  const activeMessage = templateId === 'custom' ? customMsg : templates[templateId as keyof typeof templates] || '';

  const handleLaunchWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetPhone) {
      alert('Please enter or select a recipient with a valid phone number.');
      return;
    }
    // Clean phone number (keep digits only)
    const cleanPhone = targetPhone.replace(/[^\d]/g, '');
    const encodedText = encodeURIComponent(activeMessage.replace(/\*/g, '')); // Stripping asterisks for url but keeping for UI preview
    const url = `https://wa.me/${cleanPhone}?text=${encodedText}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6" id="whatsapp-view">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm flex items-center justify-between" id="whatsapp-header">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-emerald-500" /> WhatsApp Business Communication
          </h2>
          <p className="text-xs text-slate-400 mt-1">Send pre-formatted business notifications directly to clients and staff via official API deep-linking.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="whatsapp-layout">
        {/* Settings column */}
        <form onSubmit={handleLaunchWhatsApp} className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4 shadow-sm text-xs" id="whatsapp-form">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2">Message Dispatcher</h3>

          {/* Toggle recipient type */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Recipient Classification</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => { setRecipientType('client'); setSelectedId(''); }}
                className={`py-2 rounded-xl font-bold border transition-all cursor-pointer ${
                  recipientType === 'client'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-500'
                }`}
              >
                Client / Partner
              </button>
              <button
                type="button"
                onClick={() => { setRecipientType('employee'); setSelectedId(''); }}
                className={`py-2 rounded-xl font-bold border transition-all cursor-pointer ${
                  recipientType === 'employee'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-500'
                }`}
              >
                Staff Employee
              </button>
            </div>
          </div>

          {/* Recipient Dropdown */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Select Contact Profile *</label>
            <select
              required
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none"
            >
              <option value="">-- Choose Contact --</option>
              {recipientType === 'client'
                ? clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name} {c.phone ? `(${c.phone})` : '[No Phone]'}</option>
                  ))
                : employees.map(e => (
                    <option key={e.id} value={e.id}>{e.name} {e.phone ? `(${e.phone})` : '[No Phone]'}</option>
                  ))}
            </select>
          </div>

          {/* Template select */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Select Message Template</label>
            <select
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none"
            >
              <option value="invoice">Invoice Due Reminder (Clients)</option>
              <option value="welcome">Welcome Onboard Greeting (Employees)</option>
              <option value="custom">Custom Freewrite SMS</option>
            </select>
          </div>

          {/* Dynamic template fields */}
          {templateId === 'invoice' && (
            <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-100 dark:border-slate-850">
              <div>
                <label className="block text-[9px] font-semibold text-slate-400 uppercase mb-1">Invoice ID</label>
                <input
                  type="text"
                  value={invoiceId}
                  onChange={(e) => setInvoiceId(e.target.value)}
                  className="w-full px-2 py-1 bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[9px] font-semibold text-slate-400 uppercase mb-1">Amount ({currencySymbol})</label>
                <input
                  type="number"
                  value={invoiceAmount}
                  onChange={(e) => setInvoiceAmount(e.target.value)}
                  className="w-full px-2 py-1 bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[9px] font-semibold text-slate-400 uppercase mb-1">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-2 py-1 bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                />
              </div>
            </div>
          )}

          {templateId === 'welcome' && (
            <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-100 dark:border-slate-850">
              <div>
                <label className="block text-[9px] font-semibold text-slate-400 uppercase mb-1">Job Role</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full px-2 py-1 bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[9px] font-semibold text-slate-400 uppercase mb-1">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-2 py-1 bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                />
              </div>
            </div>
          )}

          {templateId === 'custom' && (
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Custom Message Body</label>
              <textarea
                value={customMsg}
                required
                onChange={(e) => setCustomMsg(e.target.value)}
                placeholder="Type your WhatsApp notification message here..."
                rows={4}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none resize-none"
              />
            </div>
          )}

          {/* Action button */}
          <button
            type="submit"
            className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-extrabold transition-all shadow-lg shadow-emerald-500/10 cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Send className="w-4 h-4" /> Open in WhatsApp Web/Mobile
          </button>
        </form>

        {/* Smartphone Simulator Preview */}
        <div className="lg:col-span-6 flex justify-center items-center" id="whatsapp-preview">
          <div className="relative w-[300px] h-[580px] bg-slate-950 rounded-[40px] shadow-2xl p-4 border-[6px] border-slate-800 flex flex-col justify-between overflow-hidden font-sans">
            
            {/* Top speaker notch */}
            <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-24 h-4 bg-slate-950 rounded-full z-20 flex items-center justify-center">
              <div className="w-12 h-1 bg-slate-800 rounded-full" />
            </div>

            {/* Simulated WhatsApp screen header */}
            <div className="bg-[#075e54] text-white p-3 pt-5 pb-3 -mx-4 -mt-4 flex items-center gap-2.5 shadow-sm">
              <div className="w-8 h-8 rounded-full bg-slate-300 text-[#075e54] font-bold text-xs flex items-center justify-center border border-white/20">
                {targetName?.charAt(0) || 'U'}
              </div>
              <div>
                <h4 className="text-[11px] font-extrabold truncate w-[160px]">{targetName || 'Select Contact'}</h4>
                <p className="text-[8px] text-emerald-200">Online</p>
              </div>
            </div>

            {/* Chat Conversation Body */}
            <div className="flex-1 bg-[#efeae2] p-3 overflow-y-auto flex flex-col justify-end space-y-3 -mx-4 pb-4">
              
              {/* WhatsApp message bubble */}
              {activeMessage && (
                <div className="self-end bg-[#d9fdd3] text-slate-800 text-[10.5px] p-2.5 rounded-2xl rounded-tr-none shadow-sm max-w-[85%] leading-relaxed relative">
                  {/* WhatsApp formatting mock renderer */}
                  {activeMessage.split(' ').map((word, idx) => {
                    if (word.startsWith('*') && word.endsWith('*')) {
                      return <strong key={idx}>{word.slice(1, -1)} </strong>;
                    }
                    return word + ' ';
                  })}
                  <span className="block text-right text-[8px] text-slate-400 mt-1">
                    Just now <span className="text-blue-500 font-bold">✓✓</span>
                  </span>
                </div>
              )}

              {!activeMessage && (
                <div className="text-center text-slate-400 text-[10px] py-20 italic">
                  Select a recipient profile and template format to preview the live thread.
                </div>
              )}

            </div>

            {/* Simulated message input container */}
            <div className="bg-slate-100 p-2 -mx-4 -mb-4 flex items-center gap-2 border-t border-slate-200">
              <div className="flex-1 bg-white rounded-full px-3 py-1.5 text-[10px] text-slate-400 border border-slate-200 truncate">
                {activeMessage ? activeMessage.replace(/\*/g, '') : 'Message...'}
              </div>
              <div className="w-7 h-7 rounded-full bg-[#128c7e] text-white flex items-center justify-center shadow-md">
                <Send className="w-3.5 h-3.5" />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
