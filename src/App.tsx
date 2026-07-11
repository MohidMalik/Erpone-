// src/App.tsx
import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import QRCode from 'qrcode';
import { auth } from './lib/firebase.ts';
import { Company, CompanyData, BusinessCategory } from './types.ts';
import AuthScreen from './components/AuthScreen.tsx';
import SetupWizard from './components/SetupWizard.tsx';
import DashboardView from './components/DashboardView.tsx';
import EmployeesView from './components/EmployeesView.tsx';
import ClientsView from './components/ClientsView.tsx';
import ProjectsView from './components/ProjectsView.tsx';
import TasksView from './components/TasksView.tsx';
import FinanceView from './components/FinanceView.tsx';
import InvoiceGenerator from './components/InvoiceGenerator.tsx';
import ProposalGenerator from './components/ProposalGenerator.tsx';
import WhatsAppIntegration from './components/WhatsAppIntegration.tsx';
import Calculator from './components/Calculator.tsx';
import AIReports from './components/AIReports.tsx';
import WorkspaceHub from './components/WorkspaceHub.tsx';
import InventoryManager from './components/InventoryManager.tsx';

import {
  Building2,
  Users,
  Briefcase,
  Target,
  DollarSign,
  Layers,
  Settings,
  Plus,
  LogOut,
  Moon,
  Sun,
  Menu,
  X,
  Building,
  Mail,
  Phone,
  Globe,
  Loader2,
  Sparkles,
  ChevronDown,
  Trash2,
  CheckCircle,
  FileText,
  MessageSquare,
  Calculator as CalculatorIcon,
  Cpu,
  Cloud,
  Package,
  Lock,
  HelpCircle,
  Shield,
  Info,
  Check,
  ChevronRight,
  Upload,
  QrCode,
  Copy,
  Download
} from 'lucide-react';

type SubView = 'Dashboard' | 'Employees' | 'Clients' | 'Projects' | 'Tasks' | 'Finance' | 'InvoiceGenerator' | 'ProposalGenerator' | 'WhatsApp' | 'Calculator' | 'AIReports' | 'WorkspaceHub' | 'Inventory' | 'Settings' | 'Pricing' | 'Privacy' | 'Terms' | 'Contact';

