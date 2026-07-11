import React, { useState, useEffect } from 'react';
import { CompanyData } from '../types.ts';
import {
  connectWorkspace,
  getStoredAccessToken,
  disconnectWorkspace,
  createSpreadsheet,
  populateSpreadsheetValues,
  fetchChatSpaces,
  postChatMessage,
  ChatSpace
} from '../lib/workspace.ts';
import {
  Database,
  MessageSquare,
  Share2,
  LogOut,
  RefreshCw,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Lock,
  Cloud,
  Sparkles,
  ChevronRight,
  Plus
} from 'lucide-react';

interface WorkspaceHubProps {
  data: CompanyData | null;
  currencySymbol: string;
}

export default function WorkspaceHub({ data, currencySymbol }: WorkspaceHubProps) {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Connection user profile if any (optional display name info can be taken from Firebase auth)
  const [isConnected, setIsConnected] = useState(false);

  // Active Tab: 'sheets' | 'chat'
  const [activeTab, setActiveTab] = useState<'sheets' | 'chat'>('sheets');

  // Sheets Sync form states
  const [sheetsTemplate, setSheetsTemplate] = useState<string>('employees');
  const [syncLogs, setSyncLogs] = useState<string[]>([]);
  const [isSyncingSheets, setIsSyncingSheets] = useState(false);
  const [createdSheetUrl, setCreatedSheetUrl] = useState<string | null>(null);
  const [createdSheetTitle, setCreatedSheetTitle] = useState<string | null>(null);

  // Chat Broadcast states
  const [chatSpaces, setChatSpaces] = useState<ChatSpace[]>([]);
  const [selectedSpace, setSelectedSpace] = useState<string>('');
  const [chatTemplate, setChatTemplate] = useState<string>('summary');
  const [customMessage, setCustomMessage] = useState<string>('');
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatSuccess, setChatSuccess] = useState(false);

  // Load token on mount
  useEffect(() => {
    const activeToken = getStoredAccessToken();
    if (activeToken) {
      setToken(activeToken);
      setIsConnected(true);
    }
  }, []);

  // Fetch spaces when connected and Chat tab is selected
  useEffect(() => {
    if (isConnected && token && activeTab === 'chat' && chatSpaces.length === 0) {
      loadChatSpaces();
    }
  }, [isConnected, token, activeTab]);

  const handleConnect = async () => {
    setLoading(true);
    setError(null);
    try {
      const accessToken = await connectWorkspace();
      setToken(accessToken);
      setIsConnected(true);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Authentication with Google Workspace failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    disconnectWorkspace();
    setToken(null);
    setIsConnected(false);
    setChatSpaces([]);
    setCreatedSheetUrl(null);
    setChatSuccess(false);
  };

  const loadChatSpaces = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const spaces = await fetchChatSpaces(token);
      setChatSpaces(spaces);
      if (spaces.length > 0) {
        setSelectedSpace(spaces[0].name);
      }
    } catch (err: any) {
      console.error(err);
      setError('Could not fetch Google Chat Spaces. Ensure your token is still valid.');
    } finally {
      setLoading(false);
    }
  };

  // Pre-generate markdown content for Google Chat based on current templates
  const getPrecompiledChatMessage = () => {
    if (!data) return '';
    const companyName = data.company.name;

    if (chatTemplate === 'summary') {
      const activeEmployees = data.employees.length;
      const totalProjects = data.projects.length;
      const totalTasks = data.tasks.length;
      const pendingTasks = data.tasks.filter(t => t.status !== 'Completed').length;

      // Calculate total Income & Expense
      const totalEarned = data.income.reduce((sum, item) => sum + Number(item.amount), 0);
      const totalSpent = data.expenses.reduce((sum, item) => sum + Number(item.amount), 0);
      const netCashflow = totalEarned - totalSpent;

      return `📊 *ERPOne Operational Briefing — ${companyName}* 📊\n` +
             `========================================\n` +
             `👥 *Staff Capacity:* ${activeEmployees} Active Employees onboarded\n` +
             `🚀 *Project Pipelines:* ${totalProjects} active pipelines tracking\n` +
             `💰 *Financial Ledger Balances:* \n` +
             `    • Total Inbound: ${currencySymbol}${totalEarned.toLocaleString()}\n` +
             `    • Total Spent: ${currencySymbol}${totalSpent.toLocaleString()}\n` +
             `    • Net Profit/Margin: ${currencySymbol}${netCashflow.toLocaleString()}\n` +
             `⚠️ *Outstanding Actions:* ${pendingTasks} of ${totalTasks} actions pending\n\n` +
             `_Generated instantly via Google Workspace Hub on ERP Management Suite._`;
    }

    if (chatTemplate === 'pipelines') {
      const totalBudget = data.projects.reduce((sum, p) => sum + Number(p.budget || 0), 0);
      const pending = data.projects.filter(p => p.status === 'Pending').length;
      const inProgress = data.projects.filter(p => p.status === 'In Progress').length;
      const inReview = data.projects.filter(p => p.status === 'Review').length;
      const completed = data.projects.filter(p => p.status === 'Completed').length;

      return `🚀 *ERPOne Portfolio Tracking — ${companyName}* 🚀\n` +
             `========================================\n` +
             `Pipeline summary of current ongoing project portfolios:\n` +
             `• *Completed:* ${completed} contracts successfully closed\n` +
             `• *Under Evaluation:* ${inReview} undergoing client review\n` +
             `• *Active Development:* ${inProgress} pipelines in active execution\n` +
             `• *Awaiting Scope:* ${pending} projects in pre-production\n\n` +
             `💼 *Aggregated Working Portfolio Budget:* ${currencySymbol}${totalBudget.toLocaleString()}\n\n` +
             `_Updated automatically by the Project Management Office (PMO)._`;
    }

    return customMessage;
  };

  // Sync / Export data to Google Sheets
  const handleSheetsExport = async () => {
    if (!token || !data) return;
    
    // Explicit user confirmation before writing
    const confirmSync = window.confirm(
      `Are you sure you want to export your corporate ${
        sheetsTemplate === 'employees' ? 'Staff Directory' : sheetsTemplate === 'projects' ? 'Project Pipelines' : 'Cashflow General Ledger'
      } to Google Sheets? This will create a fresh, structured spreadsheet in your Google Drive.`
    );
    if (!confirmSync) return;

    setIsSyncingSheets(true);
    setCreatedSheetUrl(null);
    setSyncLogs(['Initiating spreadsheet handshake...', 'Securing Google Drive API tokens...']);
    setError(null);

    try {
      const companyName = data.company.name;
      const timestamp = new Date().toLocaleDateString('en-US', { hour: '2-digit', minute: '2-digit' });
      let sheetTitle = `${companyName} — ERP Operational Export`;
      let range = 'Sheet1!A1';
      let sheetValues: any[][] = [];

      if (sheetsTemplate === 'employees') {
        sheetTitle = `${companyName} — Staff Directory & Wages (${timestamp})`;
        sheetValues = [
          ['Employee ID', 'Full Name', 'Corporate Email', 'Contact Number', 'Operational Role', 'Base Monthly Salary', 'Performance Grade'],
          ...data.employees.map(emp => [
            emp.id,
            emp.name,
            emp.email || 'N/A',
            emp.phone || 'N/A',
            emp.role,
            emp.salary ? `${currencySymbol}${Number(emp.salary).toLocaleString()}` : 'N/A',
            emp.performance
          ])
        ];
        range = `Staff Directory!A1`;
      } else if (sheetsTemplate === 'projects') {
        sheetTitle = `${companyName} — Project Portfolios & Pipelines (${timestamp})`;
        // Helper map to find client names
        const getClientName = (cid: number | null) => {
          if (!cid) return 'Direct Portfolio';
          const client = data.clients.find(c => c.id === cid);
          return client ? client.name : `Client ID: ${cid}`;
        };
        sheetValues = [
          ['Project ID', 'Project Name', 'Client/Enterprise Sponsor', 'Contract Budget', 'Lifecycle Status', 'Target Timeline Window', 'Notes'],
          ...data.projects.map(proj => [
            proj.id,
            proj.name,
            getClientName(proj.clientId),
            proj.budget ? `${currencySymbol}${Number(proj.budget).toLocaleString()}` : 'N/A',
            proj.status,
            `${proj.startDate || 'TBD'} to ${proj.endDate || 'TBD'}`,
            proj.notes || ''
          ])
        ];
        range = `Project Portfolio!A1`;
      } else if (sheetsTemplate === 'finance') {
        sheetTitle = `${companyName} — Cashflow Ledger (${timestamp})`;
        
        // Merge incomes and expenses chronologically
        const ledgerEntries: { date: string; type: string; category: string; description: string; amount: number }[] = [];
        data.income.forEach(inc => {
          ledgerEntries.push({
            date: inc.date,
            type: 'INCOME',
            category: inc.source,
            description: inc.description || 'Enterprise payment received',
            amount: inc.amount
          });
        });
        data.expenses.forEach(exp => {
          ledgerEntries.push({
            date: exp.date,
            type: 'EXPENSE',
            category: exp.category,
            description: exp.description || 'Operational debit',
            amount: -exp.amount
          });
        });

        // Sort descending by date
        ledgerEntries.sort((a, b) => b.date.localeCompare(a.date));

        sheetValues = [
          ['Transaction Date', 'Type', 'Category / Income Source', 'Operational Description', 'Monetary Value'],
          ...ledgerEntries.map(entry => [
            entry.date,
            entry.type,
            entry.category,
            entry.description,
            entry.amount < 0 ? `-${currencySymbol}${Math.abs(entry.amount).toLocaleString()}` : `${currencySymbol}${entry.amount.toLocaleString()}`
          ])
        ];
        range = `General Ledger!A1`;
      }

      setSyncLogs(prev => [...prev, `Creating empty sheet: "${sheetTitle}"...`]);
      const sheetInfo = await createSpreadsheet(sheetTitle, token);
      
      setSyncLogs(prev => [...prev, `Handshake successful. Spreadsheet ID: ${sheetInfo.id}`, `Pushing ${sheetValues.length - 1} records...`]);
      await populateSpreadsheetValues(sheetInfo.id, range, sheetValues, token);

      setSyncLogs(prev => [...prev, 'Formatting grid tables...', 'Google Cloud database synchronized successfully!']);
      setCreatedSheetUrl(sheetInfo.url);
      setCreatedSheetTitle(sheetTitle);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to sync data to Google Sheets.');
      setSyncLogs(prev => [...prev, '❌ Synchronization pipeline failed.']);
    } finally {
      setIsSyncingSheets(false);
    }
  };

  // Broadcast markdown / message to Google Chat Space
  const handleChatBroadcast = async () => {
    if (!token || !selectedSpace) return;
    
    // Explicit user confirmation before broadcasting
    const confirmPost = window.confirm(`Post this operational dispatch summary to the selected Google Chat Space?`);
    if (!confirmPost) return;

    setIsSendingChat(true);
    setChatSuccess(false);
    setError(null);

    try {
      const textMessage = getPrecompiledChatMessage();
      await postChatMessage(selectedSpace, textMessage, token);
      setChatSuccess(true);
      // Reset custom message if used
      if (chatTemplate === 'custom') {
        setCustomMessage('');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to dispatch message to Google Chat Space.');
    } finally {
      setIsSendingChat(false);
    }
  };

  return (
    <div className="space-y-6" id="workspace-hub-view">
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-150 dark:border-slate-850 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
              <Cloud className="w-4.5 h-4.5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                Google Workspace Hub
                <span className="text-[10px] tracking-wide uppercase bg-sky-500/10 text-sky-500 px-2 py-0.5 rounded-full font-bold">
                  Cloud Live
                </span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Seamless real-time synchronization with Google Sheets & Google Chat messaging platforms.
              </p>
            </div>
          </div>
        </div>

        {/* Workspace Connection State */}
        <div id="connection-controls">
          {isConnected ? (
            <div className="flex items-center gap-3">
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 px-3 py-1.5 rounded-2xl flex items-center gap-2 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Workspace Connected
              </div>
              <button
                onClick={handleDisconnect}
                className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-400 hover:text-red-500 rounded-xl transition-all cursor-pointer"
                title="Disconnect Workspace"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleConnect}
              disabled={loading}
              className="bg-slate-950 dark:bg-white text-white dark:text-slate-950 px-5 py-2.5 rounded-2xl text-xs font-extrabold tracking-tight shadow-md hover:shadow-lg transition-all flex items-center gap-2.5 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              )}
              <span>Connect Google Workspace</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex gap-3 text-red-600 dark:text-red-400 text-xs" id="workspace-error-banner">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <div>
            <p className="font-extrabold">Workspace Action Failed</p>
            <p className="mt-0.5 leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {!isConnected ? (
        /* Disconnected State / Promotional Screen */
        <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-850 rounded-3xl p-8 md:p-12 text-center max-w-3xl mx-auto" id="promo-card">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-sky-400 to-indigo-500 flex items-center justify-center mx-auto text-white shadow-xl shadow-sky-500/10 mb-6">
            <Cloud className="w-8 h-8" />
          </div>

          <h2 className="text-xl font-extrabold text-slate-850 dark:text-white tracking-tight">
            Authorize Cloud Data Sync
          </h2>
          <p className="text-slate-400 text-xs max-w-md mx-auto mt-2 leading-relaxed">
            Link your enterprise or personal Google Workspace account safely using military-grade security isolation. Instantly bridge spreadsheets, reporting, and team notification channels with one authorization.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left max-w-xl mx-auto mt-8">
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl flex gap-3">
              <FileSpreadsheet className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">Google Sheets Port</h3>
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">Sync live payroll sheets, general ledgers, or employee pipelines dynamically.</p>
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl flex gap-3">
              <MessageSquare className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">Google Chat Broadcast</h3>
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">Broadcast micro-financial alerts, company statuses, or summary cards directly to your spaces.</p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center gap-3">
            <button
              onClick={handleConnect}
              disabled={loading}
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold px-8 py-3.5 rounded-2xl text-xs tracking-tight shadow-lg shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-3 cursor-pointer"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Cloud className="w-4.5 h-4.5" />
              )}
              Authorize Google Connection
            </button>
            <span className="text-[10px] text-slate-400 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> Direct secure OAuth. We never store credentials.
            </span>
          </div>
        </div>
      ) : (
        /* Connected Dashboard */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="connected-workspace-dashboard">
          {/* Main Controls Panel */}
          <div className="lg:col-span-8 space-y-6">
            {/* Custom Tab Switcher */}
            <div className="flex border-b border-slate-150 dark:border-slate-850">
              <button
                onClick={() => setActiveTab('sheets')}
                className={`py-3 px-6 text-xs font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'sheets'
                    ? 'border-emerald-500 text-emerald-500'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4" />
                Google Sheets Porter
              </button>
              <button
                onClick={() => setActiveTab('chat')}
                className={`py-3 px-6 text-xs font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'chat'
                    ? 'border-sky-500 text-sky-500'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                Google Chat Broadcast
              </button>
            </div>

            {/* Tab Content: Sheets */}
            {activeTab === 'sheets' && (
              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-3xl p-6 space-y-6" id="sheets-tab-content">
                <div>
                  <h2 className="text-sm font-extrabold text-slate-850 dark:text-white flex items-center gap-2">
                    <FileSpreadsheet className="w-4.5 h-4.5 text-emerald-500" />
                    Structured Export & Sync Engine
                  </h2>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    Convert complex multi-tenant data logs into perfectly structured tables. Your columns are fully indexed, headers are formatted, and rows are pushed dynamically using standard API matrices.
                  </p>
                </div>

                {/* Templates Selector */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="sheets-template-selection">
                  <button
                    onClick={() => setSheetsTemplate('employees')}
                    className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between h-28 cursor-pointer ${
                      sheetsTemplate === 'employees'
                        ? 'border-emerald-500 bg-emerald-500/[0.02]'
                        : 'border-slate-150 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-950/10'
                    }`}
                  >
                    <span className={`text-[9px] uppercase font-bold tracking-wider ${sheetsTemplate === 'employees' ? 'text-emerald-500' : 'text-slate-400'}`}>
                      Staff Directory
                    </span>
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-800 dark:text-white">Employees & Salaries</h4>
                      <p className="text-[9px] text-slate-400 mt-0.5 leading-tight">Wages, roles, contact sheets, and performance grades.</p>
                    </div>
                  </button>

                  <button
                    onClick={() => setSheetsTemplate('projects')}
                    className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between h-28 cursor-pointer ${
                      sheetsTemplate === 'projects'
                        ? 'border-emerald-500 bg-emerald-500/[0.02]'
                        : 'border-slate-150 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-950/10'
                    }`}
                  >
                    <span className={`text-[9px] uppercase font-bold tracking-wider ${sheetsTemplate === 'projects' ? 'text-emerald-500' : 'text-slate-400'}`}>
                      Project Pipeline
                    </span>
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-800 dark:text-white">Active Contracts</h4>
                      <p className="text-[9px] text-slate-400 mt-0.5 leading-tight">Budgets, lifecycle statuses, and target timeline ranges.</p>
                    </div>
                  </button>

                  <button
                    onClick={() => setSheetsTemplate('finance')}
                    className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between h-28 cursor-pointer ${
                      sheetsTemplate === 'finance'
                        ? 'border-emerald-500 bg-emerald-500/[0.02]'
                        : 'border-slate-150 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-950/10'
                    }`}
                  >
                    <span className={`text-[9px] uppercase font-bold tracking-wider ${sheetsTemplate === 'finance' ? 'text-emerald-500' : 'text-slate-400'}`}>
                      General Ledger
                    </span>
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-800 dark:text-white">Cashflow Ledger</h4>
                      <p className="text-[9px] text-slate-400 mt-0.5 leading-tight">Chronological index of all corporate debits and credits.</p>
                    </div>
                  </button>
                </div>

                {/* Operations & Success Display */}
                {createdSheetUrl && (
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl space-y-3" id="sheet-created-success-alert">
                    <div className="flex gap-2.5 items-start">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Spreadsheet Created Successfully!</h4>
                        <p className="text-[10px] text-slate-500 mt-1">
                          A fresh grid document has been synchronized and added into your Google Drive repository.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-3 rounded-xl justify-between">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <FileSpreadsheet className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 truncate">{createdSheetTitle}</span>
                      </div>
                      <a
                        href={createdSheetUrl}
                        target="_blank"
                        referrerPolicy="no-referrer"
                        className="bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold px-3 py-1.5 rounded-lg text-[9px] flex items-center gap-1 shrink-0 cursor-pointer text-center whitespace-nowrap"
                      >
                        Open Live Sheet <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                )}

                {/* Progress Logging Console */}
                {isSyncingSheets && syncLogs.length > 0 && (
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 font-mono text-[9px] text-emerald-400 space-y-1.5" id="sync-console-logs">
                    <p className="text-slate-500 uppercase font-bold text-[8px] mb-2 border-b border-slate-850 pb-1.5">ERP Cloud Sync Console</p>
                    {syncLogs.map((log, idx) => (
                      <div key={idx} className="flex gap-2 items-center">
                        <ChevronRight className="w-3 h-3 text-slate-600 animate-pulse shrink-0" />
                        <span className="truncate">{log}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Action Trigger */}
                <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-850">
                  <button
                    onClick={handleSheetsExport}
                    disabled={isSyncingSheets}
                    className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/50 text-white font-extrabold text-xs px-6 py-3 rounded-2xl shadow-lg shadow-emerald-500/10 flex items-center gap-2 cursor-pointer select-none transition-all"
                  >
                    {isSyncingSheets ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Share2 className="w-4 h-4" />
                    )}
                    Generate & Sync with Google Sheets
                  </button>
                </div>
              </div>
            )}

            {/* Tab Content: Chat */}
            {activeTab === 'chat' && (
              <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-3xl p-6 space-y-6" id="chat-tab-content">
                <div>
                  <h2 className="text-sm font-extrabold text-slate-850 dark:text-white flex items-center gap-2">
                    <MessageSquare className="w-4.5 h-4.5 text-sky-500" />
                    Google Chat Dispatch & Alerts Center
                  </h2>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                    Instantly broadcast operational alerts, payroll ledger briefs, or portfolio budgets directly to your team's designated Google Chat Space. Keep everyone synced in real-time.
                  </p>
                </div>

                {chatSpaces.length === 0 ? (
                  <div className="p-8 border border-slate-150 dark:border-slate-800 rounded-2xl text-center text-slate-400 text-xs flex flex-col items-center justify-center gap-2">
                    <RefreshCw className="w-5 h-5 animate-spin text-sky-500" />
                    <span>Fetching available Google Chat Spaces...</span>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Space Select & Template selector */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Target Google Chat Space</label>
                        <select
                          value={selectedSpace}
                          onChange={(e) => {
                            setSelectedSpace(e.target.value);
                            setChatSuccess(false);
                          }}
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-sky-500"
                        >
                          {chatSpaces.map((space) => (
                            <option key={space.name} value={space.name}>
                              {space.displayName || 'Unnamed Space'} ({space.type})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Alert Notification Template</label>
                        <select
                          value={chatTemplate}
                          onChange={(e) => {
                            setChatTemplate(e.target.value);
                            setChatSuccess(false);
                          }}
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-sky-500"
                        >
                          <option value="summary">Operational Executive Summary</option>
                          <option value="pipelines">Active Project Portfolios</option>
                          <option value="custom">Custom Broadcast Announcement</option>
                        </select>
                      </div>
                    </div>

                    {/* Pre-Compiled Output display */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Compiled Message Dispatch Payload</label>
                      {chatTemplate === 'custom' ? (
                        <textarea
                          rows={6}
                          value={customMessage}
                          onChange={(e) => setCustomMessage(e.target.value)}
                          placeholder="Type custom text to broadcast directly into your selected Google Chat Space..."
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl p-4 text-xs font-sans text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-sky-500"
                        />
                      ) : (
                        <div className="bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 p-4 rounded-xl font-mono text-[10px] text-slate-700 dark:text-slate-300 whitespace-pre-wrap max-h-[180px] overflow-y-auto">
                          {getPrecompiledChatMessage()}
                        </div>
                      )}
                    </div>

                    {/* Success Alert Banner */}
                    {chatSuccess && (
                      <div className="p-3 bg-sky-500/10 border border-sky-500/20 rounded-xl flex gap-2 items-center text-sky-600 dark:text-sky-400 text-[10px]" id="chat-success-alert">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <div>
                          <span className="font-bold">Dispatch Dispatched Successfully!</span> Your team status briefing was posted directly to the selected Google Chat Space.
                        </div>
                      </div>
                    )}

                    {/* Trigger Action */}
                    <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-850">
                      <button
                        onClick={handleChatBroadcast}
                        disabled={isSendingChat || (chatTemplate === 'custom' && !customMessage.trim())}
                        className="bg-sky-500 hover:bg-sky-600 disabled:bg-sky-500/50 text-white font-extrabold text-xs px-6 py-3 rounded-2xl shadow-lg shadow-sky-500/10 flex items-center gap-2 cursor-pointer select-none transition-all"
                      >
                        {isSendingChat ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <MessageSquare className="w-4 h-4" />
                        )}
                        Broadcast Dispatch to Chat Space
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar Status Info Card (Bento layout style) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white border border-slate-850 rounded-3xl p-6 relative overflow-hidden" id="workspace-quota-status-card">
              {/* Background Glow */}
              <div className="absolute top-[-20%] right-[-20%] w-[50%] h-[50%] rounded-full bg-sky-500/20 blur-[50px]" />

              <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold tracking-wider uppercase">
                <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                Cloud Service Status
              </div>

              <h3 className="text-sm font-extrabold text-white mt-3">Google Workspace Port</h3>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                ERPOne connects directly to Google REST services securely. All actions require authorization tokens and are bound by OAuth security standards.
              </p>

              {/* Status metrics list */}
              <div className="space-y-3.5 mt-6 border-t border-slate-850 pt-5 text-[10px]">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Google Sheets Port</span>
                  <span className="text-emerald-400 font-extrabold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Live Synchronized
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Google Chat API</span>
                  <span className="text-emerald-400 font-extrabold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Active Listener
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Transport Layer Security</span>
                  <span className="text-white font-extrabold">TLS 1.3 Encryption</span>
                </div>
              </div>
            </div>

            {/* Quick Sync History */}
            <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-3xl p-5" id="workspace-quick-tips">
              <h4 className="text-[11px] uppercase font-extrabold text-slate-850 dark:text-white tracking-wider mb-2">Help & Safety Tips</h4>
              <ul className="space-y-2.5 text-[10px] text-slate-400 leading-relaxed list-disc list-inside">
                <li>To allow Google Sheets to generate files, ensure the <b>"drive.file"</b> permission checkmark was ticked in the Google approval screen.</li>
                <li>When using Google Chat broadcast, the space list contains spaces your user is explicitly a member of with write permissions.</li>
                <li>All sheets exports create <b>brand new files</b>, making it easy to create multiple historical backups over time.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
