// src/components/AIReports.tsx
import React, { useState } from 'react';
import { CompanyData } from '../types.ts';
import { auth } from '../lib/firebase.ts';
import { Sparkles, BarChart2, ShieldAlert, Cpu, Download, RefreshCw, Layers } from 'lucide-react';

interface AIReportsProps {
  data: CompanyData;
}

export default function AIReports({ data }: AIReportsProps) {
  const { company } = data;
  const [reportType, setReportType] = useState<'general' | 'financial' | 'performance'>('general');
  const [reportText, setReportText] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateReport = async () => {
    setIsLoading(true);
    setError(null);
    setReportText('');
    
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error("Authentication token is missing. Please sign in again.");

      const res = await fetch(`/api/companies/${company.id}/ai-report`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ reportType })
      });

      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.error || 'Server error generating AI report');
      }

      setReportText(body.report);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred while generating report.');
    } finally {
      setIsLoading(false);
    }
  };

  // Helper to render markdown beautifully with styling without relying on heavy outer CSS
  const renderFormattedReport = (text: string) => {
    if (!text) return null;
    
    const lines = text.split('\n');
    return (
      <div className="space-y-4 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
        {lines.map((line, idx) => {
          const trimmed = line.trim();
          
          // Headers
          if (trimmed.startsWith('###')) {
            return <h4 key={idx} className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mt-5 mb-2">{trimmed.replace(/###/g, '').trim()}</h4>;
          }
          if (trimmed.startsWith('##')) {
            return <h3 key={idx} className="text-sm font-extrabold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2 mt-6 mb-3">{trimmed.replace(/##/g, '').trim()}</h3>;
          }
          if (trimmed.startsWith('#')) {
            return <h2 key={idx} className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight mt-4 mb-4">{trimmed.replace(/#/g, '').trim()}</h2>;
          }

          // Blockquotes
          if (trimmed.startsWith('>')) {
            return (
              <blockquote key={idx} className="border-l-4 border-emerald-500 pl-4 py-2 my-2 bg-emerald-50/40 dark:bg-emerald-950/10 italic text-slate-600 dark:text-slate-400 rounded-r-xl">
                {trimmed.replace(/^>\s*/, '')}
              </blockquote>
            );
          }

          // Unordered Lists
          if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
            // Check for bold nested items
            const content = trimmed.replace(/^[-*]\s*/, '');
            return (
              <ul key={idx} className="list-disc pl-5 space-y-1">
                <li>{renderInlineStyles(content)}</li>
              </ul>
            );
          }

          // Tables (simplistic parser for typical markdown tables)
          if (trimmed.startsWith('|')) {
            if (trimmed.includes('---')) return null; // skip divider rows
            const cells = trimmed.split('|').map(c => c.trim()).filter(c => c !== '');
            return (
              <div key={idx} className="overflow-x-auto my-2">
                <table className="min-w-full text-left border-collapse bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-150 dark:border-slate-850">
                  <tbody>
                    <tr className="border-b border-slate-150 dark:border-slate-850 text-[10px] uppercase font-bold text-slate-500">
                      {cells.map((cell, cIdx) => (
                        <td key={cIdx} className="px-4 py-2.5 font-semibold">{cell}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            );
          }

          // Plain paragraph / styled lines
          if (trimmed === '') return <div key={idx} className="h-2" />;
          return <p key={idx} className="text-slate-600 dark:text-slate-300">{renderInlineStyles(line)}</p>;
        })}
      </div>
    );
  };

  // Helper to replace **bold** text inline
  const renderInlineStyles = (lineStr: string) => {
    const boldRegex = /\*\*(.*?)\*\*/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = boldRegex.exec(lineStr)) !== null) {
      if (match.index > lastIndex) {
        parts.push(lineStr.substring(lastIndex, match.index));
      }
      parts.push(<strong key={match.index} className="font-extrabold text-slate-900 dark:text-white">{match[1]}</strong>);
      lastIndex = boldRegex.lastIndex;
    }

    if (lastIndex < lineStr.length) {
      parts.push(lineStr.substring(lastIndex));
    }

    return parts.length > 0 ? parts : lineStr;
  };

  return (
    <div className="space-y-6" id="ai-reports-view">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm flex items-center justify-between" id="ai-report-header">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" /> Gemini Strategic AI Consulting
          </h2>
          <p className="text-xs text-slate-400 mt-1">Generate deep fiscal audits, operational roadmap pipelines, and staffing performance diagnostics.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="ai-report-grid">
        {/* Settings / Controls card */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4 h-fit" id="ai-report-controls">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2">Audit Parameters</h3>
          
          <div className="space-y-3 text-xs">
            <button
              onClick={() => setReportType('general')}
              className={`w-full p-3 rounded-2xl border text-left font-bold transition-all flex items-center gap-3 cursor-pointer ${
                reportType === 'general'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-150 dark:border-slate-850 text-slate-400'
              }`}
            >
              <Layers className="w-4 h-4 shrink-0" />
              <div>
                <span className="block text-xs font-extrabold">Executive Roadmap</span>
                <span className="block text-[10px] font-medium text-slate-400 mt-0.5">Ecosystem audit, workflow balance & growth strategies.</span>
              </div>
            </button>

            <button
              onClick={() => setReportType('financial')}
              className={`w-full p-3 rounded-2xl border text-left font-bold transition-all flex items-center gap-3 cursor-pointer ${
                reportType === 'financial'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-150 dark:border-slate-850 text-slate-400'
              }`}
            >
              <BarChart2 className="w-4 h-4 shrink-0" />
              <div>
                <span className="block text-xs font-extrabold">Fiscal Audit Report</span>
                <span className="block text-[10px] font-medium text-slate-400 mt-0.5">Compare cash ledger entries, margins, and balance sheet advice.</span>
              </div>
            </button>

            <button
              onClick={() => setReportType('performance')}
              className={`w-full p-3 rounded-2xl border text-left font-bold transition-all flex items-center gap-3 cursor-pointer ${
                reportType === 'performance'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-150 dark:border-slate-850 text-slate-400'
              }`}
            >
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <div>
                <span className="block text-xs font-extrabold">Staff Diagnostics</span>
                <span className="block text-[10px] font-medium text-slate-400 mt-0.5">Compare team resource counts to project scope bottlenecks.</span>
              </div>
            </button>
          </div>

          <button
            onClick={generateReport}
            disabled={isLoading}
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-xl text-xs font-extrabold transition-all shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-2 cursor-pointer"
            id="btn-trigger-ai"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Synthesizing Data...
              </>
            ) : (
              <>
                <Cpu className="w-4 h-4" /> Run AI Audit & Analysis
              </>
            )}
          </button>
        </div>

        {/* Output Area */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm min-h-[400px]" id="ai-report-output">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-20 text-center text-xs text-slate-400" id="ai-report-loading">
              <div className="relative mb-6">
                <div className="w-12 h-12 rounded-full border-4 border-emerald-500/10 border-t-emerald-500 animate-spin" />
                <Sparkles className="w-5 h-5 text-emerald-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
              </div>
              <h4 className="font-extrabold text-slate-800 dark:text-white uppercase tracking-widest text-[10px] mb-2 animate-pulse">Consulting Gemini Flash Model</h4>
              <p className="max-w-md mx-auto leading-relaxed">
                We are compiling your local ledger transactions, staff registries, and project statuses. The AI model is parsing data rows to draft customized business advice...
              </p>
            </div>
          )}

          {!isLoading && error && (
            <div className="flex flex-col items-center justify-center py-16 text-center text-xs text-red-500" id="ai-report-error">
              <ShieldAlert className="w-12 h-12 text-red-400 mb-3" />
              <h4 className="font-extrabold text-slate-850 dark:text-slate-100 uppercase tracking-widest text-[10px] mb-1">Audit Stream Disrupted</h4>
              <p className="max-w-md mx-auto leading-relaxed mb-4">{error}</p>
              <button
                onClick={generateReport}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all"
              >
                Retry Stream Connect
              </button>
            </div>
          )}

          {!isLoading && !reportText && !error && (
            <div className="flex flex-col items-center justify-center py-24 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-850 rounded-2xl" id="ai-report-placeholder">
              <Cpu className="w-10 h-10 text-slate-300 dark:text-slate-700 mb-3" />
              <h4 className="font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-widest text-[10px] mb-1">Corporate Insights Vault</h4>
              <p className="max-w-xs mx-auto leading-relaxed">
                Click <strong>"Run AI Audit & Analysis"</strong> on the left to invoke Gemini models with secure telemetry parameters.
              </p>
            </div>
          )}

          {!isLoading && reportText && (
            <div className="space-y-6" id="ai-report-rendered-content">
              {/* Header metadata row */}
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-500">Gemini Audit Verified</span>
                </div>
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all"
                >
                  <Download className="w-3.5 h-3.5" /> Save Audit Report
                </button>
              </div>

              {/* Styled markdown output */}
              <div className="prose prose-sm dark:prose-invert max-w-none">
                {renderFormattedReport(reportText)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
