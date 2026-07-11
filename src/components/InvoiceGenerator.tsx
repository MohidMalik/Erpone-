// src/components/InvoiceGenerator.tsx
import React, { useState } from 'react';
import { CompanyData, Client } from '../types.ts';
import { auth } from '../lib/firebase.ts';
import QRScannerModal from './QRScannerModal.tsx';
import { FileText, Plus, Trash2, Send, Download, Printer, CheckCircle, Sparkles, QrCode } from 'lucide-react';

// Advanced helper to parse invoice scanning layouts (JSON or custom row descriptors)
const parseInvoiceQR = (text: string) => {
  let parsed = {
    selectedClientId: '',
    invoiceNumber: '',
    issueDate: '',
    dueDate: '',
    taxRate: 5,
    discountAmount: 0,
    items: [] as { description: string; quantity: number; price: number }[]
  };

  text = text.trim();

  // 1. Try JSON parsing
  try {
    const data = JSON.parse(text);
    if (data && typeof data === 'object') {
      if (data.invoiceNumber || data.invoiceRef || data.ref) {
        parsed.invoiceNumber = String(data.invoiceNumber || data.invoiceRef || data.ref || '');
      }
      if (data.issueDate || data.date) {
        parsed.issueDate = String(data.issueDate || data.date || '');
      }
      if (data.dueDate) {
        parsed.dueDate = String(data.dueDate || '');
      }
      if (data.taxRate !== undefined) {
        parsed.taxRate = Number(data.taxRate);
      }
      if (data.discountAmount !== undefined || data.discount !== undefined) {
        parsed.discountAmount = Number(data.discountAmount || data.discount || 0);
      }
      
      // Match client by name or ID
      if (data.clientName || data.client || data.clientId) {
        (parsed as any).clientHint = String(data.clientName || data.client || data.clientId || '');
      }

      if (Array.isArray(data.items)) {
        parsed.items = data.items.map((it: any) => ({
          description: String(it.description || it.name || 'Services rendered'),
          quantity: Number(it.quantity || it.qty || 1),
          price: Number(it.price || it.rate || it.amount || 0)
        }));
      } else if (data.description || data.amount) {
        parsed.items = [{
          description: String(data.description || 'SaaS Services'),
          quantity: Number(data.quantity || 1),
          price: Number(data.price || data.amount || 0)
        }];
      }

      return parsed;
    }
  } catch (e) {
    // Not JSON
  }

  // 2. Line-by-line parsing fallback
  const lines = text.split(/\r?\n/);
  let currentItem: any = null;
  
  lines.forEach(line => {
    const idx = line.indexOf(':');
    if (idx !== -1) {
      const key = line.substring(0, idx).trim().toLowerCase();
      const val = line.substring(idx + 1).trim();
      if (val) {
        if (key === 'invoice' || key === 'reference' || key === 'inv' || key === 'ref') {
          parsed.invoiceNumber = val;
        } else if (key === 'client' || key === 'client name' || key === 'customer' || key === 'billed to') {
          (parsed as any).clientHint = val;
        } else if (key === 'issue date' || key === 'date') {
          parsed.issueDate = val;
        } else if (key === 'due date') {
          parsed.dueDate = val;
        } else if (key === 'tax' || key === 'tax rate') {
          parsed.taxRate = parseFloat(val) || 5;
        } else if (key === 'discount') {
          parsed.discountAmount = parseFloat(val) || 0;
        } else if (key === 'item' || key === 'desc' || key === 'description') {
          if (currentItem) {
            parsed.items.push(currentItem);
          }
          currentItem = { description: val, quantity: 1, price: 0 };
        } else if (key === 'qty' || key === 'quantity') {
          if (currentItem) {
            currentItem.quantity = parseInt(val) || 1;
          }
        } else if (key === 'price' || key === 'rate' || key === 'amount') {
          if (currentItem) {
            currentItem.price = parseFloat(val) || 0;
          }
        }
      }
    }
  });

  if (currentItem) {
    parsed.items.push(currentItem);
  }

  // Fallback single line item if no items found but has price/text
  if (parsed.items.length === 0) {
    let totalVal = 0;
    let descVal = '';
    lines.forEach(line => {
      const idx = line.indexOf(':');
      if (idx !== -1) {
        const key = line.substring(0, idx).trim().toLowerCase();
        const val = line.substring(idx + 1).trim();
        if (key === 'total' || key === 'amount' || key === 'price' || key === 'grand total') {
          totalVal = parseFloat(val.replace(/[^0-9.]/g, '')) || 0;
        } else if (key === 'subject' || key === 'memo' || key === 'notes' || key === 'for') {
          descVal = val;
        }
      }
    });

    if (totalVal > 0) {
      parsed.items = [{
        description: descVal || 'Scanned Invoice Services',
        quantity: 1,
        price: totalVal
      }];
    }
  }

  return parsed;
};

interface InvoiceGeneratorProps {
  data: CompanyData;
  currencySymbol: string;
  onRefresh: () => void;
}

interface InvoiceItem {
  description: string;
  quantity: number;
  price: number;
}