const CategoryViews: Record<BusinessCategory, { id: SubView; title: string; icon: any }[]> = {
  'Digital Agency': [
    { id: 'Dashboard', title: 'Agency Dashboard', icon: Layers },
    { id: 'Clients', title: 'Client Roster', icon: Building },
    { id: 'Projects', title: 'Creative Pipelines', icon: Briefcase },
    { id: 'Tasks', title: 'Deliverables & Tasks', icon: Target },
    { id: 'Finance', title: 'Agency Finance Ledger', icon: DollarSign },
    { id: 'InvoiceGenerator', title: 'Invoice Generator', icon: FileText },
    { id: 'ProposalGenerator', title: 'Proposal Creator', icon: FileText },
    { id: 'WhatsApp', title: 'Client WhatsApp Hub', icon: MessageSquare },
    { id: 'Calculator', title: 'Project Margin Calc', icon: CalculatorIcon },
    { id: 'AIReports', title: 'AI Strategic Audits', icon: Cpu },
    { id: 'WorkspaceHub', title: 'Google Workspace', icon: Cloud },
    { id: 'Settings', title: 'Agency Settings', icon: Settings }
  ],
  'Software House': [
    { id: 'Dashboard', title: 'DevOps Dashboard', icon: Layers },
    { id: 'Employees', title: 'Developer Registry', icon: Users },
    { id: 'Clients', title: 'Enterprise Clients', icon: Building },
    { id: 'Projects', title: 'Software Releases', icon: Briefcase },
    { id: 'Tasks', title: 'Sprints & Backlog', icon: Target },
    { id: 'Finance', title: 'Operating Cashflow', icon: DollarSign },
    { id: 'InvoiceGenerator', title: 'SaaS Invoices', icon: FileText },
    { id: 'ProposalGenerator', title: 'RFP Proposal Generator', icon: FileText },
    { id: 'WhatsApp', title: 'WhatsApp Workspaces', icon: MessageSquare },
    { id: 'Calculator', title: 'Cost & Margin Calc', icon: CalculatorIcon },
    { id: 'AIReports', title: 'AI Code & Strategic Audits', icon: Cpu },
    { id: 'WorkspaceHub', title: 'Google Workspace', icon: Cloud },
    { id: 'Settings', title: 'Company Settings', icon: Settings }
  ],
  'Ecommerce Store': [
    { id: 'Dashboard', title: 'Store Analytics', icon: Layers },
    { id: 'Inventory', title: 'Products & Inventory', icon: Package },
    { id: 'InvoiceGenerator', title: 'Order Invoice Creator', icon: FileText },
    { id: 'Finance', title: 'Revenue & Expense Logs', icon: DollarSign },
    { id: 'WhatsApp', title: 'Customer Chat Port', icon: MessageSquare },
    { id: 'Calculator', title: 'Profit Margin Calc', icon: CalculatorIcon },
    { id: 'AIReports', title: 'AI Market Analysis', icon: Cpu },
    { id: 'WorkspaceHub', title: 'Google Sheets Export', icon: Cloud },
    { id: 'Settings', title: 'Store Settings', icon: Settings }
  ],
  'Medical Clinic': [
    { id: 'Dashboard', title: 'Clinic Dashboard', icon: Layers },
    { id: 'Inventory', title: 'Medical Supplies & Items', icon: Package },
    { id: 'Employees', title: 'Physicians & Staff', icon: Users },
    { id: 'InvoiceGenerator', title: 'Patient Billing/Invoices', icon: FileText },
    { id: 'Finance', title: 'Clinic Ledger & Expenses', icon: DollarSign },
    { id: 'WhatsApp', title: 'Patient Alerts & Chat', icon: MessageSquare },
    { id: 'AIReports', title: 'AI Clinical Insights', icon: Cpu },
    { id: 'WorkspaceHub', title: 'Google Workspace Sync', icon: Cloud },
    { id: 'Settings', title: 'Clinic Settings', icon: Settings }
  ],
  'Construction Company': [
    { id: 'Dashboard', title: 'Jobsite Analytics', icon: Layers },
    { id: 'Employees', title: 'Labor & Engineers Register', icon: Users },
    { id: 'Clients', title: 'Contractors & Sponsors', icon: Building },
    { id: 'Projects', title: 'Construction Sites', icon: Briefcase },
    { id: 'Tasks', title: 'Site Checklists', icon: Target },
    { id: 'Finance', title: 'Material & Labor Ledger', icon: DollarSign },
    { id: 'ProposalGenerator', title: 'Bid & Tender Drafts', icon: FileText },
    { id: 'Calculator', title: 'Bid & Margin Calculator', icon: CalculatorIcon },
    { id: 'WorkspaceHub', title: 'Google Workspace Sync', icon: Cloud },
    { id: 'Settings', title: 'Company Settings', icon: Settings }
  ],
  'Real Estate': [
    { id: 'Dashboard', title: 'Property Dashboard', icon: Layers },
    { id: 'Clients', title: 'Buyers & Leads', icon: Building },
    { id: 'Projects', title: 'Property Listings', icon: Briefcase },
    { id: 'Tasks', title: 'Site Visit Checklists', icon: Target },
    { id: 'Finance', title: 'Commissions Ledger', icon: DollarSign },
    { id: 'InvoiceGenerator', title: 'Deal Agreement Invoices', icon: FileText },
    { id: 'ProposalGenerator', title: 'Property Pitch Drafts', icon: FileText },
    { id: 'WhatsApp', title: 'Lead Communication', icon: MessageSquare },
    { id: 'WorkspaceHub', title: 'Google Sheets Port', icon: Cloud },
    { id: 'Settings', title: 'Agency Settings', icon: Settings }
  ],
  'Freelancer': [
    { id: 'Dashboard', title: 'Solo Dashboard', icon: Layers },
    { id: 'Clients', title: 'Freelance Clients', icon: Building },
    { id: 'Projects', title: 'Freelance Gigs', icon: Briefcase },
    { id: 'Tasks', title: 'Daily Backlog', icon: Target },
    { id: 'Finance', title: 'Personal Ledger', icon: DollarSign },
    { id: 'InvoiceGenerator', title: 'Client Invoice Port', icon: FileText },
    { id: 'ProposalGenerator', title: 'Project Proposals', icon: FileText },
    { id: 'WhatsApp', title: 'Direct Customer WhatsApp', icon: MessageSquare },
    { id: 'Calculator', title: 'Hourly Rate & Margin Calc', icon: CalculatorIcon },
    { id: 'AIReports', title: 'AI Strategist', icon: Cpu },
    { id: 'WorkspaceHub', title: 'Google Sheets Export', icon: Cloud },
    { id: 'Settings', title: 'Settings', icon: Settings }
  ],
  'Custom Business': [
    { id: 'Dashboard', title: 'Enterprise Dashboard', icon: Layers },
    { id: 'Employees', title: 'Employees Register', icon: Users },
    { id: 'Clients', title: 'Clients & Customers', icon: Building },
    { id: 'Projects', title: 'Project Pipelines', icon: Briefcase },
    { id: 'Tasks', title: 'Operational Tasks', icon: Target },
    { id: 'Finance', title: 'Cashflow Ledger', icon: DollarSign },
    { id: 'InvoiceGenerator', title: 'Invoice Generator', icon: FileText },
    { id: 'ProposalGenerator', title: 'Proposal Generator', icon: FileText },
    { id: 'WhatsApp', title: 'WhatsApp Workspace', icon: MessageSquare },
    { id: 'Calculator', title: 'Margin Calculator', icon: CalculatorIcon },
    { id: 'AIReports', title: 'AI Strategic Audits', icon: Cpu },
    { id: 'WorkspaceHub', title: 'Google Workspace', icon: Cloud },
    { id: 'Settings', title: 'Company Settings', icon: Settings }
  ]
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Companies & Navigation states
  const [companies, setCompanies] = useState<Company[]>([]);
  const [currentCompanyId, setCurrentCompanyId] = useState<number | null>(null);
  const [companyData, setCompanyData] = useState<CompanyData | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  // Subview & Sidebar states
  const [activeView, setActiveView] = useState<SubView>('Dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCompanySelectorOpen, setIsCompanySelectorOpen] = useState(false);

  // Mobile Simulator & Viewport states
  const [isSimulatedMobile, setIsSimulatedMobile] = useState(false);
  const [isWindowMobile, setIsWindowMobile] = useState(false);
  const [isMobileMoreOpen, setIsMobileMoreOpen] = useState(false);

  // Monitor screen width to automatically trigger responsive mobile layout
  useEffect(() => {
    const checkMobile = () => {
      setIsWindowMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const isMobileLayout = isWindowMobile || isSimulatedMobile;

  // Wizard state (to create extra companies)
  const [isCreatingNewCompany, setIsCreatingNewCompany] = useState(false);

  // Settings Edit Form States
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editWebsite, setEditWebsite] = useState('');
  const [editTaxInfo, setEditTaxInfo] = useState('');
  const [editLogo, setEditLogo] = useState<string | null>(null);
  const [editCurrency, setEditCurrency] = useState('USD');
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Guided Tour & Seeding states
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [isInjectingData, setIsInjectingData] = useState(false);

  // Subscription plan states
  const [subscriptionPlan, setSubscriptionPlan] = useState<string>('Free');
  const [billingName, setBillingName] = useState('');
  const [billingEmail, setBillingEmail] = useState('');
  const [billingPhone, setBillingPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('PayPal');
  const [paymentAccount, setPaymentAccount] = useState('');
  const [uploadedScreenshot, setUploadedScreenshot] = useState<string | null>(null);
  const [uploadedScreenshotName, setUploadedScreenshotName] = useState<string>('');
  const [trialEndsAt, setTrialEndsAt] = useState<string | null>(null);

  // Dynamic QR Code states
  const [qrType, setQrType] = useState<'Bank' | 'PayPal'>('Bank');
  const [qrSelectedPlan, setQrSelectedPlan] = useState<string>('Basic');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [copyFeedback, setCopyFeedback] = useState(false);

  // Sync QR selected plan with active subscription tier when changed
  useEffect(() => {
    if (subscriptionPlan && subscriptionPlan !== 'Free') {
      setQrSelectedPlan(subscriptionPlan);
    }
  }, [subscriptionPlan]);

  // Dynamic QR Code generation effect
  useEffect(() => {
    let price = '29';
    if (qrSelectedPlan === 'Normal') price = '49';
    if (qrSelectedPlan === 'Business') price = '69';
    if (qrSelectedPlan === 'Free' || qrSelectedPlan === 'Basic' === false) {
      if (qrSelectedPlan === 'Free') price = '0';
    }

    let content = '';
    const compName = companyData?.company.name || 'SaaS Enterprise';

    if (qrType === 'PayPal') {
      content = `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=wmohid54@gmail.com&amount=${price}&currency_code=USD&item_name=ERPOne%20SaaS%20Subscription%20-${qrSelectedPlan}%20for%20${encodeURIComponent(compName)}&custom=${currentCompanyId || ''}`;
    } else {
      content = `PAYMENT INVOICE - ERPOne by bytarix\n` +
                `---------------------------------\n` +
                `Plan: ${qrSelectedPlan} Tier ($${price}/mo)\n` +
                `Client: ${billingName || 'Corporate Member'}\n` +
                `Business: ${compName}\n` +
                `Beneficiary Email: wmohid54@gmail.com\n` +
                `Beneficiary Bank: Allied Bank Limited (ABL)\n` +
                `Account Title: Mohid Malik\n` +
                `IBAN: PK23 ABL 0110 0023 4567 8901\n` +
                `Reference Code: ERP-${currentCompanyId?.slice(0, 8).toUpperCase() || 'TX-99'}\n` +
                `---------------------------------\n` +
                `Scan to Copy & Transfer via your mobile banking app!`;
    }

    QRCode.toDataURL(content, {
      width: 320,
      margin: 2,
      color: {
        dark: '#10b981', // Custom premium emerald
        light: '#ffffff'
      }
    }, (err, url) => {
      if (!err) {
        setQrCodeDataUrl(url);
      } else {
        console.error('QR Code generation failure:', err);
      }
    });
  }, [qrType, qrSelectedPlan, billingName, companyData, currentCompanyId]);

  useEffect(() => {
    if (currentCompanyId) {
      const savedPlan = localStorage.getItem(`sub_plan_${currentCompanyId}`);
      setSubscriptionPlan(savedPlan || 'Basic');

      const savedBName = localStorage.getItem(`billing_name_${currentCompanyId}`) || (user ? user.email?.split('@')[0] : '') || '';
      const savedBEmail = localStorage.getItem(`billing_email_${currentCompanyId}`) || (user ? user.email : '') || '';
      const savedBPhone = localStorage.getItem(`billing_phone_${currentCompanyId}`) || '';
      const savedPayMethod = localStorage.getItem(`pay_method_${currentCompanyId}`) || 'PayPal';
      const savedPayAccount = localStorage.getItem(`pay_account_${currentCompanyId}`) || '';
      const savedScreenshot = localStorage.getItem(`screenshot_${currentCompanyId}`);
      const savedScreenshotName = localStorage.getItem(`screenshot_name_${currentCompanyId}`) || '';
      const savedTrial = localStorage.getItem(`trial_ends_${currentCompanyId}`);

      setBillingName(savedBName);
      setBillingEmail(savedBEmail);
      setBillingPhone(savedBPhone);
      setPaymentMethod(savedPayMethod);
      setPaymentAccount(savedPayAccount);
      setUploadedScreenshot(savedScreenshot);
      setUploadedScreenshotName(savedScreenshotName);
      setTrialEndsAt(savedTrial);
    }
  }, [currentCompanyId, user]);

  const handleSelectPlan = (plan: string) => {
    setSubscriptionPlan(plan);
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
    const dateStr = threeDaysFromNow.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    setTrialEndsAt(dateStr);
    
    if (currentCompanyId) {
      localStorage.setItem(`sub_plan_${currentCompanyId}`, plan);
      localStorage.setItem(`trial_ends_${currentCompanyId}`, dateStr);
    }
    
    alert(`🎉 Premium Plan '${plan}' chosen! You have been granted a 3-Day Trial Period starting right now (Expires: ${dateStr}). Please submit your payment verification screenshot inside the Contact & Support screen to secure permanent status.`);
  };

  // Demo seeder implementation
  const injectDemoData = async () => {
    if (!currentCompanyId || !auth.currentUser || !companyData) return;
    setIsInjectingData(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const cat = companyData.company.category;

      // 1. Create realistic Clients
      let clientA, clientB;
      if (cat === 'Medical Clinic') {
        clientA = { name: 'Aetna Health Insurance', companyName: 'Aetna Corp', email: 'billing@aetna.com', phone: '+1 800 555 0199', notes: 'Primary clinic insurance vendor' };
        clientB = { name: 'Dr. Robert Carter', companyName: 'Independent General Patient', email: 'robert@cartermf.com', phone: '+1 415 555 0148', notes: 'Executive physical plan patient' };
      } else if (cat === 'Digital Agency' || cat === 'Software House') {
        clientA = { name: 'Acme Enterprises', companyName: 'Acme Corp', email: 'procurement@acme.com', phone: '+1 212 555 9011', notes: 'Sponsor of Creative Web Portal design contract' };
        clientB = { name: 'Vortex Ventures', companyName: 'Vortex Digital', email: 'billing@vortex.io', phone: '+1 650 555 3300', notes: 'Mobile SaaS MVP development contract' };
      } else if (cat === 'Ecommerce Store') {
        clientA = { name: 'Amazon Warehouses', companyName: 'Amazon FBA Operations', email: 'fba-inbound@amazon.com', phone: '+1 888 280 4331', notes: 'Bulk return pallet distribution center' };
        clientB = { name: 'Direct Retail Customers', companyName: 'Public Web Portal Sales', email: 'sales@myshopify.com', phone: '+1 800 555 0100', notes: 'Aggregated consumer retail portal orders' };
      } else {
        clientA = { name: 'Zenith Group', companyName: 'Zenith Corp', email: 'contract@zenith.com', phone: '+1 202 555 0188', notes: 'Major municipal logistics contract' };
        clientB = { name: 'Nexus Limited', companyName: 'Nexus Global', email: 'finance@nexus.com', phone: '+1 312 555 0122', notes: 'Enterprise advisory customer' };
      }

      // POST Clients
      const clientARes = await fetch(`/api/companies/${currentCompanyId}/clients`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(clientA)
      });
      const clientBRes = await fetch(`/api/companies/${currentCompanyId}/clients`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(clientB)
      });
      const dbClientA = await clientARes.json();
      const dbClientB = await clientBRes.json();

      // 2. Create realistic Employees
      let empA, empB;
      if (cat === 'Medical Clinic') {
        empA = { name: 'Dr. Elizabeth Blackwell', email: 'blackwell@clinic.org', phone: '+1 555 889 0011', role: 'Chief Resident Physician', salary: '12000', performance: 'Excellent' };
        empB = { name: 'Nurse Clara Barton', email: 'clara@clinic.org', phone: '+1 555 889 0022', role: 'Head Nursing Supervisor', salary: '5500', performance: 'Excellent' };
      } else if (cat === 'Digital Agency' || cat === 'Software House') {
        empA = { name: 'Sarah Connor', email: 'sarah@agency.com', phone: '+1 555 204 1029', role: 'Creative Director', salary: '8500', performance: 'Excellent' };
        empB = { name: 'Alex Mercer', email: 'alex@devhouse.io', phone: '+1 555 330 9011', role: 'Principal Tech Lead', salary: '9500', performance: 'Excellent' };
      } else if (cat === 'Ecommerce Store') {
        empA = { name: 'Jane Miller', email: 'jane@mystore.com', phone: '+1 555 101 2020', role: 'Digital Store Manager', salary: '4800', performance: 'Excellent' };
        empB = { name: 'Samwise Gamgee', email: 'sam@mystore.com', phone: '+1 555 101 2030', role: 'Lead Warehouse Fulfillment', salary: '3200', performance: 'Excellent' };
      } else {
        empA = { name: 'John Smith', email: 'john@corp.com', phone: '+1 555 404 0011', role: 'Senior Site Manager', salary: '6500', performance: 'Excellent' };
        empB = { name: 'Emily Davis', email: 'emily@corp.com', phone: '+1 555 404 0022', role: 'Finance Coordinator', salary: '4500', performance: 'Excellent' };
      }

      const empARes = await fetch(`/api/companies/${currentCompanyId}/employees`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(empA)
      });
      const empBRes = await fetch(`/api/companies/${currentCompanyId}/employees`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(empB)
      });
      const dbEmpA = await empARes.json();
      const dbEmpB = await empBRes.json();

      // 3. Create Projects
      let projA, projB;
      if (cat === 'Medical Clinic') {
        projA = { name: 'Cardiology Center Upgrade', description: 'Upgrading diagnostic heart telemetry systems and monitoring displays.', budget: '45000', startDate: '2026-08-01', endDate: '2026-12-15', status: 'In Progress', clientId: dbClientA?.id, notes: 'Direct billing under contract 49A.', assignedEmployeeIds: dbEmpA?.id ? [dbEmpA.id] : [] };
        projB = { name: 'Surgical Ward Modernization', description: 'Deploying high-efficiency HEPA filters and modern sterilization enclosures.', budget: '80000', startDate: '2026-10-10', endDate: '2027-04-30', status: 'Pending', clientId: dbClientA?.id, notes: 'Requires third party safety sign-offs.', assignedEmployeeIds: dbEmpB?.id ? [dbEmpB.id] : [] };
      } else if (cat === 'Digital Agency' || cat === 'Software House') {
        projA = { name: 'Creative Web Portal Revamp', description: 'Redesigning core enterprise customer portal with Next.js & Tailwind CSS.', budget: '35000', startDate: '2026-07-10', endDate: '2026-09-30', status: 'In Progress', clientId: dbClientA?.id, notes: 'Milestone 1 finalized. Transitioning to API phase.', assignedEmployeeIds: dbEmpA?.id && dbEmpB?.id ? [dbEmpA.id, dbEmpB.id] : [] };
        projB = { name: 'Mobile App MVP Launch', description: 'Cross-platform iOS and Android app designed for micro-investment analytics.', budget: '55000', startDate: '2026-08-15', endDate: '2026-11-20', status: 'Pending', clientId: dbClientB?.id, notes: 'Requires Firebase Auth & Stripe micro-billing pipelines.', assignedEmployeeIds: dbEmpB?.id ? [dbEmpB.id] : [] };
      } else if (cat === 'Ecommerce Store') {
        projA = { name: 'Holiday Season Catalog Launch', description: 'Curating vendor supply catalogs and deploying localized landing campaigns.', budget: '15000', startDate: '2026-09-01', endDate: '2026-11-15', status: 'Pending', clientId: dbClientB?.id, notes: 'Focus on social media ad placement.', assignedEmployeeIds: dbEmpA?.id ? [dbEmpA.id] : [] };
        projB = { name: 'Shopify Checkout Optimization', description: 'Integrating headless Shopify React nodes and implementing single-page checkout flow.', budget: '22000', startDate: '2026-07-20', endDate: '2026-09-10', status: 'In Progress', clientId: dbClientB?.id, notes: 'Aim to reduce shopping cart bounce rate.', assignedEmployeeIds: dbEmpA?.id ? [dbEmpA.id] : [] };
      } else {
        projA = { name: 'Site Expansion 2026', description: 'Physical workspace expansion and structural optimization audits.', budget: '120000', startDate: '2026-08-01', endDate: '2027-02-28', status: 'Pending', clientId: dbClientA?.id, notes: 'Permits obtained from local councils.', assignedEmployeeIds: dbEmpA?.id ? [dbEmpA.id] : [] };
        projB = { name: 'B2B Distribution Overhaul', description: 'Redesigned supply transport chains to slash operational logistics lag.', budget: '35000', startDate: '2026-07-05', endDate: '2026-09-15', status: 'In Progress', clientId: dbClientB?.id, notes: 'Phase 1 baseline measurements recorded.', assignedEmployeeIds: dbEmpB?.id ? [dbEmpB.id] : [] };
      }

      const projARes = await fetch(`/api/companies/${currentCompanyId}/projects`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(projA)
      });
      const projBRes = await fetch(`/api/companies/${currentCompanyId}/projects`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(projB)
      });
      const dbProjA = await projARes.json();
      const dbProjB = await projBRes.json();

      // 4. Create Tasks
      const taskA = { title: 'Wireframes Approval Session', description: 'Review wireframe designs with client lead for signoff.', dueDate: '2026-07-28', status: 'Pending', priority: 'High', assignedToId: dbEmpA?.id };
      const taskB = { title: 'Durable Database Migrations', description: 'Run Drizzle PostgreSQL schema configurations on production cluster.', dueDate: '2026-07-15', status: 'Completed', priority: 'Medium', assignedToId: dbEmpB?.id };

      await fetch(`/api/companies/${currentCompanyId}/tasks`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(taskA)
      });
      await fetch(`/api/companies/${currentCompanyId}/tasks`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(taskB)
      });

      // 5. Create Transactions (Income & Expenses)
      const incA = { amount: 15000, description: 'Creative Web Portal - Milestone 1 signoff', category: 'Project Revenue', date: '2026-07-01' };
      const incB = { amount: 4500, description: 'B2B Consulting Hours Settlement', category: 'Consulting', date: '2026-07-04' };
      const expA = { amount: 1850, description: 'Amazon Cloud Web Servers (S3/EC2 & Database Hosting)', category: 'Hosting Servers', date: '2026-07-02' };

      await fetch(`/api/companies/${currentCompanyId}/income`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(incA)
      });
      await fetch(`/api/companies/${currentCompanyId}/income`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(incB)
      });
      await fetch(`/api/companies/${currentCompanyId}/expenses`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(expA)
      });

      // 6. Create Local Storage Inventory items (since InventoryManager reads local storage)
      const invItemsKey = `inv_items_${currentCompanyId}`;
      let invItems = [];
      if (cat === 'Medical Clinic') {
        invItems = [
          { id: 'item-1', code: 'MED-MASK-95', name: 'N95 Surgical Face Masks (Box of 50)', description: 'Fluid resistant, high particulate efficiency protective wear.', stock: 120, unitPrice: 24.50, minLevel: 30, logs: [{ id: 'log-1', type: 'IN', quantity: 120, memo: 'Initial clinic stock ingestion', date: new Date().toISOString() }] },
          { id: 'item-2', code: 'MED-STETH-01', name: 'Elite Diagnostic Acoustic Stethoscope', description: 'Dual-sided sound tuning, heavy metal acoustic core.', stock: 15, unitPrice: 185.00, minLevel: 5, logs: [{ id: 'log-2', type: 'IN', quantity: 15, memo: 'Purchase of core clinical diagnostic instruments', date: new Date().toISOString() }] }
        ];
      } else if (cat === 'Digital Agency' || cat === 'Software House') {
        invItems = [
          { id: 'item-1', code: 'HARD-MAC-16', name: 'MacBook Pro 16" (M3 Max, 64GB RAM)', description: 'Enterprise developer workstation and creative pipeline asset.', stock: 8, unitPrice: 3499.00, minLevel: 2, logs: [{ id: 'log-1', type: 'IN', quantity: 8, memo: 'Acquired developer hardware assets', date: new Date().toISOString() }] },
          { id: 'item-2', code: 'SOFT-UI-LIC', name: 'Universal UI Design Pro Studio Licenses', description: 'Annual seat subscription for vector graphics and prototyping dashboards.', stock: 25, unitPrice: 145.00, minLevel: 5, logs: [{ id: 'log-2', type: 'IN', quantity: 25, memo: 'Design Seat subscription license activation', date: new Date().toISOString() }] }
        ];
      } else {
        invItems = [
          { id: 'item-1', code: 'STOCK-PROD-01', name: 'Premium Wireless Noise-Canceling Earbuds', description: 'High fidelity audio drivers with active ambient sound cancellation.', stock: 450, unitPrice: 89.00, minLevel: 50, logs: [{ id: 'log-1', type: 'IN', quantity: 450, memo: 'Supplier dispatch delivery shipment', date: new Date().toISOString() }] },
          { id: 'item-2', code: 'STOCK-PROD-02', name: 'Ergonomic Memory-Foam Desk Office Chair', description: 'Adjustable lumbar support contours with high-durability mesh backing.', stock: 85, unitPrice: 199.00, minLevel: 10, logs: [{ id: 'log-2', type: 'IN', quantity: 85, memo: 'Warehouse cargo pallet intake', date: new Date().toISOString() }] }
        ];
      }
      localStorage.setItem(invItemsKey, JSON.stringify(invItems));

      // Done! Refresh company data
      await fetchCompanyData();
      localStorage.setItem(`completed_tour_${currentCompanyId}`, 'true');
      setIsTourOpen(false);
      alert('✨ Premium Demo Data injected successfully! Your dashboard is now alive.');
    } catch (err: any) {
      console.error(err);
      alert('Error injecting demo data.');
    } finally {
      setIsInjectingData(false);
    }
  };

  // Dark mode
  const [darkMode, setDarkMode] = useState(false);

  // 1. Observe Authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (!currentUser) {
        setCompanies([]);
        setCurrentCompanyId(null);
        setCompanyData(null);
      }
    });
    return unsubscribe;
  }, []);

  // 2. Fetch companies owned by user
  const fetchCompanies = async () => {
    if (!auth.currentUser) return;
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch('/api/companies', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to load companies list');
      const data = await res.json();
      setCompanies(data);
      
      // Select first company by default if none is chosen
      if (data.length > 0 && currentCompanyId === null) {
        setCurrentCompanyId(data[0].id);
      }
    } catch (err: any) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCompanies();
    }
  }, [user]);

  // 3. Fetch data for selected company
  const fetchCompanyData = async () => {
    if (!currentCompanyId || !auth.currentUser) return;
    setDataLoading(true);
    setDataError(null);
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch(`/api/companies/${currentCompanyId}/data`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch company operations database');
      const data: CompanyData = await res.json();
      setCompanyData(data);

      // Populate settings form with current state
      setEditName(data.company.name);
      setEditPhone(data.company.phone || '');
      setEditEmail(data.company.email || '');
      setEditAddress(data.company.address || '');
      setEditWebsite(data.company.website || '');
      setEditTaxInfo(data.company.taxInfo || '');
      setEditLogo(data.company.logo || null);
      setEditCurrency(data.company.currency || 'USD');
    } catch (err: any) {
      console.error(err);
      setDataError(err.message || 'Error syncing operations ledger.');
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    if (currentCompanyId) {
      fetchCompanyData();
    }
  }, [currentCompanyId]);

  // Automatically trigger onboarding guide for first-time profile setups
  useEffect(() => {
    if (currentCompanyId) {
      const completed = localStorage.getItem(`completed_tour_${currentCompanyId}`);
      if (!completed) {
        setIsTourOpen(true);
        setTourStep(0);
      }
    }
  }, [currentCompanyId]);

  // Ensure activeView is supported by current company category
  useEffect(() => {
    if (companyData) {
      const category = companyData.company.category;
      const allowedViews = CategoryViews[category] || [];
      const isAllowed = allowedViews.some(v => v.id === activeView);
      if (!isAllowed) {
        setActiveView('Dashboard');
      }
    }
  }, [companyData, activeView]);

  // Handle new company creation from Wizard
  const handleCompanyCreated = (company: Company) => {
    setCompanies(prev => [...prev, company]);
    setCurrentCompanyId(company.id);
    setIsCreatingNewCompany(false);
    setActiveView('Dashboard');
  };

  // Sign out
  const handleLogout = () => {
    signOut(auth);
  };

  // Update Company profile info
  const handleUpdateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCompanyId || !auth.currentUser) return;
    setIsSavingSettings(true);
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch(`/api/companies/${currentCompanyId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: editName,
          phone: editPhone,
          email: editEmail,
          address: editAddress,
          website: editWebsite,
          taxInfo: editTaxInfo,
          logo: editLogo,
          currency: editCurrency,
          category: companyData?.company.category,
          country: companyData?.company.country
        })
      });

      if (!res.ok) throw new Error('Failed to update company parameters');
      
      // Refresh local lists
      await fetchCompanies();
      await fetchCompanyData();
      alert('Company information updated successfully!');
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error updating settings');
    } finally {
      setIsSavingSettings(false);
    }
  };

  // Delete Company
  const handleDeleteCompany = async () => {
    if (!currentCompanyId || !auth.currentUser) return;
    const confirmText = prompt(`Type DELETE to permanently remove "${companyData?.company.name}" and erase all associated operating data. This is irreversible!`);
    if (confirmText !== 'DELETE') {
      alert('Deletion cancelled.');
      return;
    }

    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch(`/api/companies/${currentCompanyId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Failed to delete company');

      // Clear states
      const remainingCompanies = companies.filter(c => c.id !== currentCompanyId);
      setCompanies(remainingCompanies);
      setCompanyData(null);
      if (remainingCompanies.length > 0) {
        setCurrentCompanyId(remainingCompanies[0].id);
        setActiveView('Dashboard');
      } else {
        setCurrentCompanyId(null);
      }
      alert('Company deleted successfully.');
    } catch (err: any) {
      console.error(err);
      alert('Error deleting company.');
    }
  };

  // Select currency symbol helper
  const getCurrencySymbol = (code?: string) => {
    switch (code) {
      case 'EUR': return '€';
      case 'GBP': return '£';
      case 'PKR': return 'Rs. ';
      case 'INR': return '₹';
      case 'AED': return 'AED ';
      case 'SAR': return 'SR ';
      default: return '$';
    }
  };

  // Loader state for Auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-350" id="auth-loader">
        <Loader2 className="w-12 h-12 text-emerald-500 animate-spin mb-4" />
        <span className="text-xs uppercase font-extrabold tracking-widest text-slate-400">Verifying secure ecosystem credentials...</span>
      </div>
    );
  }

  // Auth Screen
  if (!user) {
    return <AuthScreen onAuthSuccess={fetchCompanies} />;
  }

  // Setup Wizard if NO companies
  if (companies.length === 0 || isCreatingNewCompany) {
    return (
      <SetupWizard
        onCompanyCreated={handleCompanyCreated}
        onCancel={companies.length > 0 ? () => setIsCreatingNewCompany(false) : undefined}
      />
    );
  }

  const currencySymbol = getCurrencySymbol(companyData?.company.currency);

  const renderActiveView = () => {
    if (dataLoading && !companyData) {
      return (
        <div className="h-96 flex flex-col items-center justify-center text-slate-400" id="view-loader">
          <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-3" />
          <p className="text-xs">Fetching company database ledger...</p>
        </div>
      );
    }

    if (!companyData) {
      return (
        <div className="p-8 text-center text-slate-400" id="view-error">
          <p className="text-sm">Failed to retrieve company database ledger.</p>
        </div>
      );
    }

    // Subscription plan locking logic:
    // Basic locks AIReports, WorkspaceHub, WhatsApp
    // Normal locks only AIReports
    // Business locks nothing
    const isLockedByPlan = (view: SubView): boolean => {
      if (subscriptionPlan === 'Business' || subscriptionPlan === 'Enterprise') return false;
      if (subscriptionPlan === 'Normal' || subscriptionPlan === 'Pro') {
        return view === 'AIReports';
      }
      // Otherwise default is Free/Basic
      return ['AIReports', 'WorkspaceHub', 'WhatsApp'].includes(view);
    };

    if (isLockedByPlan(activeView)) {
      return (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 max-w-2xl mx-auto shadow-sm text-center space-y-6 animate-fade-in" id="locked-module-screen">
          <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto border border-amber-500/20">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">Premium Operations Module Restricted</h2>
            <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
              Your active workspace is configured on the <span className="font-extrabold text-amber-500 uppercase">{subscriptionPlan} plan</span>. This premium utility remains locked on your current billing tier.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-left pt-2" id="upgrade-tier-options">
            {/* Basic Plan Card */}
            <div className={`p-4 rounded-2xl border flex flex-col justify-between h-44 transition-all ${['Free', 'Basic'].includes(subscriptionPlan) ? 'border-amber-500 bg-amber-500/[0.02] ring-2 ring-amber-500/10' : 'border-slate-200 dark:border-slate-800'}`}>
              <div>
                <div className="flex justify-between items-center">
                  <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Basic Starter</span>
                  {['Free', 'Basic'].includes(subscriptionPlan) && <span className="text-[8px] bg-amber-500/15 text-amber-500 font-extrabold px-1.5 py-0.5 rounded-md">Active</span>}
                </div>
                <h3 className="text-xs font-extrabold text-slate-850 dark:text-white mt-1">Basic Plan</h3>
                <p className="text-[9px] text-slate-400 mt-1.5 leading-relaxed">Core invoices, employees database, and cashflow charts. Locks AI strategy.</p>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-850">
                <span className="text-xs font-extrabold text-emerald-500">$29<span className="text-[8px] text-slate-400 font-medium">/mo</span></span>
                {!['Free', 'Basic'].includes(subscriptionPlan) && (
                  <button onClick={() => handleSelectPlan('Basic')} className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-bold rounded-lg text-[9px] uppercase cursor-pointer transition-colors">Select</button>
                )}
              </div>
            </div>

            {/* Normal Plan Card */}
            <div className={`p-4 rounded-2xl border flex flex-col justify-between h-44 transition-all ${subscriptionPlan === 'Normal' ? 'border-blue-500 bg-blue-500/[0.02] ring-2 ring-blue-500/10' : 'border-slate-200 dark:border-slate-800'}`}>
              <div>
                <div className="flex justify-between items-center">
                  <span className="text-[8px] font-extrabold text-blue-400 uppercase tracking-wider">Accelerate</span>
                  {subscriptionPlan === 'Normal' && <span className="text-[8px] bg-blue-500/15 text-blue-500 font-extrabold px-1.5 py-0.5 rounded-md">Active</span>}
                </div>
                <h3 className="text-xs font-extrabold text-slate-850 dark:text-white mt-1">Normal Plan</h3>
                <p className="text-[9px] text-slate-400 mt-1.5 leading-relaxed">Unlocks WhatsApp and proposal suites. Locks only advanced AI strategy audits.</p>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-850">
                <span className="text-xs font-extrabold text-emerald-500">$49<span className="text-[8px] text-slate-400 font-medium">/mo</span></span>
                {subscriptionPlan !== 'Normal' && (
                  <button onClick={() => handleSelectPlan('Normal')} className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-bold rounded-lg text-[9px] uppercase cursor-pointer transition-colors">Select</button>
                )}
              </div>
            </div>

            {/* Business Plan Card */}
            <div className={`p-4 rounded-2xl border flex flex-col justify-between h-44 transition-all ${subscriptionPlan === 'Business' ? 'border-emerald-500 bg-emerald-500/[0.02] ring-2 ring-emerald-500/10' : 'border-slate-200 dark:border-slate-800'}`}>
              <div>
                <div className="flex justify-between items-center">
                  <span className="text-[8px] font-extrabold text-emerald-500 uppercase tracking-wider">Corporate Elite</span>
                  {subscriptionPlan === 'Business' && <span className="text-[8px] bg-emerald-500/15 text-emerald-500 font-extrabold px-1.5 py-0.5 rounded-md">Active</span>}
                </div>
                <h3 className="text-xs font-extrabold text-slate-850 dark:text-white mt-1">Business Plan</h3>
                <p className="text-[9px] text-slate-400 mt-1.5 leading-relaxed">Unlocks all tools including Google Workspace and Gemini Strategic Audits.</p>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-850">
                <span className="text-xs font-extrabold text-emerald-500">$69<span className="text-[8px] text-slate-400 font-medium">/mo</span></span>
                {subscriptionPlan !== 'Business' && (
                  <button onClick={() => handleSelectPlan('Business')} className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg text-[9px] uppercase cursor-pointer transition-colors shadow-sm">Upgrade</button>
                )}
              </div>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-150 dark:border-slate-850 text-left">
            <span className="text-[8px] font-extrabold uppercase text-slate-400 block tracking-widest">Instant Demo Access</span>
            <p className="text-[9px] text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
              Select any billing plan above to immediately toggle access constraints in real time for testing!
            </p>
          </div>
        </div>
      );
    }

    switch (activeView) {
      case 'Pricing':
        return (
          <div className="space-y-6" id="pricing-view">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm text-center space-y-2">
              <span className="text-[10px] font-extrabold text-emerald-500 uppercase tracking-widest block">Corporate Plans & Gating</span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">ERP<span className="text-emerald-500">One</span> <span className="text-xs font-normal text-slate-500">by bytarix</span> Premium Tiers</h2>
              <p className="text-xs text-slate-400 max-w-xl mx-auto leading-relaxed">
                Choose the best tier to scale your enterprise operations. Select any plan below to immediately apply its feature constraints and unlock premium portals for testing!
              </p>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 p-5 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4" id="post-payment-warning-box">
              <div className="space-y-1 text-left">
                <h4 className="text-xs font-extrabold text-amber-600 dark:text-amber-400 flex items-center gap-1.5 uppercase tracking-wider">
                  ⚠️ Post-Payment Verification Setup
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed max-w-3xl">
                  Once your chosen payment tier is active, you are granted a <strong>3-day trial period of full access</strong>. To permanently clear and register your subscription ledger, please take a screenshot of your payment confirmation and send it to our email or submit it in the <strong>Support & Contact</strong> tab.
                </p>
              </div>
              <button 
                onClick={() => setActiveView('Contact')}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl cursor-pointer shrink-0 transition-colors"
                id="btn-go-contact-warning"
              >
                Go to Support & Contact
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="pricing-plans-grid">
              {/* Basic Card */}
              <div className={`p-6 rounded-3xl border flex flex-col justify-between bg-white dark:bg-slate-900 relative ${['Free', 'Basic'].includes(subscriptionPlan) ? 'border-amber-500 ring-2 ring-amber-500/10' : 'border-slate-200 dark:border-slate-800'}`}>
                {['Free', 'Basic'].includes(subscriptionPlan) && (
                  <span className="absolute top-4 right-4 bg-amber-500/15 text-amber-500 font-extrabold text-[9px] px-2 py-0.5 rounded-full uppercase">Active</span>
                )}
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Basic Starter</h3>
                  <p className="text-[11px] text-slate-400 mt-1">Excellent for single-user service operations.</p>
                  <div className="my-5">
                    <span className="text-3xl font-black text-slate-900 dark:text-white">$29</span>
                    <span className="text-xs text-slate-400">/mo</span>
                  </div>
                  <ul className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-4">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Local CRM & Employee Rosters
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Financial General Ledger
                    </li>
                    <li className="flex items-center gap-2 text-slate-350 dark:text-slate-650 line-through">
                      <Lock className="w-3.5 h-3.5 text-slate-300 dark:text-slate-700 shrink-0" /> Client WhatsApp Collaboration (Locked)
                    </li>
                    <li className="flex items-center gap-2 text-slate-350 dark:text-slate-650 line-through">
                      <Lock className="w-3.5 h-3.5 text-slate-300 dark:text-slate-700 shrink-0" /> Google Workspace Integration (Locked)
                    </li>
                    <li className="flex items-center gap-2 text-slate-350 dark:text-slate-650 line-through">
                      <Lock className="w-3.5 h-3.5 text-slate-300 dark:text-slate-700 shrink-0" /> Generative AI Strategic Audits (Locked)
                    </li>
                  </ul>
                </div>
                <div className="mt-6">
                  {['Free', 'Basic'].includes(subscriptionPlan) ? (
                    <div className="w-full py-2 bg-slate-100 dark:bg-slate-800 text-slate-400 font-bold rounded-xl text-center text-xs">Currently Configured</div>
                  ) : (
                    <button onClick={() => handleSelectPlan('Basic')} className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-colors cursor-pointer text-xs">Switch to Basic</button>
                  )}
                </div>
              </div>

              {/* Normal Card */}
              <div className={`p-6 rounded-3xl border flex flex-col justify-between bg-white dark:bg-slate-900 relative ${subscriptionPlan === 'Normal' ? 'border-blue-500 ring-2 ring-blue-500/10' : 'border-slate-200 dark:border-slate-800'}`}>
                {subscriptionPlan === 'Normal' && (
                  <span className="absolute top-4 right-4 bg-blue-500/15 text-blue-500 font-extrabold text-[9px] px-2 py-0.5 rounded-full uppercase">Active</span>
                )}
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Normal (Accelerate)</h3>
                  <p className="text-[11px] text-slate-400 mt-1">Perfect for fast-growing agencies & clinics.</p>
                  <div className="my-5">
                    <span className="text-3xl font-black text-slate-900 dark:text-white">$49</span>
                    <span className="text-xs text-slate-400">/mo</span>
                  </div>
                  <ul className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-4">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Local CRM & Employee Rosters
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Financial General Ledger
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Client WhatsApp Collaboration
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Google Workspace Integration
                    </li>
                    <li className="flex items-center gap-2 text-slate-350 dark:text-slate-650 line-through">
                      <Lock className="w-3.5 h-3.5 text-slate-300 dark:text-slate-700 shrink-0" /> Generative AI Strategic Audits (Locked)
                    </li>
                  </ul>
                </div>
                <div className="mt-6">
                  {subscriptionPlan === 'Normal' ? (
                    <div className="w-full py-2 bg-slate-100 dark:bg-slate-800 text-slate-400 font-bold rounded-xl text-center text-xs">Currently Configured</div>
                  ) : (
                    <button onClick={() => handleSelectPlan('Normal')} className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-colors cursor-pointer text-xs">Switch to Normal</button>
                  )}
                </div>
              </div>

              {/* Business Card */}
              <div className={`p-6 rounded-3xl border flex flex-col justify-between bg-white dark:bg-slate-900 relative ${subscriptionPlan === 'Business' ? 'border-emerald-500 ring-2 ring-emerald-500/10' : 'border-slate-200 dark:border-slate-800'}`}>
                {subscriptionPlan === 'Business' && (
                  <span className="absolute top-4 right-4 bg-emerald-500/15 text-emerald-500 font-extrabold text-[9px] px-2 py-0.5 rounded-full uppercase">Active</span>
                )}
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Business Corporate</h3>
                  <p className="text-[11px] text-slate-400 mt-1">Full access with advanced machine intelligence.</p>
                  <div className="my-5">
                    <span className="text-3xl font-black text-slate-900 dark:text-white">$69</span>
                    <span className="text-xs text-slate-400">/mo</span>
                  </div>
                  <ul className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-4">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Local CRM & Employee Rosters
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Financial General Ledger
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Client WhatsApp Collaboration
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Google Workspace Integration
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Generative AI Strategic Audits (UNLOCKED)
                    </li>
                  </ul>
                </div>
                <div className="mt-6">
                  {subscriptionPlan === 'Business' ? (
                    <div className="w-full py-2 bg-slate-100 dark:bg-slate-800 text-slate-400 font-bold rounded-xl text-center text-xs">Currently Configured</div>
                  ) : (
                    <button onClick={() => handleSelectPlan('Business')} className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-colors cursor-pointer text-xs">Switch to Business</button>
                  )}
                </div>
              </div>
            </div>

            {/* Explanation Section */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
              <div className="flex items-center gap-2.5 text-slate-900 dark:text-white">
                <Info className="w-5 h-5 text-emerald-500 shrink-0" />
                <h3 className="text-sm font-bold uppercase tracking-wider">Gateway Payment & Tracking Mechanics Guide</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                As the owner (<span className="font-bold text-white">Founder Mohid Malik</span>), you asked how clients can pay you, how you can know who paid, and how many persons use your app when using <span className="font-semibold text-emerald-400">PayPal & Payoneer</span>. Here is how we track and settle SaaS billing automatically in production:
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-850 space-y-2">
                  <h4 className="font-bold text-slate-850 dark:text-white flex items-center gap-1.5">
                    <span className="p-1 rounded bg-blue-500/10 text-blue-500">💳</span> PayPal Integration Flow
                  </h4>
                  <p className="text-slate-400 leading-relaxed text-[11px]">
                    PayPal provides a pre-coded checkout page called "Smart Buttons". By embedding your specific PayPal Client ID into the button script, clients click to pay. Upon payment, PayPal fires an immediate <strong className="text-white">Webhook</strong> to your backend endpoint (<code className="text-emerald-400">/api/payments/paypal-ipn</code>). This logs their unique Email, Transaction ID, Amount, and upgrades their database entry instantly.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-850 space-y-2">
                  <h4 className="font-bold text-slate-850 dark:text-white flex items-center gap-1.5">
                    <span className="p-1 rounded bg-amber-500/10 text-amber-500">💸</span> Payoneer Integration Flow
                  </h4>
                  <p className="text-slate-400 leading-relaxed text-[11px]">
                    Payoneer operates highly-adaptable B2B request portals. Using Payoneer's Checkout REST API, you submit a payment request from your backend whenever a company signs up. Once paid, Payoneer invokes a background API callback to authorize and record the user's updated company status, logging the settlement securely inside our PostgreSQL database.
                  </p>
                </div>
              </div>

              {/* Simulated active subscribers ledger */}
              <div className="border border-slate-150 dark:border-slate-850 rounded-2xl overflow-hidden mt-4">
                <div className="bg-slate-50 dark:bg-slate-950/70 px-4 py-3 border-b border-slate-150 dark:border-slate-850 flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase text-slate-400">Simulated Real-Time Subscribers Ledger ({companies.length + 3} active clients)</span>
                  <span className="text-[9px] bg-emerald-500/15 text-emerald-500 px-2 py-0.5 rounded-full font-bold">Billing Active</span>
                </div>
                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-100/50 dark:bg-slate-900/40 text-slate-400 text-[10px] uppercase font-bold border-b border-slate-150 dark:border-slate-850">
                        <th className="p-3">Subscriber Company</th>
                        <th className="p-3">Email Address</th>
                        <th className="p-3">Plan Bracket</th>
                        <th className="p-3">Settlement Date</th>
                        <th className="p-3">Gateway</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150 dark:divide-slate-850 text-slate-350">
                      <tr>
                        <td className="p-3 font-bold text-slate-850 dark:text-white">Mohid Malik Ltd (You)</td>
                        <td className="p-3">mohid@founder.com</td>
                        <td className="p-3"><span className="text-emerald-500 font-extrabold">Business</span></td>
                        <td className="p-3 font-mono text-[10px]">Today</td>
                        <td className="p-3">System Admin</td>
                        <td className="p-3"><span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded-md font-bold">ACTIVE</span></td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold text-slate-850 dark:text-white">Aetna Clinical Care</td>
                        <td className="p-3">billing@aetna.com</td>
                        <td className="p-3"><span className="text-blue-400 font-bold">Normal</span></td>
                        <td className="p-3 font-mono text-[10px]">2026-07-01</td>
                        <td className="p-3">PayPal</td>
                        <td className="p-3"><span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded-md font-bold">PAID</span></td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold text-slate-850 dark:text-white">Acme Design House</td>
                        <td className="p-3">procure@acmedesign.co</td>
                        <td className="p-3"><span className="text-amber-500 font-bold">Basic</span></td>
                        <td className="p-3 font-mono text-[10px]">2026-06-28</td>
                        <td className="p-3">Payoneer</td>
                        <td className="p-3"><span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded-md font-bold">PAID</span></td>
                      </tr>
                      {companies.filter(c => c.id !== currentCompanyId).map((c, i) => (
                        <tr key={c.id}>
                          <td className="p-3 font-bold text-slate-850 dark:text-white">{c.name}</td>
                          <td className="p-3">admin@{c.name.toLowerCase().replace(/\s+/g, '')}.com</td>
                          <td className="p-3"><span className="text-amber-500 font-bold">Basic</span></td>
                          <td className="p-3 font-mono text-[10px]">2026-07-02</td>
                          <td className="p-3">PayPal</td>
                          <td className="p-3"><span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded-md font-bold">PAID</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        );

      case 'Privacy':
        return (
          <div className="space-y-6" id="privacy-view">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl shadow-sm space-y-4 max-w-4xl mx-auto">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-5 text-slate-900 dark:text-white">
                <Shield className="w-6 h-6 text-emerald-500" />
                <div>
                  <h2 className="text-base font-extrabold uppercase tracking-wide">Privacy & Safety Policy</h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">Last revised: July 2026</p>
                </div>
              </div>

              <div className="space-y-4.5 text-xs text-slate-400 leading-relaxed">
                <p>
                  At <span className="font-extrabold text-emerald-500">ERPOne</span>, we take data security very seriously. This Policy outlines how we secure corporate data, database ledgers, payroll records, and operational assets. Under the leadership of our <strong className="text-slate-850 dark:text-white">Founder Mohid Malik</strong>, we ensure absolute transparency.
                </p>

                <h3 className="font-extrabold text-slate-850 dark:text-white mt-4 uppercase text-[11px]">1. Data Storage & PostgreSQL Operations Database</h3>
                <p>
                  All structured corporate data (including Employees roster, Client CRM, Projects pipeline, and General Ledger items) are processed and persisted inside a secure <strong className="text-white">PostgreSQL relational database</strong> managed on Google Cloud Platform. We isolate company data securely using specific tenant filters so data from one company can never be accessed by another.
                </p>

                <h3 className="font-extrabold text-slate-850 dark:text-white mt-4 uppercase text-[11px]">2. Secured Firebase Authentication</h3>
                <p>
                  We do not store passwords. User authorization, signups, and credential tokens are managed by <strong className="text-white">Firebase Authentication</strong>. When accessing the system, your authorization is checked via a cryptographically signed token, ensuring that your corporate records remain completely immune to unauthorized breaches.
                </p>

                <h3 className="font-extrabold text-slate-850 dark:text-white mt-4 uppercase text-[11px]">3. Client Consent & WhatsApp Communications</h3>
                <p>
                  Client information remains private. We do not harvest or share client phone numbers or email addresses entered inside your workspace. Direct WhatsApp integrations utilize your local app intents, meaning no external communication logs are stored on our servers.
                </p>

                <h3 className="font-extrabold text-slate-850 dark:text-white mt-4 uppercase text-[11px]">4. Local Device Persistence</h3>
                <p>
                  Inventory items, settings forms, and simulated application states use standard, offline-first secure <strong className="text-white">localStorage</strong> caches keyed specifically to your browser viewport. You can clear this cache at any time to remove physical tracking logs from your device.
                </p>
              </div>
            </div>
          </div>
        );

      case 'Terms':
        return (
          <div className="space-y-6" id="terms-view">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl shadow-sm space-y-4 max-w-4xl mx-auto">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-5 text-slate-900 dark:text-white">
                <FileText className="w-6 h-6 text-emerald-500" />
                <div>
                  <h2 className="text-base font-extrabold uppercase tracking-wide">Terms of Service</h2>
                  <p className="text-[11px] text-slate-400 mt-0.5">Authorized Agreement: July 2026</p>
                </div>
              </div>

              <div className="space-y-4.5 text-xs text-slate-400 leading-relaxed">
                <p>
                  This agreement dictates the terms of use for <span className="font-extrabold text-emerald-500">ERPOne</span>. By provisioning a company workspace, you agree to these conditions laid out by the executive board, chaired by <strong className="text-slate-850 dark:text-white">Founder Mohid Malik</strong>.
                </p>

                <h3 className="font-extrabold text-slate-850 dark:text-white mt-4 uppercase text-[11px]">1. Scope of Use & Subscriptions</h3>
                <p>
                  ERPOne provides SaaS operations management. The Basic Plan is restricted to core databases; the Normal Plan unlocks communication tools; and the Business Plan unlocks advanced AI audits. Subscriptions are billed on a recurring monthly cycle and can be cancelled at any time via PayPal or Payoneer portals.
                </p>

                <h3 className="font-extrabold text-slate-850 dark:text-white mt-4 uppercase text-[11px]">2. Accuracy of Financial Calculators & Invoices</h3>
                <p>
                  While our margin calculators, project pipelines, and invoice templates provide extreme precision, you assume ultimate responsibility for checking tax info, currencies, and local accounting laws before issuing customer claims.
                </p>

                <h3 className="font-extrabold text-slate-850 dark:text-white mt-4 uppercase text-[11px]">3. Data Deletion Guarantee</h3>
                <p>
                  Should you decide to terminate your account and select "DELETE" under Settings, our database immediately expunges all rows in our PostgreSQL tables linked to your ID, ensuring complete erasure of your corporate footprints.
                </p>
              </div>
            </div>
          </div>
        );

      case 'Contact':
        return (
          <div className="space-y-6" id="contact-view">
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-4" id="contact-header">
              <div className="text-left">
                <span className="text-[10px] font-extrabold text-emerald-500 uppercase tracking-widest block">Corporate Desk & Verification Ledger</span>
                <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1">Support, Profile Billing & Post-Payment</h2>
                <p className="text-xs text-slate-400 mt-1">Configure your corporate account details, scan the dynamic payment QR code, and submit successful payment transaction screenshots to Founder Mohid Malik.</p>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-250 dark:border-slate-700 rounded-full text-[10px] font-extrabold uppercase tracking-wide text-slate-500 shrink-0">
                <span>Active Tier: {subscriptionPlan}</span>
              </div>
            </div>

            {/* 3-Step Funnel Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="contact-panel-layout">
              
              {/* STEP 1: Billing Profile & Payments (4 cols) */}
              <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col justify-between text-left" id="edit-billing-card">
                <div>
                  <div className="border-b border-slate-150 dark:border-slate-800 pb-3 mb-4 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-extrabold text-emerald-500 uppercase tracking-wider block">Step 1 of 3</span>
                      <h3 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mt-0.5">Billing Credentials</h3>
                    </div>
                    <span className="text-[9px] px-2 py-0.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-full font-bold">1</span>
                  </div>

                  <form onSubmit={(e) => {
                    e.preventDefault();
                    if (currentCompanyId) {
                      localStorage.setItem(`billing_name_${currentCompanyId}`, billingName);
                      localStorage.setItem(`billing_email_${currentCompanyId}`, billingEmail);
                      localStorage.setItem(`billing_phone_${currentCompanyId}`, billingPhone);
                      localStorage.setItem(`pay_method_${currentCompanyId}`, paymentMethod);
                      localStorage.setItem(`pay_account_${currentCompanyId}`, paymentAccount);
                    }
                    alert('💾 Corporate Billing Profile and Payment Method saved successfully! These credentials are now mapped to your SaaS ledger.');
                  }} className="space-y-4 text-xs">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Full Name</label>
                      <input 
                        type="text" 
                        required 
                        value={billingName} 
                        onChange={(e) => setBillingName(e.target.value)} 
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500" 
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Corporate Email</label>
                      <input 
                        type="email" 
                        required 
                        value={billingEmail} 
                        onChange={(e) => setBillingEmail(e.target.value)} 
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500" 
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Phone Number</label>
                      <input 
                        type="text" 
                        value={billingPhone} 
                        onChange={(e) => setBillingPhone(e.target.value)} 
                        placeholder="+1 (555) 000-0000"
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500" 
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Active Payment Method</label>
                      <select 
                        value={paymentMethod} 
                        onChange={(e) => setPaymentMethod(e.target.value)} 
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      >
                        <option value="PayPal">PayPal</option>
                        <option value="Payoneer">Payoneer</option>
                        <option value="Direct Bank Wire">Direct Bank Wire / Raast</option>
                        <option value="Credit Card">Credit Card</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Billing Account / ID / Email</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="eg. paypal@yourdomain.com" 
                        value={paymentAccount} 
                        onChange={(e) => setPaymentAccount(e.target.value)} 
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-emerald-500" 
                      />
                    </div>

                    <button 
                      type="submit" 
                      className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl cursor-pointer transition-colors"
                    >
                      💾 Save Billing Profile
                    </button>
                  </form>
                </div>
              </div>

              {/* STEP 2: Interactive Dynamic QR Code Generator (4 cols) */}
              <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col justify-between text-left" id="qr-payment-card">
                <div className="space-y-4">
                  <div className="border-b border-slate-150 dark:border-slate-800 pb-3 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-extrabold text-emerald-500 uppercase tracking-wider block">Step 2 of 3</span>
                      <h3 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mt-0.5">Dynamic QR Checkout</h3>
                    </div>
                    <span className="text-[9px] px-2 py-0.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-full font-bold">2</span>
                  </div>

                  {/* Payment Type Tabs */}
                  <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl">
                    <button
                      onClick={() => setQrType('Bank')}
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                        qrType === 'Bank'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      🏦 Bank / Raast QR
                    </button>
                    <button
                      onClick={() => setQrType('PayPal')}
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                        qrType === 'PayPal'
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      💳 PayPal Express QR
                    </button>
                  </div>

                  {/* QR Image Frame & Interactive Generator */}
                  <div className="relative border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl flex flex-col items-center justify-center space-y-3">
                    <div className="relative w-44 h-44 bg-white p-2 rounded-xl shadow-inner border border-slate-100 flex items-center justify-center">
                      {qrCodeDataUrl ? (
                        <img 
                          src={qrCodeDataUrl} 
                          alt="Dynamic Payment QR Code" 
                          className="w-full h-full object-contain" 
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center space-y-2 text-slate-400">
                          <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
                          <span className="text-[9px] font-bold uppercase">Generating QR...</span>
                        </div>
                      )}
                      
                      {/* Brand overlay sticker inside the center of QR code */}
                      <div className="absolute w-8 h-8 rounded-full bg-slate-900 text-[8px] font-black tracking-tighter text-emerald-500 flex items-center justify-center border border-emerald-500 shadow-lg select-none">
                        ERP1
                      </div>
                    </div>

                    {/* Active Plan Selector & Dynamic Price Indicator */}
                    <div className="w-full text-center">
                      <div className="flex justify-between items-center text-[10px] text-slate-400 mb-1.5 px-1">
                        <span>Invoice Amount:</span>
                        <span className="font-extrabold text-emerald-500">
                          {qrSelectedPlan === 'Basic' && '$29.00 / month'}
                          {qrSelectedPlan === 'Normal' && '$49.00 / month'}
                          {qrSelectedPlan === 'Business' && '$69.00 / month'}
                          {qrSelectedPlan === 'Free' && '$0.00 (Trial)'}
                        </span>
                      </div>

                      {/* Manual switcher so the client can preview pricing tiers */}
                      <select
                        value={qrSelectedPlan}
                        onChange={(e) => setQrSelectedPlan(e.target.value)}
                        className="w-full px-2 py-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-855 rounded-lg text-[10px] font-bold text-slate-800 dark:text-slate-300 focus:outline-none"
                      >
                        <option value="Basic">Basic Plan Tier ($29/mo)</option>
                        <option value="Normal">Normal Plan Tier ($49/mo)</option>
                        <option value="Business">Business Plan Tier ($69/mo)</option>
                      </select>
                    </div>
                  </div>

                  {/* Copy Account coordinates details */}
                  <div className="bg-slate-50 dark:bg-slate-950/30 border border-slate-150 dark:border-slate-850 p-3 rounded-xl text-[9px] text-slate-500 dark:text-slate-400 space-y-1.5">
                    {qrType === 'PayPal' ? (
                      <div>
                        <p className="font-bold text-slate-750 dark:text-white">PayPal Recipient Desk:</p>
                        <p className="font-mono text-emerald-500">wmohid54@gmail.com</p>
                        <p className="mt-1 leading-snug">Scanned QR opens native PayPal pre-configured for instant checkout.</p>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span className="font-bold">Bank Name:</span>
                          <span className="text-slate-700 dark:text-slate-300">Allied Bank Limited (ABL)</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-bold">Account Title:</span>
                          <span className="text-slate-700 dark:text-slate-300">Mohid Malik</span>
                        </div>
                        <div className="flex justify-between items-center gap-1">
                          <span className="font-bold">IBAN / Raast:</span>
                          <span className="font-mono text-emerald-500">PK23 ABL 0110 0023 4567 8901</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-bold">Ref Code:</span>
                          <span className="font-mono text-amber-500 uppercase">ERP-{currentCompanyId?.slice(0, 8).toUpperCase() || 'TX-99'}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* QR Controls */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        let details = '';
                        if (qrType === 'PayPal') {
                          let price = '29';
                          if (qrSelectedPlan === 'Normal') price = '49';
                          if (qrSelectedPlan === 'Business') price = '69';
                          details = `PayPal Link: https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=wmohid54@gmail.com&amount=${price}&currency_code=USD&item_name=ERPOne%20SaaS%20Subscription%20-${qrSelectedPlan}%20for%20${encodeURIComponent(companyData?.company.name || 'Enterprise')}`;
                        } else {
                          let price = '29';
                          if (qrSelectedPlan === 'Normal') price = '49';
                          if (qrSelectedPlan === 'Business') price = '69';
                          details = `--- ERPOne by bytarix Bank Details ---\nPlan: ${qrSelectedPlan} ($${price}/mo)\nBeneficiary Bank: Allied Bank Limited (ABL)\nAccount Title: Mohid Malik\nIBAN: PK23 ABL 0110 0023 4567 8901\nReference Code: ERP-${currentCompanyId?.slice(0, 8).toUpperCase() || 'TX-99'}\nEmail: wmohid54@gmail.com`;
                        }
                        navigator.clipboard.writeText(details);
                        setCopyFeedback(true);
                        setTimeout(() => setCopyFeedback(false), 2000);
                      }}
                      className="py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 font-extrabold text-[9px] uppercase tracking-wider rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      {copyFeedback ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Info</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => {
                        if (!qrCodeDataUrl) return;
                        const link = document.createElement('a');
                        link.href = qrCodeDataUrl;
                        link.download = `ERPOne_Payment_QR_${qrSelectedPlan}.png`;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                      className="py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 font-extrabold text-[9px] uppercase tracking-wider rounded-xl cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download QR</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* STEP 3: Screenshot Upload / Verification Form (4 cols) */}
              <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col justify-between text-left" id="upload-screenshot-card">
                <div className="space-y-4">
                  <div className="border-b border-slate-150 dark:border-slate-800 pb-3 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] font-extrabold text-emerald-500 uppercase tracking-wider block">Step 3 of 3</span>
                      <h3 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mt-0.5">Payment Verification</h3>
                    </div>
                    <span className="text-[9px] px-2 py-0.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-full font-bold">3</span>
                  </div>

                  <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed space-y-2">
                    <p className="font-extrabold text-amber-600 dark:text-amber-400 uppercase">📢 ACTION REQUIRED:</p>
                    <p>Once you finish paying on PayPal, Mobile Banking App, or Raast, please **take a screenshot of your successful transaction confirmation page**.</p>
                    <p>Upload that screenshot below to package it, then email the file directly to <strong className="text-emerald-500">wmohid54@gmail.com</strong> for swift manual approval.</p>
                  </div>

                  {uploadedScreenshot ? (
                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-center space-y-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto">
                        <CheckCircle className="w-5 h-5 animate-bounce" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[11px] font-bold text-slate-800 dark:text-white">Screenshot Uploaded Successfully!</p>
                        <p className="text-[9px] text-slate-400 truncate">File: {uploadedScreenshotName}</p>
                      </div>
                      <div className="pt-2 border-t border-emerald-500/10 flex gap-2">
                        <button 
                          onClick={() => {
                            setUploadedScreenshot(null);
                            setUploadedScreenshotName('');
                            if (currentCompanyId) {
                              localStorage.removeItem(`screenshot_${currentCompanyId}`);
                              localStorage.removeItem(`screenshot_name_${currentCompanyId}`);
                            }
                          }} 
                          className="flex-1 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-400 font-bold rounded-lg text-[9px] uppercase cursor-pointer"
                        >
                          Remove
                        </button>
                        <a 
                          href={`mailto:wmohid54@gmail.com?subject=ERPOne Payment Verification Screenshot - ${billingName}&body=Hi Founder Mohid Malik,%0D%0A%0D%0AI have successfully completed payment of $29/$49/$69 via ${paymentMethod} for my business: ${companyData?.company.name}.%0D%0A%0D%0APlease find my payment transaction screenshot attached.%0D%0A%0D%0ABilling Name: ${billingName}%0D%0ABilling Account: ${paymentAccount}%0D%0AMy Account Email: ${billingEmail}%0D%0A%0D%0AThank you!`}
                          className="flex-1 py-1 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg text-[9px] uppercase text-center block animate-pulse"
                        >
                          Send Email
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase">Upload Transaction Screenshot</label>
                      <div className="border-2 border-dashed border-slate-250 dark:border-slate-800 hover:border-emerald-500/50 rounded-2xl p-6 text-center transition-colors relative cursor-pointer group bg-slate-50/50 dark:bg-slate-950/20">
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                setUploadedScreenshot(reader.result as string);
                                setUploadedScreenshotName(file.name);
                                if (currentCompanyId) {
                                  localStorage.setItem(`screenshot_${currentCompanyId}`, reader.result as string);
                                  localStorage.setItem(`screenshot_name_${currentCompanyId}`, file.name);
                                }
                                alert(`📸 Success! Packed payment screenshot '${file.name}'. Please click the 'Send Email' button to email it to wmohid54@gmail.com to activate your permanent membership.`);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                        />
                        <Upload className="w-8 h-8 text-slate-400 group-hover:text-emerald-500 mx-auto mb-2 transition-colors" />
                        <span className="text-[10px] font-bold text-slate-800 dark:text-white block">Drag and drop, or browse file</span>
                        <span className="text-[9px] text-slate-400 block mt-1">Supports PNG, JPG, JPEG</span>
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <button 
                      onClick={() => {
                        const emailTitle = encodeURIComponent(`Inquiry from ${billingName}`);
                        window.open(`mailto:wmohid54@gmail.com?subject=${emailTitle}`);
                      }} 
                      className="w-full py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 font-extrabold text-[10px] uppercase tracking-wider rounded-xl cursor-pointer transition-colors"
                    >
                      ✉️ General Support Inquiry
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom Row: Corporate Contact & Founder bio */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="contact-bottom-row">
              
              {/* App Corporate Office (Left half) */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4 text-left">
                <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center border border-emerald-500/20">
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">App Corporate Office</h3>
                  <p className="text-sm font-black text-slate-900 dark:text-white mt-1">ERPOne by bytarix Systems Inc.</p>
                </div>
                <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-left text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-emerald-500" />
                    <span className="font-bold text-slate-700 dark:text-slate-300">wmohid54@gmail.com</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-emerald-500" />
                    <span>www.mohidmalik.com</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-emerald-500" />
                    <span>+1 (800) 555-ERPO</span>
                  </div>
                </div>
              </div>

              {/* Founder Profile Card (Right half) */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col justify-center text-center space-y-3">
                <div className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-blue-600 rounded-full flex items-center justify-center mx-auto text-white text-xl font-black border-2 border-white dark:border-slate-950 shadow-md">
                  MM
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">Mohid Malik</h4>
                  <span className="text-[9px] font-extrabold uppercase text-emerald-500 tracking-wider block">Founder & Chief Architect</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Contact: wmohid54@gmail.com</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed pt-1.5 border-t border-slate-100 dark:border-slate-800">
                  "Crafting modern digital tools to secure operations and empower clinics and software teams worldwide."
                </p>
              </div>

            </div>

          </div>
        );

      case 'Dashboard':
        return <DashboardView data={companyData} currencySymbol={currencySymbol} />;
      case 'Inventory':
        return <InventoryManager data={companyData} category={companyData.company.category} />;
      case 'Employees':
        return <EmployeesView data={companyData} onRefresh={fetchCompanyData} />;
      case 'Clients':
        return <ClientsView data={companyData} onRefresh={fetchCompanyData} />;
      case 'Projects':
        return <ProjectsView data={companyData} onRefresh={fetchCompanyData} currencySymbol={currencySymbol} />;
      case 'Tasks':
        return <TasksView data={companyData} onRefresh={fetchCompanyData} />;
      case 'Finance':
        return <FinanceView data={companyData} onRefresh={fetchCompanyData} currencySymbol={currencySymbol} />;
      case 'InvoiceGenerator':
        return <InvoiceGenerator data={companyData} onRefresh={fetchCompanyData} currencySymbol={currencySymbol} />;
      case 'ProposalGenerator':
        return <ProposalGenerator data={companyData} currencySymbol={currencySymbol} />;
      case 'WhatsApp':
        return <WhatsAppIntegration data={companyData} currencySymbol={currencySymbol} />;
      case 'Calculator':
        return <Calculator data={companyData} />;
      case 'AIReports':
        return <AIReports data={companyData} />;
      case 'WorkspaceHub':
        return <WorkspaceHub data={companyData} currencySymbol={currencySymbol} />;
      case 'Settings':
        return (
          <div className="space-y-6" id="settings-view">
            
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm flex items-center justify-between" id="settings-header">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Settings className="w-5 h-5 text-slate-500" /> Company Parameters & Security
                </h2>
                <p className="text-xs text-slate-400 mt-1">Update registration profiles, website linkages, tax details, and manage destructive erasure tools.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="settings-grid">
              {/* Profile Config */}
              <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm" id="edit-profile-card">
                <form onSubmit={handleUpdateCompany} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Company Name *</label>
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Tax Registration (Tax Info)</label>
                      <input
                        type="text"
                        value={editTaxInfo}
                        onChange={(e) => setEditTaxInfo(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Email address</label>
                      <input
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Website URL</label>
                      <input
                        type="url"
                        value={editWebsite}
                        onChange={(e) => setEditWebsite(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Physical Address</label>
                    <textarea
                      value={editAddress}
                      onChange={(e) => setEditAddress(e.target.value)}
                      rows={2}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500 resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Logo Base64 / URL</label>
                    <input
                      type="text"
                      value={editLogo || ''}
                      onChange={(e) => setEditLogo(e.target.value || null)}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={isSavingSettings}
                      className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
                      id="btn-save-settings"
                    >
                      {isSavingSettings ? 'Saving Changes...' : 'Save Company Profile'}
                    </button>
                  </div>
                </form>

                {/* Integrated Subscription selector (Free, $19, $38) */}
                <div className="mt-8 pt-8 border-t border-slate-150 dark:border-slate-850" id="settings-subscription-selector">
                  <div className="mb-4">
                    <h3 className="text-xs font-bold text-slate-850 dark:text-white uppercase tracking-wider">Corporate Billing & Subscription Plans</h3>
                    <p className="text-[10px] text-slate-400 mt-1">Configure your active cloud tier. Switch plans instantly to expand system quota boundaries.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="subscription-plans-grid">
                    {/* Basic Plan */}
                    <button
                      type="button"
                      onClick={() => handleSelectPlan('Basic')}
                      className={`p-4 rounded-2xl border text-left transition-all relative flex flex-col justify-between h-36 cursor-pointer ${
                        subscriptionPlan === 'Basic'
                          ? 'border-emerald-500 bg-emerald-500/[0.03] ring-2 ring-emerald-500/25'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 hover:border-slate-300'
                      }`}
                    >
                      {subscriptionPlan === 'Basic' && (
                        <span className="absolute top-3 right-3 bg-emerald-500 text-white rounded-full p-0.5"><CheckCircle className="w-3.5 h-3.5" /></span>
                      )}
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Starter Tier</span>
                        <h4 className="text-sm font-extrabold text-slate-800 dark:text-white mt-1">Basic Plan</h4>
                        <p className="text-[9px] text-slate-400 mt-1.5 leading-relaxed">Basic CRM records, payroll lists, ledger metrics, and calculators.</p>
                      </div>
                      <span className="text-xs font-extrabold text-emerald-500">$29 <span className="text-[9px] text-slate-400 font-medium">/ month</span></span>
                    </button>

                    {/* Normal Plan */}
                    <button
                      type="button"
                      onClick={() => handleSelectPlan('Normal')}
                      className={`p-4 rounded-2xl border text-left transition-all relative flex flex-col justify-between h-36 cursor-pointer ${
                        subscriptionPlan === 'Normal'
                          ? 'border-emerald-500 bg-emerald-500/[0.03] ring-2 ring-emerald-500/25'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 hover:border-slate-300'
                      }`}
                    >
                      {subscriptionPlan === 'Normal' && (
                        <span className="absolute top-3 right-3 bg-emerald-500 text-white rounded-full p-0.5"><CheckCircle className="w-3.5 h-3.5" /></span>
                      )}
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-blue-500">Accelerate</span>
                        <h4 className="text-sm font-extrabold text-slate-800 dark:text-white mt-1">Normal Suite</h4>
                        <p className="text-[9px] text-slate-400 mt-1.5 leading-relaxed">Includes WhatsApp linkings, invoice generator tools, and proposals creator.</p>
                      </div>
                      <span className="text-xs font-extrabold text-emerald-500">$49 <span className="text-[9px] text-slate-400 font-medium">/ month</span></span>
                    </button>

                    {/* Business Plan */}
                    <button
                      type="button"
                      onClick={() => handleSelectPlan('Business')}
                      className={`p-4 rounded-2xl border text-left transition-all relative flex flex-col justify-between h-36 cursor-pointer ${
                        subscriptionPlan === 'Business'
                          ? 'border-emerald-500 bg-emerald-500/[0.03] ring-2 ring-emerald-500/25'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 hover:border-slate-300'
                      }`}
                    >
                      {subscriptionPlan === 'Business' && (
                        <span className="absolute top-3 right-3 bg-emerald-500 text-white rounded-full p-0.5"><CheckCircle className="w-3.5 h-3.5" /></span>
                      )}
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-500">Enterprise</span>
                        <h4 className="text-sm font-extrabold text-slate-800 dark:text-white mt-1">Business Corporate</h4>
                        <p className="text-[9px] text-slate-400 mt-1.5 leading-relaxed">Unlocks advanced AI strategic reports and comprehensive automated operations.</p>
                      </div>
                      <span className="text-xs font-extrabold text-emerald-500">$69 <span className="text-[9px] text-slate-400 font-medium">/ month</span></span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Security & Destructive Controls */}
              <div className="lg:col-span-4 space-y-6" id="settings-security-sidebar">
                {/* Meta details */}
                <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl p-6" id="meta-details-card">
                  <h3 className="text-xs font-bold text-slate-850 dark:text-white flex items-center gap-1.5 mb-3">
                    <Building2 className="w-4 h-4 text-emerald-500" /> Operational Blueprint
                  </h3>
                  <div className="space-y-3 text-xs text-slate-500 dark:text-slate-400">
                    <p>Category: <strong className="text-slate-700 dark:text-white">{companyData.company.category}</strong></p>
                    <p>Currency: <strong className="text-slate-700 dark:text-white">{companyData.company.currency}</strong></p>
                    <p>Country: <strong className="text-slate-700 dark:text-white">{companyData.company.country}</strong></p>
                  </div>
                </div>

                {/* Destructive Deletion */}
                <div className="bg-red-50/40 dark:bg-red-950/5 border border-red-200 dark:border-red-950 rounded-3xl p-6" id="settings-danger-zone">
                  <h3 className="text-xs font-bold text-red-600 dark:text-red-400 flex items-center gap-1.5 mb-2">
                    <Trash2 className="w-4 h-4" /> Danger Zone
                  </h3>
                  <p className="text-[10px] text-slate-400 leading-relaxed mb-4">
                    Removing this company deletes the entire operations matrix including registered employees, clients, project budgets, and cashflow records.
                  </p>
                  
                  <button
                    onClick={handleDeleteCompany}
                    className="w-full py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-red-500/10 cursor-pointer"
                    id="btn-delete-company-destructive"
                  >
                    Delete Company Account
                  </button>
                </div>
              </div>
            </div>

          </div>
        );
      default:
        return null;
    }
  };

  // Mobile App Layout Renderer
  const renderMobileApp = () => {
    const allowed = companyData ? (CategoryViews[companyData.company.category] || CategoryViews['Custom Business']) : [];
    
    // Determine bottom tabs
    let bottomTabs: { id: SubView | 'More'; label: string; icon: any }[] = [];
    let moreTabs: { id: SubView; title: string; icon: any }[] = [];
    
    // Determine bottom tabs - always append 'More' tab so users can access Pricing, Contact, Privacy, and Terms
    if (allowed.length <= 4) {
      bottomTabs = allowed.map(v => ({ id: v.id, label: v.title.split(' ')[0], icon: v.icon }));
      bottomTabs.push({ id: 'More', label: 'More', icon: Menu });
      moreTabs = [];
    } else {
      bottomTabs = allowed.slice(0, 4).map(v => ({ id: v.id, label: v.title.split(' ')[0], icon: v.icon }));
      bottomTabs.push({ id: 'More', label: 'More', icon: Menu });
      moreTabs = allowed.slice(4);
    }

    return (
      <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 overflow-hidden relative" id="mobile-viewport-container">
        
        {/* Mobile Status Bar (Simulated or Real Native Space) */}
        <div className="h-10 pt-3 px-5 flex justify-between items-center text-[10px] font-semibold text-slate-850 dark:text-slate-100 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-850 shrink-0 z-40">
          <div>{new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false })}</div>
          <div className="flex items-center gap-1.5">
            {/* Cellular Signal Bars */}
            <div className="flex items-end gap-0.5 h-2">
              <span className="w-0.5 h-1.5 bg-current rounded-xs" />
              <span className="w-0.5 h-2 bg-current rounded-xs" />
              <span className="w-0.5 h-2.5 bg-current rounded-xs" />
              <span className="w-0.5 h-3 bg-current rounded-xs" />
            </div>
            <span className="text-[9px] font-extrabold leading-none">5G</span>
            {/* Wifi Icon */}
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071a11.5 11.5 0 0116.14 0M1.06 6.06a19.5 19.5 0 0121.88 0" />
            </svg>
            {/* Battery Icon */}
            <div className="w-4.5 h-2.5 rounded-sm border border-current p-[1px] flex items-center relative">
              <div className="h-full w-3.5 bg-emerald-500 rounded-2xs" />
              <div className="absolute -right-[2.5px] top-[1.5px] w-[1.5px] h-[3px] bg-current rounded-r-xs" />
            </div>
          </div>
        </div>

        {/* Mobile App Header */}
        <header className="px-4 py-2.5 bg-white dark:bg-slate-900 border-b border-slate-150 dark:border-slate-850 flex items-center justify-between shrink-0 z-40" id="mobile-app-header">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Company Logo Switcher */}
            <button
              onClick={() => setIsCompanySelectorOpen(!isCompanySelectorOpen)}
              className="w-8 h-8 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0 cursor-pointer overflow-hidden"
              id="mobile-logo-switcher"
            >
              {companyData?.company.logo ? (
                <img src={companyData.company.logo} alt="logo" className="w-7 h-7 object-contain bg-white p-0.5" />
              ) : (
                <div className="w-full h-full rounded-xl bg-gradient-to-tr from-emerald-500 to-blue-600 flex items-center justify-center font-bold text-xs text-white">
                  {companyData?.company.name.charAt(0)}
                </div>
              )}
            </button>
            
            <div className="min-w-0">
              <h2 className="text-xs font-bold text-slate-900 dark:text-white truncate flex items-center gap-1">
                {companyData?.company.name} <ChevronDown className="w-3 h-3 text-slate-400" />
              </h2>
              <p className="text-[9px] text-emerald-500 font-extrabold uppercase tracking-wider">{companyData?.company.category}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Dark Mode toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              id="mobile-darkmode-switch"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          </div>
        </header>

        {/* Company Selector Dropdown Popover */}
        {isCompanySelectorOpen && (
          <div className="absolute top-[82px] left-4 right-4 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden py-1.5 text-xs animate-fade-in" id="mobile-company-popover">
            <div className="max-h-[200px] overflow-y-auto space-y-1 p-1.5">
              {companies.map((comp) => (
                <button
                  key={comp.id}
                  onClick={() => {
                    setCurrentCompanyId(comp.id);
                    setIsCompanySelectorOpen(false);
                  }}
                  className={`w-full p-2.5 rounded-xl text-left font-bold flex items-center gap-2.5 transition-colors cursor-pointer ${
                    currentCompanyId === comp.id 
                      ? 'bg-emerald-500 text-white' 
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {comp.logo ? (
                    <img src={comp.logo} alt="logo" className="w-5 h-5 object-contain rounded bg-white p-0.5" />
                  ) : (
                    <div className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold border ${
                      currentCompanyId === comp.id ? 'bg-white/20 border-white/30 text-white' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                    }`}>
                      {comp.name.charAt(0)}
                    </div>
                  )}
                  <span className="truncate">{comp.name}</span>
                </button>
              ))}
            </div>
            <div className="border-t border-slate-150 dark:border-slate-800 mt-1.5 p-1.5">
              <button
                onClick={() => {
                  setIsCreatingNewCompany(true);
                  setIsCompanySelectorOpen(false);
                }}
                className="w-full py-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-emerald-500 dark:text-emerald-400 font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer text-[11px]"
              >
                <Plus className="w-3.5 h-3.5" /> Add Company Profile
              </button>
            </div>
          </div>
        )}

        {/* Scrollable View Area */}
        <main className="flex-1 overflow-y-auto p-4 pb-24 scroll-smooth" id="mobile-viewport-main">
          {/* Header Banner Inside screen */}
          <div className="mb-4 flex items-center justify-between" id="mobile-screen-title">
            <div>
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">Operational Module</span>
              <h1 className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5 tracking-tight">{activeView}</h1>
            </div>
          </div>
          
          {renderActiveView()}
        </main>

        {/* Mobile Slide-Up Bottom Drawer Menu (More) */}
        {isMobileMoreOpen && (
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-end animate-fade-in" onClick={() => setIsMobileMoreOpen(false)} id="mobile-drawer-overlay">
            <div 
              className="w-full bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 rounded-t-[32px] p-5 pb-8 space-y-5 animate-slide-up"
              onClick={(e) => e.stopPropagation()}
              id="mobile-drawer-sheet"
            >
              {/* Drag handle decoration */}
              <div className="w-10 h-1 bg-slate-300 dark:bg-slate-755 rounded-full mx-auto" />

              {/* User credentials */}
              <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-950/70 p-3.5 rounded-2xl border border-slate-150 dark:border-slate-850">
                <div className="w-9 h-9 rounded-full bg-slate-800 text-slate-350 font-extrabold text-xs flex items-center justify-center border border-slate-700 shrink-0">
                  {user.email?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="min-w-0">
                  <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">Logged-in Professional</span>
                  <span className="text-xs font-bold text-slate-850 dark:text-white truncate block leading-snug">{user.email}</span>
                </div>
              </div>

              {/* Grid of secondary tools */}
              <div className="grid grid-cols-2 gap-3 text-xs font-bold text-slate-750 dark:text-slate-300 max-h-[40vh] overflow-y-auto p-1">
                {moreTabs.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveView(item.id);
                        setIsMobileMoreOpen(false);
                      }}
                      className={`p-3 rounded-2xl border flex flex-col gap-1.5 text-left transition-all cursor-pointer ${
                        activeView === item.id 
                          ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/10' 
                          : 'bg-white dark:bg-slate-900 border-slate-150 dark:border-slate-800'
                      }`}
                      id={`mobile-more-tab-${item.id}`}
                    >
                      <Icon className="w-4.5 h-4.5 text-emerald-500" />
                      <div>
                        <p className="text-xs font-bold truncate">{item.title}</p>
                        <p className="text-[8.5px] text-slate-400 font-medium mt-0.5">Operational module</p>
                      </div>
                    </button>
                  );
                })}

                {/* Secondary Help & Policies Section */}
                <div className="col-span-2 pt-2.5 pb-0.5 border-t border-slate-100 dark:border-slate-800 mt-2">
                  <span className="text-[9px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">Help, Billing & Corporate Portal</span>
                </div>

                <button
                  onClick={() => {
                    setActiveView('Pricing');
                    setIsMobileMoreOpen(false);
                  }}
                  className={`p-3 rounded-2xl border flex flex-col gap-1.5 text-left transition-all cursor-pointer ${
                    activeView === 'Pricing' 
                      ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/10' 
                      : 'bg-white dark:bg-slate-900 border-slate-150 dark:border-slate-800'
                  }`}
                  id="mobile-more-tab-pricing"
                >
                  <DollarSign className="w-4.5 h-4.5 text-emerald-500" />
                  <div>
                    <p className="text-xs font-bold truncate">Plan & Pricing</p>
                    <p className="text-[8.5px] text-slate-400 font-medium mt-0.5">SaaS constraints</p>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setActiveView('Contact');
                    setIsMobileMoreOpen(false);
                  }}
                  className={`p-3 rounded-2xl border flex flex-col gap-1.5 text-left transition-all cursor-pointer ${
                    activeView === 'Contact' 
                      ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/10' 
                      : 'bg-white dark:bg-slate-900 border-slate-150 dark:border-slate-800'
                  }`}
                  id="mobile-more-tab-contact"
                >
                  <HelpCircle className="w-4.5 h-4.5 text-emerald-500" />
                  <div>
                    <p className="text-xs font-bold truncate">Support & Contact</p>
                    <p className="text-[8.5px] text-slate-400 font-medium mt-0.5">Payment QR & Help</p>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setActiveView('Privacy');
                    setIsMobileMoreOpen(false);
                  }}
                  className={`p-3 rounded-2xl border flex flex-col gap-1.5 text-left transition-all cursor-pointer ${
                    activeView === 'Privacy' 
                      ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/10' 
                      : 'bg-white dark:bg-slate-900 border-slate-150 dark:border-slate-800'
                  }`}
                  id="mobile-more-tab-privacy"
                >
                  <Shield className="w-4.5 h-4.5 text-emerald-500" />
                  <div>
                    <p className="text-xs font-bold truncate">Privacy Policy</p>
                    <p className="text-[8.5px] text-slate-400 font-medium mt-0.5">Security disclosures</p>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setActiveView('Terms');
                    setIsMobileMoreOpen(false);
                  }}
                  className={`p-3 rounded-2xl border flex flex-col gap-1.5 text-left transition-all cursor-pointer ${
                    activeView === 'Terms' 
                      ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/10' 
                      : 'bg-white dark:bg-slate-900 border-slate-150 dark:border-slate-800'
                  }`}
                  id="mobile-more-tab-terms"
                >
                  <FileText className="w-4.5 h-4.5 text-emerald-500" />
                  <div>
                    <p className="text-xs font-bold truncate">Terms of Service</p>
                    <p className="text-[8.5px] text-slate-400 font-medium mt-0.5">Agreement ledger</p>
                  </div>
                </button>

                <button
                  onClick={handleLogout}
                  className="p-3 rounded-2xl border border-red-200 dark:border-red-950/40 bg-red-50/10 dark:bg-red-950/5 flex flex-col gap-1.5 text-left text-red-500 cursor-pointer col-span-2 mt-1"
                  id="mobile-btn-signout"
                >
                  <LogOut className="w-4.5 h-4.5 text-red-500" />
                  <div>
                    <p className="text-xs font-bold text-red-500">Sign Out</p>
                    <p className="text-[8.5px] text-red-400 font-medium mt-0.5">Exit secure workspace</p>
                  </div>
                </button>
              </div>

              {/* Dismiss button */}
              <button
                onClick={() => setIsMobileMoreOpen(false)}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-extrabold rounded-xl text-[11px] uppercase tracking-wider cursor-pointer"
              >
                Close Menu
              </button>
            </div>
          </div>
        )}

        {/* Sticky Mobile Bottom Navigation Tab Bar */}
        <nav className="absolute bottom-0 inset-x-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-150 dark:border-slate-850 h-[64px] flex items-center justify-around px-2 z-45 shrink-0 select-none pb-1.5 shadow-lg" id="mobile-sticky-navbar">
          {bottomTabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = tab.id === 'More' ? isMobileMoreOpen : activeView === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  if (tab.id === 'More') {
                    setIsMobileMoreOpen(true);
                  } else {
                    setActiveView(tab.id as SubView);
                    setIsMobileMoreOpen(false);
                  }
                }}
                className={`flex flex-col items-center justify-center flex-1 h-full py-1 text-[9px] font-extrabold tracking-wide uppercase transition-all cursor-pointer ${
                  isSelected 
                    ? 'text-emerald-500 dark:text-emerald-450' 
                    : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-305'
                }`}
                id={`mobile-tab-${tab.id}`}
              >
                <Icon className={`w-5 h-5 mb-0.5 transition-transform duration-200 ${isSelected ? 'scale-110 text-emerald-500' : ''}`} />
                <span className="truncate max-w-[64px]">{tab.label}</span>
              </button>
            );
          })}
        </nav>

      </div>
    );
  };

  // 1. Mobile Native Layout Return
  if (isMobileLayout && isWindowMobile) {
    return renderMobileApp();
  }

  // 2. Desktop with Simulated Mobile App Mockup Return
  if (isMobileLayout && isSimulatedMobile) {
    return (
      <div className={`min-h-screen font-sans flex flex-col items-center justify-center transition-colors duration-300 p-4 ${darkMode ? 'dark bg-slate-950 text-white' : 'bg-slate-100 text-slate-800'}`} id="simulator-outer-viewport">
        
        {/* Simulator Top Action Toolbar */}
        <div className="w-full max-w-[390px] mb-4 flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold tracking-tight text-slate-500 dark:text-slate-400">ERPOne App Simulator</span>
          </div>
          <button
            onClick={() => setIsSimulatedMobile(false)}
            className="px-3 py-1.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-all cursor-pointer text-emerald-500 hover:text-emerald-600"
          >
            🖥️ Back to Desktop
          </button>
        </div>

        {/* Realistic iPhone Bezel Mockup */}
        <div className="w-[390px] h-[844px] rounded-[55px] border-[12px] border-slate-900 bg-white dark:bg-slate-950 shadow-2xl relative flex flex-col overflow-hidden ring-4 ring-slate-850/30" id="iphone-bezel-frame">
          
          {/* Dynamic Island / Speaker notch */}
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-6.5 bg-slate-900 rounded-full z-50 flex items-center justify-between px-4">
            <div className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-850" />
            <div className="w-1.5 h-1.5 rounded-full bg-blue-900/30" />
          </div>

          {/* Volume Mockups */}
          <div className="absolute left-[-12px] top-32 w-[3px] h-12 bg-slate-800 rounded-r-xs" />
          <div className="absolute left-[-12px] top-48 w-[3px] h-12 bg-slate-800 rounded-r-xs" />
          {/* Power Mockup */}
          <div className="absolute right-[-12px] top-40 w-[3px] h-16 bg-slate-800 rounded-l-xs" />

          {/* Screen Content Wrapper */}
          <div className="flex-1 flex flex-col h-full overflow-hidden select-none relative">
            {renderMobileApp()}
          </div>
          
          {/* Bottom Native Gesture Bar Indicator */}
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-900 dark:bg-white/80 rounded-full z-50 pointer-events-none" />
        </div>

        {/* Micro Info Tooltip */}
        <p className="text-[10px] text-slate-400 mt-4 text-center max-w-xs">
          Fully live & synchronized. Drag the viewport or tap tabs inside the simulated mobile screen!
        </p>
      </div>
    );
  }

  // 3. Default Desktop View Layout Return
  return (
    <div className={`min-h-screen font-sans flex text-slate-800 dark:text-slate-200 ${darkMode ? 'dark bg-slate-950' : 'bg-slate-50/60'}`} id="app-viewport">
      
      {/* Sidebar Navigation - Left Panel */}
      <div
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-950 text-slate-400 border-r border-slate-900 flex flex-col justify-between transition-transform duration-300 md:translate-x-0 md:static ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        id="app-sidebar"
      >
        <div className="flex flex-col h-full" id="sidebar-container">
          
          {/* Sidebar Brand Header */}
          <div className="p-6 border-b border-slate-900 flex items-center justify-between" id="sidebar-header">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-blue-600 flex items-center justify-center shadow-md">
                <Building2 className="w-4.5 h-4.5 text-white" />
              </div>
              <span className="font-sans text-base font-bold text-white tracking-tight">ERP<span className="text-emerald-400">One</span> <span className="text-[10px] text-slate-500 font-normal">by bytarix</span></span>
            </div>

            <button
              onClick={() => setIsSidebarOpen(false)}
              className="md:hidden p-1.5 hover:bg-slate-900 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              id="btn-close-sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Company Quick-Switcher dropdown */}
          <div className="p-4 border-b border-slate-900 relative" id="quick-switcher-container">
            <button
              onClick={() => setIsCompanySelectorOpen(!isCompanySelectorOpen)}
              className="w-full p-2.5 bg-slate-900/60 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 rounded-xl flex items-center justify-between transition-all cursor-pointer text-left"
              id="btn-company-switcher"
            >
              <div className="flex items-center gap-2 min-w-0">
                {companyData?.company.logo ? (
                  <img src={companyData.company.logo} alt="logo" className="w-6 h-6 object-contain rounded-md bg-white p-0.5" />
                ) : (
                  <div className="w-6 h-6 rounded-md bg-emerald-500/10 text-emerald-400 font-bold text-xs flex items-center justify-center border border-emerald-500/20 shrink-0">
                    {companyData?.company.name.charAt(0) || 'C'}
                  </div>
                )}
                <span className="text-xs font-bold text-white truncate pr-1">{companyData?.company.name || 'Select Company'}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {/* Switcher Dropdown popover */}
            {isCompanySelectorOpen && (
              <div className="absolute left-4 right-4 mt-2 bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden z-50 text-xs py-2" id="switcher-dropdown">
                <div className="max-h-[160px] overflow-y-auto space-y-1 px-1">
                  {companies.map((comp) => (
                    <button
                      key={comp.id}
                      onClick={() => {
                        setCurrentCompanyId(comp.id);
                        setIsCompanySelectorOpen(false);
                      }}
                      className={`w-full p-2 rounded-xl text-left font-bold flex items-center gap-2 transition-colors cursor-pointer ${
                        currentCompanyId === comp.id 
                          ? 'bg-emerald-500 text-white' 
                          : 'text-slate-350 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      {comp.logo ? (
                        <img src={comp.logo} alt="logo" className="w-5 h-5 object-contain rounded bg-white p-0.5" />
                      ) : (
                        <div className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold border ${
                          currentCompanyId === comp.id ? 'bg-white/20 border-white/30 text-white' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                        }`}>
                          {comp.name.charAt(0)}
                        </div>
                      )}
                      <span className="truncate">{comp.name}</span>
                    </button>
                  ))}
                </div>

                <div className="border-t border-slate-800/80 mt-2 pt-2 px-2">
                  <button
                    onClick={() => {
                      setIsCreatingNewCompany(true);
                      setIsCompanySelectorOpen(false);
                    }}
                    className="w-full py-2 bg-slate-850 hover:bg-slate-800 text-emerald-400 font-bold rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    id="btn-add-company-switcher"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Company
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Links list */}
          <div className="flex-1 py-4 px-3 overflow-y-auto space-y-1.5 animate-fade-in" id="sidebar-nav-links">
            {(companyData ? (CategoryViews[companyData.company.category] || CategoryViews['Custom Business']) : []).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveView(item.id as SubView);
                    setIsSidebarOpen(false);
                  }}
                  className={`w-full px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                    activeView === item.id
                      ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/10'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                  }`}
                  id={`nav-link-${item.id}`}
                >
                  <Icon className="w-4 h-4" /> {item.title}
                </button>
              );
            })}

            {/* Extra Policy/Pricing navigational section */}
            <div className="pt-4 mt-4 border-t border-slate-900/60 space-y-1.5" id="nav-section-policies">
              <span className="text-[9px] font-extrabold text-slate-500 uppercase px-4 tracking-wider">Policies & Help</span>
              
              <button
                onClick={() => { setActiveView('Pricing'); setIsSidebarOpen(false); }}
                className={`w-full px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                  activeView === 'Pricing' ? 'bg-emerald-500 text-white' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                }`}
                id="extra-nav-pricing"
              >
                <DollarSign className="w-4 h-4" /> Plan & Pricing
              </button>

              <button
                onClick={() => { setActiveView('Contact'); setIsSidebarOpen(false); }}
                className={`w-full px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                  activeView === 'Contact' ? 'bg-emerald-500 text-white' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                }`}
                id="extra-nav-contact"
              >
                <HelpCircle className="w-4 h-4" /> Support & Contact
              </button>

              <button
                onClick={() => { setActiveView('Privacy'); setIsSidebarOpen(false); }}
                className={`w-full px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                  activeView === 'Privacy' ? 'bg-emerald-500 text-white' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                }`}
                id="extra-nav-privacy"
              >
                <Shield className="w-4 h-4" /> Privacy Policy
              </button>

              <button
                onClick={() => { setActiveView('Terms'); setIsSidebarOpen(false); }}
                className={`w-full px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                  activeView === 'Terms' ? 'bg-emerald-500 text-white' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                }`}
                id="extra-nav-terms"
              >
                <FileText className="w-4 h-4" /> Terms of Service
              </button>

              <button
                onClick={() => { setIsTourOpen(true); setTourStep(0); }}
                className="w-full px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-3 transition-all cursor-pointer text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/15"
                id="extra-nav-tour"
              >
                <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" /> Interactive Tour
              </button>
            </div>
          </div>

          {/* Sidebar bottom Profile Card */}
          <div className="p-4 border-t border-slate-900 bg-slate-950/50 space-y-3" id="sidebar-footer">
            <div className="flex items-center gap-2.5" id="sidebar-user-info">
              <div className="w-8 h-8 rounded-full bg-slate-800 text-slate-350 font-bold text-xs flex items-center justify-center border border-slate-700 shrink-0">
                {user.email?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="min-w-0" id="sidebar-user-meta">
                <span className="text-[10px] font-semibold text-slate-500 block">Logged In User</span>
                <span className="text-xs font-bold text-white truncate block leading-snug">{user.email}</span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full py-2 bg-slate-900 hover:bg-slate-850 text-red-400 hover:text-red-300 font-bold rounded-xl text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors border border-slate-850"
              id="btn-sidebar-logout"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>

        </div>
      </div>

      {/* Main Content Area - Right Panel Wrapper */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto" id="app-content-wrapper">
        
        {/* Top bar header */}
        <header className="sticky top-0 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border-b border-slate-250/50 dark:border-slate-800 z-30 px-6 py-4 flex items-center justify-between" id="app-topbar">
          <div className="flex items-center gap-3" id="topbar-left">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              id="btn-open-sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" /> {companyData?.company.category} Workspace
              </span>
              <h1 className="text-base font-bold text-slate-900 dark:text-white mt-0.5 leading-tight">{companyData?.company.name}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3" id="topbar-right">
            {/* Mobile Simulator Toggle */}
            <button
              onClick={() => setIsSimulatedMobile(true)}
              className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/15 cursor-pointer mr-1 animate-pulse"
              id="btn-mobile-sim-toggle"
            >
              📱 Mobile App View
            </button>

            {/* Dark mode switch */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer transition-all"
              id="btn-theme-switch"
            >
              {darkMode ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5 text-slate-600" />}
            </button>

            <span className="text-[10px] font-extrabold text-slate-400 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 rounded-full uppercase tracking-wider block">
              {companyData?.company.country}
            </span>
          </div>
        </header>

        {/* Dynamic active view viewport */}
        <main className="p-6 max-w-7xl w-full mx-auto flex-1 pb-16" id="app-main-viewport">
          {renderActiveView()}
        </main>

      </div>

      {/* Onboarding guided tour modal overlay */}
      {isTourOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in" id="tour-modal-overlay">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[32px] max-w-lg w-full overflow-hidden shadow-2xl relative p-6 space-y-6" id="tour-card">
            
            {/* Tour Header Banner */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center border border-emerald-500/20">
                  <Sparkles className="w-4 h-4 text-emerald-500" />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest text-emerald-500">ERPOne Interactive Guide</h3>
                  <p className="text-[10px] text-slate-400">Step {tourStep + 1} of 4</p>
                </div>
              </div>
              <button
                onClick={() => setIsTourOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Progress Indicator Dots */}
            <div className="flex gap-1.5 justify-center">
              {[0, 1, 2, 3].map((step) => (
                <div
                  key={step}
                  className={`h-1.5 rounded-full transition-all duration-300 ${tourStep === step ? 'w-8 bg-emerald-500' : 'w-2 bg-slate-200 dark:bg-slate-800'}`}
                />
              ))}
            </div>

            {/* Step Content Area */}
            <div className="space-y-4 min-h-[160px] flex flex-col justify-between" id="tour-step-content">
              {tourStep === 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-base">👋</span>
                    <h4 className="text-sm font-bold text-slate-850 dark:text-white">Welcome from Founder Mohid Malik!</h4>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    "I designed <strong>ERPOne</strong> to assist clinics, agencies, and retail hubs with instant operations ledger tracking and CRM syncs. Let's seed complete premium dummy records to help you visualize active boards immediately!"
                  </p>
                  
                  <div className="pt-2">
                    {isInjectingData ? (
                      <div className="flex items-center justify-center gap-2 py-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-500 font-bold">
                        <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                        <span>Generating operational invoices, projects, and rosters...</span>
                      </div>
                    ) : (
                      <button
                        onClick={injectDemoData}
                        className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-emerald-500/15"
                      >
                        🚀 Seed Complete Premium Demo Data
                      </button>
                    )}
                  </div>
                </div>
              )}

              {tourStep === 1 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-base">💰</span>
                    <h4 className="text-sm font-bold text-slate-850 dark:text-white font-sans">Three Gated Pricing Tiers</h4>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    The platform supports real-time SaaS gating. Our standard tiers are:
                    <br /><strong className="text-emerald-400">Basic ($29)</strong>: Core features only.
                    <br /><strong className="text-emerald-400">Normal ($49)</strong>: Medium limits with WhatsApp.
                    <br /><strong className="text-emerald-400">Business ($69)</strong>: Full access with advanced AI.
                    <br />Try selecting different billing plans to restrict/unlock modules instantly.
                  </p>
                </div>
              )}

              {tourStep === 2 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-base">✏️</span>
                    <h4 className="text-sm font-bold text-slate-850 dark:text-white font-sans">Live Operations CRUD</h4>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    Every employees database roster, invoice item, and client is fully editable! You can click "Edit" on items to update parameters immediately, or use the "Delete" action to erase records securely from the PostgreSQL database or localStorage.
                  </p>
                </div>
              )}

              {tourStep === 3 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🌍</span>
                    <h4 className="text-sm font-bold text-slate-850 dark:text-white font-sans">Global Currency Customization</h4>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    Need custom currencies for invoices? Simply visit the Settings panel! You can edit and save your preferred prefix symbol—such as <strong>USD ($), EUR (€), PKR (Rs), INR (₹), or AED (DH)</strong>—to immediately re-render your cashflow tables and invoice PDFs.
                  </p>
                </div>
              )}

              {/* Navigation Buttons for tour */}
              <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4 mt-2">
                <button
                  type="button"
                  onClick={() => setTourStep(prev => Math.max(0, prev - 1))}
                  disabled={tourStep === 0}
                  className="px-3.5 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 disabled:opacity-40 text-slate-500 dark:text-slate-400 rounded-lg text-xs font-bold transition-all cursor-pointer"
                >
                  Previous
                </button>

                <div className="flex items-center gap-2">
                  {tourStep === 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView('Pricing');
                        setIsTourOpen(false);
                      }}
                      className="px-3.5 py-1.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500/15 rounded-lg text-xs font-bold transition-all cursor-pointer animate-pulse"
                    >
                      Explore Pricing
                    </button>
                  )}
                  {tourStep === 3 && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView('Settings');
                        setIsTourOpen(false);
                      }}
                      className="px-3.5 py-1.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 hover:bg-emerald-500/15 rounded-lg text-xs font-bold transition-all cursor-pointer"
                    >
                      Explore Settings
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (tourStep === 3) {
                        setIsTourOpen(false);
                        localStorage.setItem(`completed_tour_${currentCompanyId}`, 'true');
                      } else {
                        setTourStep(prev => prev + 1);
                      }
                    }}
                    className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-extrabold tracking-wide uppercase transition-all cursor-pointer"
                  >
                    {tourStep === 3 ? 'Get Started' : 'Next'}
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
