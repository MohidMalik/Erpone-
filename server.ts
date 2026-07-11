// server.ts
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import * as dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

// Load environment variables
dotenv.config();

// Imports with explicit .ts extensions for ESM resolution compliance
import { requireAuth, AuthRequest } from './src/middleware/auth.ts';
import {
  getOrCreateUser,
  getCompanies,
  createCompany,
  updateCompany,
  deleteCompany,
  getCompanyData,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  createClient,
  updateClient,
  deleteClient,
  createProject,
  updateProject,
  deleteProject,
  createExpense,
  updateExpense,
  deleteExpense,
  createIncome,
  updateIncome,
  deleteIncome,
  createTask,
  updateTask,
  deleteTask,
  markNotificationsRead
} from './src/db/queries.ts';

const app = express();
const PORT = 3000;

// Middleware for parsing JSON with generous limits (for logos, attachments)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// === API ROUTES ===

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Authenticated User Registration
app.post('/api/auth/register', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email || '';
    const user = await getOrCreateUser(uid, email);
    res.json({ success: true, user });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- COMPANIES CRUDS ---

// Get all companies for current user
app.get('/api/companies', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email || '';
    // Auto-register user in DB if they bypass the login registration endpoint (e.g. on reload)
    await getOrCreateUser(uid, email);
    
    const comps = await getCompanies(uid);
    res.json(comps);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create a new company
app.post('/api/companies', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email || '';
    // Auto-register user in DB if they bypass the login registration endpoint (e.g. on reload)
    await getOrCreateUser(uid, email);

    const company = await createCompany(uid, req.body);
    res.json(company);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update company info
app.put('/api/companies/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const company = await updateCompany(companyId, uid, req.body);
    res.json(company);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete company and all its data
app.delete('/api/companies/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    await deleteCompany(companyId, uid);
    res.json({ success: true, message: 'Company and all associated data deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET COMPREHENSIVE VIEW DATA FOR A SELECTED COMPANY
app.get('/api/companies/:id/data', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const data = await getCompanyData(companyId, uid);
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- EMPLOYEES CRUD ---
app.post('/api/companies/:id/employees', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const employee = await createEmployee(uid, companyId, req.body);
    res.json(employee);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/companies/:id/employees/:empId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const empId = parseInt(req.params.empId);
    const employee = await updateEmployee(uid, companyId, empId, req.body);
    res.json(employee);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/companies/:id/employees/:empId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const empId = parseInt(req.params.empId);
    await deleteEmployee(uid, companyId, empId);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- CLIENTS CRUD ---
app.post('/api/companies/:id/clients', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const client = await createClient(uid, companyId, req.body);
    res.json(client);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/companies/:id/clients/:clientId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const clientId = parseInt(req.params.clientId);
    const client = await updateClient(uid, companyId, clientId, req.body);
    res.json(client);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/companies/:id/clients/:clientId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const clientId = parseInt(req.params.clientId);
    await deleteClient(uid, companyId, clientId);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- PROJECTS CRUD ---
app.post('/api/companies/:id/projects', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const project = await createProject(uid, companyId, req.body);
    res.json(project);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/companies/:id/projects/:projId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const projId = parseInt(req.params.projId);
    const project = await updateProject(uid, companyId, projId, req.body);
    res.json(project);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/companies/:id/projects/:projId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const projId = parseInt(req.params.projId);
    await deleteProject(uid, companyId, projId);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- EXPENSES CRUD ---
app.post('/api/companies/:id/expenses', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const expense = await createExpense(uid, companyId, req.body);
    res.json(expense);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/companies/:id/expenses/:expId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const expId = parseInt(req.params.expId);
    const expense = await updateExpense(uid, companyId, expId, req.body);
    res.json(expense);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/companies/:id/expenses/:expId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const expId = parseInt(req.params.expId);
    await deleteExpense(uid, companyId, expId);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- INCOME CRUD ---
app.post('/api/companies/:id/income', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const inc = await createIncome(uid, companyId, req.body);
    res.json(inc);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/companies/:id/income/:incId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const incId = parseInt(req.params.incId);
    const inc = await updateIncome(uid, companyId, incId, req.body);
    res.json(inc);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/companies/:id/income/:incId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const incId = parseInt(req.params.incId);
    await deleteIncome(uid, companyId, incId);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- TASKS CRUD ---
app.post('/api/companies/:id/tasks', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const task = await createTask(uid, companyId, req.body);
    res.json(task);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/companies/:id/tasks/:taskId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const taskId = parseInt(req.params.taskId);
    const task = await updateTask(uid, companyId, taskId, req.body);
    res.json(task);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/companies/:id/tasks/:taskId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const taskId = parseInt(req.params.taskId);
    await deleteTask(uid, companyId, taskId);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- AI REPORTS GENERATOR ---
app.post('/api/companies/:id/ai-report', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const companyId = parseInt(req.params.id);
    const { reportType } = req.body; // 'financial' | 'performance' | 'general'

    if (!process.env.GEMINI_API_KEY) {
      return res.status(400).json({ 
        error: "GEMINI_API_KEY is not set. Please add your Gemini API Key in AI Studio under Settings > Secrets to unlock AI features." 
      });
    }

    // Lazy load GoogleGenAI client
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    // 1. Fetch comprehensive company details
    const data = await getCompanyData(companyId, uid);
    if (!data) {
      return res.status(404).json({ error: "Company data not found or unauthorized access." });
    }

    const { company, employees, clients, projects, expenses, income, tasks } = data;

    // 2. Synthesize contextual metrics
    const totalIncome = income.reduce((acc, curr) => acc + Number(curr.amount), 0);
    const totalExpense = expenses.reduce((acc, curr) => acc + Number(curr.amount), 0);
    const cashflowBalance = totalIncome - totalExpense;

    // 3. Design beautiful prompt for audit
    const statsSummary = `
      Company Name: ${company.name}
      Sector/Category: ${company.category}
      Country: ${company.country}
      Currency: ${company.currency}
      Staff Count: ${employees.length}
      Clients Count: ${clients.length}
      Active Projects Count: ${projects.length}
      Operational Tasks Count: ${tasks.length}
      Financial Ledger Summary:
        - Total Income: ${company.currency} ${totalIncome.toLocaleString()}
        - Total Expenses: ${company.currency} ${totalExpense.toLocaleString()}
        - Net Balance (Cashflow): ${company.currency} ${cashflowBalance.toLocaleString()}
    `;

    const recentData = `
      Recent Financial Ledger Transactions (Income & Expenses):
      ${[
        ...income.map(i => `[Income] ${i.date}: ${i.source} - ${company.currency} ${Number(i.amount).toLocaleString()} (${i.description || 'N/A'})`),
        ...expenses.map(e => `[Expense] ${e.date}: ${e.category} - ${company.currency} ${Number(e.amount).toLocaleString()} (${e.description || 'N/A'})`)
      ].slice(0, 15).join('\n')}

      Recent Projects:
      ${projects.slice(0, 8).map(p => `- ${p.name}: Status: ${p.status}, Budget: ${company.currency} ${Number(p.budget || 0).toLocaleString()}`).join('\n')}

      Recent Operational Tasks:
      ${tasks.slice(0, 8).map(t => `- ${t.name}: Priority: ${t.priority}, Status: ${t.status}`).join('\n')}
    `;

    const instructions = `
      You are a professional CFO, senior tax auditor, and enterprise strategist.
      Analyze the provided business ecosystem metrics and compile a highly professional corporate performance report.
      The report should be of type: "${reportType || 'general'}" analysis.
      
      Structure the output beautifully using Markdown:
      1. **Executive Header**: Professional title and date indicator.
      2. **Key Financial Performance Indicators**: Compare income and expense structures, point out budget trends, cashflow issues, or strengths.
      3. **Operational & Human Capital Audit**: Evaluate the staff allocation (${employees.length} employees) relative to active projects (${projects.length} projects). Identify potential operational bottlenecks or over-allocations.
      4. **Risk Management & Tax Assessments**: Formulate specific risk scores or alerts based on net cashflow and country of origin (${company.country}).
      5. **B2B Strategy Roadmap (Actionable Steps)**: Provide 3-4 specific, customized, and highly realistic strategy bullets that the business owner can implement tomorrow to improve profit margins, streamline task deadlines, or increase retention.
      
      Maintain a tone that is highly analytical, serious, corporate, encouraging, and authoritative. Use markdown tables, bold highlights, or quotes to organize the content. Do not output conversational preamble or greeting lines. Start directly with the report markdown header.
    `;

    const contents = `${instructions}\n\n=== BUSINESS CONTEXT STATISTICS ===\n${statsSummary}\n\n=== DETAILED TRANSACTION DATA ===\n${recentData}`;

    // 4. Generate report content from gemini-3.5-flash
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
    });

    const reportMarkdown = response.text || "Failed to generate report content.";

    res.json({ success: true, report: reportMarkdown });
  } catch (error: any) {
    console.error("AI Report generation failed:", error);
    res.status(500).json({ error: error.message || "An error occurred during AI report generation." });
  }
});

// --- NOTIFICATIONS MARK READ ---
app.post('/api/companies/:id/notifications/read', requireAuth, async (req: AuthRequest, res) => {
  try {
    const companyId = parseInt(req.params.id);
    const notifId = req.body.notificationId ? parseInt(req.body.notificationId) : undefined;
    await markNotificationsRead(companyId, notifId);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// === VITE OR STATIC CONTENT SERVING ===
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