export default function InvoiceGenerator({ data, currencySymbol, onRefresh }: InvoiceGeneratorProps) {
  const { company, clients } = data;
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-${Date.now().toString().slice(-6)}`);
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [taxRate, setTaxRate] = useState<number>(5); // 5%
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [items, setItems] = useState<InvoiceItem[]>([
    { description: 'Development Services', quantity: 1, price: 1500 }
  ]);
  const [status, setStatus] = useState<'Draft' | 'Sent' | 'Paid'>('Draft');
  const [isSaving, setIsSaving] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const handleQRScan = (scannedText: string) => {
    const parsed = parseInvoiceQR(scannedText);
    
    if (parsed.invoiceNumber) {
      setInvoiceNumber(parsed.invoiceNumber);
    }
    if (parsed.issueDate) {
      setIssueDate(parsed.issueDate);
    }
    if (parsed.dueDate) {
      setDueDate(parsed.dueDate);
    }
    if (parsed.taxRate !== undefined) {
      setTaxRate(parsed.taxRate);
    }
    if (parsed.discountAmount !== undefined) {
      setDiscountAmount(parsed.discountAmount);
    }
    if (parsed.items.length > 0) {
      setItems(parsed.items);
    }

    // Try finding matching client from hint
    const hint = (parsed as any).clientHint;
    if (hint) {
      const match = clients.find(c => 
        c.id.toString() === hint || 
        c.name.toLowerCase().includes(hint.toLowerCase()) || 
        (c.companyName && c.companyName.toLowerCase().includes(hint.toLowerCase()))
      );
      if (match) {
        setSelectedClientId(match.id.toString());
      } else {
        alert(`Successfully imported invoice structure, but could not auto-resolve client match for: "${hint}". Please select the client manually.`);
      }
    }
  };

  // Computed Values
  const subtotal = items.reduce((acc, curr) => acc + curr.quantity * curr.price, 0);
  const taxAmount = subtotal * (taxRate / 100);
  const total = subtotal + taxAmount - discountAmount;

  const handleAddItem = () => {
    setItems([...items, { description: '', quantity: 1, price: 0 }]);
  };

  const handleRemoveItem = (idx: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== idx));
    }
  };

  const handleItemChange = (idx: number, field: keyof InvoiceItem, val: string | number) => {
    const updated = [...items];
    if (field === 'description') {
      updated[idx].description = val as string;
    } else {
      updated[idx][field] = Number(val);
    }
    setItems(updated);
  };

  const selectedClient = clients.find(c => c.id === parseInt(selectedClientId));

  const handleRecordPayment = async () => {
    if (!selectedClientId) {
      alert('Please select a client before recording this invoice as paid.');
      return;
    }
    setIsSaving(true);
    const token = await auth.currentUser?.getIdToken();

    try {
      // 1. Post directly to company's income database table
      const res = await fetch(`/api/companies/${company.id}/income`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: total,
          source: 'Client Payments',
          description: `Invoice ${invoiceNumber} Payment - Client: ${selectedClient?.name || 'Unknown'}`,
          date: issueDate
        })
      });

      if (!res.ok) throw new Error('Failed to record income payment in ledger');

      setStatus('Paid');
      alert(`Invoice ${invoiceNumber} has been successfully paid! Added ${currencySymbol}${total.toFixed(2)} to company income ledger.`);
      onRefresh();
    } catch (err: any) {
      console.error(err);
      alert('Error recording income transaction: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6" id="invoice-generator-view">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm flex items-center justify-between" id="invoice-header">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-500" /> Invoice Creation Center
          </h2>
          <p className="text-xs text-slate-400 mt-1">Design, audit, and finalize invoices. Paid invoices automatically record into the financial income ledger.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="invoice-layout-grid">
        {/* Editor column */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-5 shadow-sm" id="invoice-editor">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Invoice Configuration</h3>
            <button
              type="button"
              onClick={() => setIsScannerOpen(true)}
              className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-all border border-slate-200 dark:border-slate-800 cursor-pointer shadow-xs"
              id="btn-scan-invoice-qr"
              title="Scan external invoice data"
            >
              <QrCode className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
              <span>Scan Invoice QR</span>
            </button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Target Client *</label>
              <select
                required
                value={selectedClientId}
                onChange={(e) => setSelectedClientId(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500"
              >
                <option value="">-- Select Client --</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.name} {c.companyName ? `(${c.companyName})` : ''}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Invoice Reference ID</label>
              <input
                type="text"
                required
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Issue Date</label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
              />
            </div>
          </div>

          {/* Line items list */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Line Items</span>
              <button
                onClick={handleAddItem}
                className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-emerald-500 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Plus className="w-3 h-3" /> Add Item
              </button>
            </div>

            <div className="space-y-2 text-xs max-h-[220px] overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <input
                    type="text"
                    required
                    placeholder="Description..."
                    value={item.description}
                    onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                    className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
                  />
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="Qty"
                    value={item.quantity || ''}
                    onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                    className="w-16 px-2 py-2 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-center"
                  />
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="Price"
                    value={item.price || ''}
                    onChange={(e) => handleItemChange(idx, 'price', e.target.value)}
                    className="w-20 px-2 py-2 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-right font-mono"
                  />
                  <button
                    onClick={() => handleRemoveItem(idx)}
                    disabled={items.length === 1}
                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-all disabled:opacity-30 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Adjustments row */}
          <div className="grid grid-cols-2 gap-4 text-xs pt-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Tax rate (%)</label>
              <input
                type="number"
                value={taxRate}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Discount amount ({currencySymbol})</label>
              <input
                type="number"
                value={discountAmount}
                onChange={(e) => setDiscountAmount(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Preview and actions column */}
        <div className="lg:col-span-6 space-y-6" id="invoice-preview-panel">
          {/* Invoice Document preview */}
          <div className="bg-white text-slate-900 border border-slate-200 rounded-3xl p-8 shadow-md font-sans" id="invoice-document-card">
            {/* Header banner */}
            <div className="flex justify-between items-start border-b border-slate-100 pb-5">
              <div>
                <h4 className="text-sm font-extrabold uppercase tracking-widest text-emerald-600">{company.name}</h4>
                <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                  {company.address || 'Address not listed'}<br />
                  {company.phone && `Tel: ${company.phone}`}
                </p>
              </div>
              <div className="text-right">
                <span className="text-xl font-extrabold tracking-tight text-slate-800 uppercase block">INVOICE</span>
                <span className="text-xs font-bold font-mono text-slate-400 block mt-1">{invoiceNumber}</span>
              </div>
            </div>

            {/* Invoice meta split */}
            <div className="grid grid-cols-2 gap-4 py-5 text-xs">
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">BILLED TO:</span>
                {selectedClient ? (
                  <div>
                    <h5 className="font-extrabold text-slate-800">{selectedClient.name}</h5>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      {selectedClient.companyName && <strong>{selectedClient.companyName}</strong>}<br />
                      {selectedClient.address || 'No registered address'}
                    </p>
                  </div>
                ) : (
                  <span className="text-[10px] text-red-500 italic">No Client Selected</span>
                )}
              </div>
              <div className="text-right">
                <div className="space-y-1 leading-normal">
                  <p className="text-[10px]"><span className="text-slate-400">Issue Date:</span> <strong className="text-slate-700">{issueDate}</strong></p>
                  <p className="text-[10px]"><span className="text-slate-400">Due Date:</span> <strong className="text-slate-700">{dueDate}</strong></p>
                  <p className="text-[10px]">
                    <span className="text-slate-400">Status:</span>{' '}
                    <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider inline-block ${
                      status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {status}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Items table */}
            <table className="w-full text-xs text-left border-collapse my-4">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] text-slate-400 uppercase">
                  <th className="py-2">Description</th>
                  <th className="py-2 text-center w-12">Qty</th>
                  <th className="py-2 text-right w-20">Rate</th>
                  <th className="py-2 text-right w-24">Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr key={idx} className="border-b border-slate-50 text-slate-700">
                    <td className="py-2.5 font-medium">{item.description || 'Custom consultation item'}</td>
                    <td className="py-2.5 text-center">{item.quantity || 1}</td>
                    <td className="py-2.5 text-right font-mono">{currencySymbol}{(item.price || 0).toLocaleString()}</td>
                    <td className="py-2.5 text-right font-mono font-bold text-slate-800">{currencySymbol}{((item.quantity || 1) * (item.price || 0)).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Calculations layout */}
            <div className="flex justify-end pt-2 text-xs leading-normal">
              <div className="w-56 space-y-2 border-t border-slate-100 pt-3">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal:</span>
                  <span className="font-mono">{currencySymbol}{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Tax ({taxRate}%):</span>
                  <span className="font-mono">{currencySymbol}{taxAmount.toLocaleString()}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount:</span>
                    <span className="font-mono">-{currencySymbol}{discountAmount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-extrabold text-slate-800 border-t border-slate-100 pt-2">
                  <span>Grand Total:</span>
                  <span className="font-mono">{currencySymbol}{total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action triggers */}
          <div className="flex flex-wrap gap-3 bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-4 rounded-3xl" id="invoice-actions">
            <button
              onClick={() => window.print()}
              className="px-4 py-2.5 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-750 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4 text-blue-500" /> Print / Save PDF
            </button>
            
            {status !== 'Paid' ? (
              <button
                onClick={handleRecordPayment}
                disabled={isSaving}
                className="flex-1 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-xl text-xs font-extrabold transition-all shadow-md shadow-emerald-500/10 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4" /> {isSaving ? 'Registering...' : 'Collect & Record Payment'}
              </button>
            ) : (
              <div className="flex-1 px-4 py-2.5 bg-emerald-100 dark:bg-emerald-950/20 text-emerald-600 border border-emerald-200 dark:border-emerald-900/40 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5">
                <Sparkles className="w-4 h-4" /> Payment Recorded Successfully
              </div>
            )}
          </div>
        </div>
      </div>

       {/* QR Scanner camera modal element */}
      <QRScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScan={handleQRScan}
        title="Invoice QR Metadata Importer"
        placeholderText="Align external invoice raw lines, CSV descriptors, or JSON invoice objects inside the camera preview to populate fields instantly"
      />

    </div>
  );
}
