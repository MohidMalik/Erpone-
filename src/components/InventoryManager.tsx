import React, { useState, useEffect } from 'react';
import { CompanyData } from '../types.ts';
import {
  Package,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Search,
  AlertTriangle,
  History,
  Tag,
  Briefcase,
  FileText,
  DollarSign,
  Layers,
  Archive,
  ShoppingCart
} from 'lucide-react';

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  unitCost: number;
  unitPrice: number;
  description: string;
}

interface InventoryLog {
  id: string;
  itemId: string;
  itemName: string;
  type: 'Import' | 'Export'; // Stock In / Stock Out
  quantity: number;
  person: string;
  party: string; // Supplier / Customer
  notes: string;
  date: string;
}

interface InventoryManagerProps {
  data: CompanyData | null;
  category: string;
}

export default function InventoryManager({ data, category }: InventoryManagerProps) {
  const isMedical = category === 'Medical Clinic';
  const currencySymbol = data?.company.currency || '$';
  const companyId = data?.company.id;

  // Active sub-section: 'catalog' | 'log' | 'transaction'
  const [activeSection, setActiveSection] = useState<'catalog' | 'log' | 'transaction'>('catalog');

  // Items State
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [logs, setLogs] = useState<InventoryLog[]>([]);

  // Search/Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Add Item Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemSku, setNewItemSku] = useState('');
  const [newItemCat, setNewItemCat] = useState('');
  const [newItemStock, setNewItemStock] = useState('0');
  const [newItemCost, setNewItemCost] = useState('0');
  const [newItemPrice, setNewItemPrice] = useState('0');
  const [newItemDesc, setNewItemDesc] = useState('');

  // Stock Adjustment / Transaction states
  const [selectedItemId, setSelectedItemId] = useState('');
  const [transType, setTransType] = useState<'Import' | 'Export'>('Import');
  const [transQty, setTransQty] = useState('1');
  const [transPerson, setTransPerson] = useState('');
  const [transParty, setTransParty] = useState('');
  const [transNotes, setTransNotes] = useState('');

  // Load custom data from localStorage based on companyId
  useEffect(() => {
    if (companyId) {
      const storedItems = localStorage.getItem(`inv_items_${companyId}`);
      const storedLogs = localStorage.getItem(`inv_logs_${companyId}`);

      if (storedItems) {
        setItems(JSON.parse(storedItems));
      } else {
        // Seed default items if empty
        const defaults: InventoryItem[] = isMedical
          ? [
              { id: '1', name: 'Paracetamol 500mg', sku: 'MED-PAR-500', category: 'Analgesics', stock: 120, unitCost: 0.1, unitPrice: 0.5, description: 'Standard pain reliever and fever reducer' },
              { id: '2', name: 'Sterile Gauze Pads (4x4)', sku: 'SUP-GAU-44', category: 'Supplies', stock: 45, unitCost: 0.25, unitPrice: 1.2, description: 'Medical sterile packing gauze pads' },
              { id: '3', name: 'Amoxicillin 250mg Capsules', sku: 'MED-AMX-250', category: 'Antibiotics', stock: 8, unitCost: 0.8, unitPrice: 2.5, description: 'Broad-spectrum penicillin antibiotic' },
              { id: '4', name: 'N95 Respirator Masks', sku: 'PPE-N95-FLT', category: 'PPE Supplies', stock: 250, unitCost: 1.2, unitPrice: 3.0, description: 'High-filtration fluid-resistant particulate respirator' }
            ]
          : [
              { id: '1', name: 'Ergonomic Mesh Chair', sku: 'FUR-ERG-01', category: 'Office Furniture', stock: 15, unitCost: 45.0, unitPrice: 119.0, description: 'High-back mesh support workstation chair' },
              { id: '2', name: 'Mechanical Gaming Keyboard', sku: 'TEC-MKB-104', category: 'Computer Accessories', stock: 40, unitCost: 25.0, unitPrice: 69.99, description: '104-key customizable mechanical keyboard' },
              { id: '3', name: 'Ultra-Wide 34" Curved Monitor', sku: 'TEC-MON-34C', category: 'Display Hardware', stock: 4, unitCost: 180.0, unitPrice: 349.99, description: '34-inch curved productivity monitor' },
              { id: '4', name: 'USB-C Multi-Port Hub (8-in-1)', sku: 'TEC-HUB-081', category: 'Connectivity', stock: 80, unitCost: 12.0, unitPrice: 39.99, description: '8-in-1 hub supporting power delivery and HDMI' }
            ];
        setItems(defaults);
        localStorage.setItem(`inv_items_${companyId}`, JSON.stringify(defaults));
      }

      if (storedLogs) {
        setLogs(JSON.parse(storedLogs));
      } else {
        const defaultLogs: InventoryLog[] = [
          {
            id: 'l1',
            itemId: '1',
            itemName: isMedical ? 'Paracetamol 500mg' : 'Ergonomic Mesh Chair',
            type: 'Import',
            quantity: 50,
            person: 'Dr. Sarah Carter',
            party: 'GlaxoSmithPharm Corp',
            notes: 'Regular monthly restock order',
            date: new Date(Date.now() - 48 * 3600 * 1000).toISOString()
          },
          {
            id: 'l2',
            itemId: '3',
            itemName: isMedical ? 'Amoxicillin 250mg Capsules' : 'Ultra-Wide 34" Curved Monitor',
            type: 'Export',
            quantity: 5,
            person: 'Nurse Bradley',
            party: 'Outpatient Clinic',
            notes: 'Dispensed for ward prescription',
            date: new Date(Date.now() - 12 * 3600 * 1000).toISOString()
          }
        ];
        setLogs(defaultLogs);
        localStorage.setItem(`inv_logs_${companyId}`, JSON.stringify(defaultLogs));
      }
    }
  }, [companyId, isMedical]);

  const saveToStorage = (updatedItems: InventoryItem[], updatedLogs: InventoryLog[]) => {
    if (companyId) {
      localStorage.setItem(`inv_items_${companyId}`, JSON.stringify(updatedItems));
      localStorage.setItem(`inv_logs_${companyId}`, JSON.stringify(updatedLogs));
    }
  };

  // Add Item handler
  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName || !newItemSku) return;

    const newItem: InventoryItem = {
      id: Math.random().toString(36).substring(2, 9),
      name: newItemName,
      sku: newItemSku,
      category: newItemCat || (isMedical ? 'General Medical' : 'General Merchandise'),
      stock: parseInt(newItemStock) || 0,
      unitCost: parseFloat(newItemCost) || 0,
      unitPrice: parseFloat(newItemPrice) || 0,
      description: newItemDesc
    };

    const updatedItems = [...items, newItem];
    setItems(updatedItems);

    // If initial stock was supplied, add a log entry too
    let updatedLogs = [...logs];
    if (newItem.stock > 0) {
      const initLog: InventoryLog = {
        id: 'log_' + Math.random().toString(36).substring(2, 9),
        itemId: newItem.id,
        itemName: newItem.name,
        type: 'Import',
        quantity: newItem.stock,
        person: 'System Administrator',
        party: 'Initial Setup Stock',
        notes: 'Carried forward inventory restock',
        date: new Date().toISOString()
      };
      updatedLogs = [initLog, ...updatedLogs];
      setLogs(updatedLogs);
    }

    saveToStorage(updatedItems, updatedLogs);

    // Reset fields
    setNewItemName('');
    setNewItemSku('');
    setNewItemCat('');
    setNewItemStock('0');
    setNewItemCost('0');
    setNewItemPrice('0');
    setNewItemDesc('');
    setShowAddModal(false);
  };

  // Stock Adjustment Transaction handler (Import / Export)
  const handleStockAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId) return;

    const item = items.find(i => i.id === selectedItemId);
    if (!item) return;

    const qty = parseInt(transQty);
    if (isNaN(qty) || qty <= 0) {
      alert('Please specify a valid quantity greater than zero.');
      return;
    }

    if (transType === 'Export' && item.stock < qty) {
      alert(`Insufficient stock. Current available level is ${item.stock}.`);
      return;
    }

    // Update stock level of the item
    const updatedItems = items.map(i => {
      if (i.id === selectedItemId) {
        return {
          ...i,
          stock: transType === 'Import' ? i.stock + qty : i.stock - qty
        };
      }
      return i;
    });

    // Create log entry
    const newLog: InventoryLog = {
      id: 'log_' + Math.random().toString(36).substring(2, 9),
      itemId: selectedItemId,
      itemName: item.name,
      type: transType,
      quantity: qty,
      person: transPerson || 'Authorized personnel',
      party: transParty || 'Direct Store Account',
      notes: transNotes || (transType === 'Import' ? 'Refilled stock' : 'Fulfilled/Consumed stock'),
      date: new Date().toISOString()
    };

    const updatedLogs = [newLog, ...logs];

    setItems(updatedItems);
    setLogs(updatedLogs);
    saveToStorage(updatedItems, updatedLogs);

    // Reset fields
    setSelectedItemId('');
    setTransQty('1');
    setTransPerson('');
    setTransParty('');
    setTransNotes('');
    
    // Switch to logs to see output
    setActiveSection('log');
  };

  // Filter & Search Items
  const filteredItems = items.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());

    if (filterStatus === 'low') {
      return matchesSearch && item.stock <= 10;
    }
    if (filterStatus === 'out') {
      return matchesSearch && item.stock === 0;
    }
    return matchesSearch;
  });

  // Calculate high level KPI values
  const totalItems = items.length;
  const totalStock = items.reduce((sum, item) => sum + item.stock, 0);
  const lowStockCount = items.filter(i => i.stock <= 10 && i.stock > 0).length;
  const outOfStockCount = items.filter(i => i.stock === 0).length;
  const portfolioCostValuation = items.reduce((sum, item) => sum + (item.stock * item.unitCost), 0);

  return (
    <div className="space-y-6" id="inventory-manager-container">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-150 dark:border-slate-850 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-md ${isMedical ? 'bg-indigo-500' : 'bg-emerald-500'}`}>
              <Package className="w-4.5 h-4.5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {isMedical ? 'Medical Supplies & Items Inventory' : 'Products & Stock Inventory'}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                {isMedical 
                  ? 'Track clinical pharmaceuticals, surgical apparatus supplies, and medical equipment stocks.'
                  : 'Manage store products, catalog attributes, and warehouse import/export history logs.'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className={`px-4 py-2 text-xs font-bold rounded-2xl flex items-center gap-1.5 transition-all text-white cursor-pointer hover:shadow-lg ${isMedical ? 'bg-indigo-500 hover:bg-indigo-600' : 'bg-emerald-500 hover:bg-emerald-600'}`}
          >
            <Plus className="w-4 h-4" />
            {isMedical ? 'Catalog Medical Supply' : 'Add Store Product'}
          </button>
        </div>
      </div>

      {/* Quick KPI Dashboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="inventory-kpi-grid">
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-2xl">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Unique SKU Items</span>
          <p className="text-xl font-black text-slate-800 dark:text-white mt-1.5">{totalItems}</p>
          <span className="text-[9px] text-slate-400 mt-0.5 block">{totalStock.toLocaleString()} total units in stock</span>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-2xl">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Stock Capital Valuation</span>
          <p className="text-xl font-black text-emerald-500 mt-1.5">{currencySymbol}{portfolioCostValuation.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
          <span className="text-[9px] text-slate-400 mt-0.5 block">Estimated total inventory investment</span>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-2xl flex items-start justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Critical Supply Shortage</span>
            <p className="text-xl font-black text-amber-500 mt-1.5">{lowStockCount}</p>
            <span className="text-[9px] text-slate-400 mt-0.5 block">SKU units under 10 pieces left</span>
          </div>
          {lowStockCount > 0 && <AlertTriangle className="w-4 h-4 text-amber-500 mt-1 animate-bounce" />}
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-2xl flex items-start justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Out of Stock Depletion</span>
            <p className="text-xl font-black text-red-500 mt-1.5">{outOfStockCount}</p>
            <span className="text-[9px] text-slate-400 mt-0.5 block">Required urgent replenishment</span>
          </div>
          {outOfStockCount > 0 && <AlertTriangle className="w-4 h-4 text-red-500 mt-1" />}
        </div>
      </div>

      {/* Main Tab Controls & View filters */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-150 dark:border-slate-850 pb-3">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveSection('catalog')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSection === 'catalog'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            Items & Supplies Catalog
          </button>
          <button
            onClick={() => setActiveSection('transaction')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSection === 'transaction'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            Refill / Dispatch Stock (Imp / Exp)
          </button>
          <button
            onClick={() => setActiveSection('log')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeSection === 'log'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            Import / Export Log History
          </button>
        </div>

        {activeSection === 'catalog' && (
          <div className="flex gap-2 w-full md:w-auto">
            {/* Search bar */}
            <div className="relative w-full md:w-48">
              <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search catalog..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl pl-8 pr-3 py-2 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>

            {/* Status filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl px-2.5 py-2 text-xs text-slate-600 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-slate-400 shrink-0"
            >
              <option value="all">All Stocks</option>
              <option value="low">Low Stock (≤10)</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>
        )}
      </div>

      {/* Catalog Display Section */}
      {activeSection === 'catalog' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-3xl overflow-hidden" id="catalog-section">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-4">SKU / Code</th>
                  <th className="p-4">Supply Item Name</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Unit Cost</th>
                  <th className="p-4">Unit Price</th>
                  <th className="p-4 text-center">In-Stock Level</th>
                  <th className="p-4 text-right">Valuation</th>
                  <th className="p-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-12 text-center text-slate-400">
                      No matching supplies or items located in this warehouse database.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => {
                    const valuation = item.stock * item.unitCost;
                    const isLow = item.stock <= 10 && item.stock > 0;
                    const isOut = item.stock === 0;

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10">
                        <td className="p-4 font-mono font-bold text-slate-500 dark:text-slate-400">{item.sku}</td>
                        <td className="p-4">
                          <div>
                            <p className="font-extrabold text-slate-800 dark:text-white text-xs">{item.name}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5 truncate max-w-xs">{item.description || 'No custom description logged.'}</p>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2.5 py-1 rounded-full text-[10px] font-bold">
                            {item.category}
                          </span>
                        </td>
                        <td className="p-4 font-bold text-slate-700 dark:text-slate-300">
                          {currencySymbol}{item.unitCost.toLocaleString(undefined, {minimumFractionDigits: 2})}
                        </td>
                        <td className="p-4 font-bold text-slate-700 dark:text-slate-300">
                          {currencySymbol}{item.unitPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}
                        </td>
                        <td className="p-4 text-center font-black text-slate-800 dark:text-white">
                          {item.stock.toLocaleString()}
                        </td>
                        <td className="p-4 text-right font-bold text-slate-800 dark:text-slate-200">
                          {currencySymbol}{valuation.toLocaleString(undefined, {minimumFractionDigits: 2})}
                        </td>
                        <td className="p-4 text-center">
                          {isOut ? (
                            <span className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 px-2.5 py-1 rounded-full text-[9px] font-extrabold">
                              Out of Stock
                            </span>
                          ) : isLow ? (
                            <span className="bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 px-2.5 py-1 rounded-full text-[9px] font-extrabold">
                              Low Stock
                            </span>
                          ) : (
                            <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-450 px-2.5 py-1 rounded-full text-[9px] font-extrabold">
                              Good Stock
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Import / Export Stock Adjustment Form */}
      {activeSection === 'transaction' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-3xl p-6 max-w-xl mx-auto" id="transaction-form-card">
          <div className="mb-6">
            <h3 className="text-sm font-extrabold text-slate-850 dark:text-white flex items-center gap-2">
              <History className="w-4.5 h-4.5 text-emerald-500" />
              Stock Handshake & Dynamic Refill Port (Import / Export)
            </h3>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              Use this ledger gate to either import items (refill/re-stock supplies) or export items (sell/dispense/fulfill items). This is logged chronologically for reporting.
            </p>
          </div>

          <form onSubmit={handleStockAdjustment} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Transaction Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTransType('Import')}
                    className={`p-2.5 rounded-xl border font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      transType === 'Import'
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600'
                        : 'border-slate-200 dark:border-slate-800 text-slate-400'
                    }`}
                  >
                    <ArrowDownLeft className="w-4 h-4 text-emerald-500" />
                    Stock In (Import)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransType('Export')}
                    className={`p-2.5 rounded-xl border font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      transType === 'Export'
                        ? 'border-red-500 bg-red-500/10 text-red-600'
                        : 'border-slate-200 dark:border-slate-800 text-slate-400'
                    }`}
                  >
                    <ArrowUpRight className="w-4 h-4 text-red-500" />
                    Stock Out (Export)
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Select Stock Item</label>
                <select
                  required
                  value={selectedItemId}
                  onChange={(e) => setSelectedItemId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
                >
                  <option value="">-- Choose supply SKU --</option>
                  {items.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.sku}) [Avail: {item.stock}]
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Quantity to Move</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={transQty}
                  onChange={(e) => setTransQty(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  {transType === 'Import' ? 'Supplier Name' : 'Recipient / Customer'}
                </label>
                <input
                  type="text"
                  placeholder={transType === 'Import' ? 'e.g. BioLabs Dist, Tech Supply' : 'e.g. Ward A, Patient ID'}
                  value={transParty}
                  onChange={(e) => setTransParty(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Operator Name (Person Logging)</label>
              <input
                required
                type="text"
                placeholder="Name of physician, nurse, or clerk"
                value={transPerson}
                onChange={(e) => setTransPerson(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Log Entry Notes</label>
              <textarea
                rows={3}
                placeholder="Specify clinical purpose, warehouse shipment references, or delivery order receipts..."
                value={transNotes}
                onChange={(e) => setTransNotes(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
              />
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100 dark:border-slate-850">
              <button
                type="submit"
                className={`px-6 py-3 text-xs font-bold text-white rounded-2xl cursor-pointer shadow-lg select-none ${
                  transType === 'Import' 
                    ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/10' 
                    : 'bg-red-500 hover:bg-red-600 shadow-red-500/10'
                }`}
              >
                Execute {transType === 'Import' ? 'Refill Restock Inbound' : 'Fulfill Dispatch Outbound'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Historical Import / Export Log list */}
      {activeSection === 'log' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-3xl overflow-hidden" id="logs-history-section">
          <div className="p-4 bg-slate-50/50 dark:bg-slate-950/20 border-b border-slate-150 dark:border-slate-850">
            <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <History className="w-4 h-4 text-slate-400" />
              Comprehensive Audit Trail Logs (Import & Export History)
            </h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-150 dark:border-slate-850 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                  <th className="p-4">Timestamp Date</th>
                  <th className="p-4">Item Catalog SKU</th>
                  <th className="p-4">Transaction Type</th>
                  <th className="p-4 text-center">Qty Moved</th>
                  <th className="p-4">Authorized Operator</th>
                  <th className="p-4">Supplier / Recipient</th>
                  <th className="p-4">Administrative Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-12 text-center text-slate-400">
                      No import or export transactions have been recorded in this logbook.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10">
                      <td className="p-4 text-slate-400 whitespace-nowrap">
                        {new Date(log.date).toLocaleString()}
                      </td>
                      <td className="p-4">
                        <div className="font-extrabold text-slate-800 dark:text-white">{log.itemName}</div>
                        <div className="text-[9px] font-mono text-slate-400 mt-0.5">ID: {log.itemId}</div>
                      </td>
                      <td className="p-4">
                        {log.type === 'Import' ? (
                          <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-450 px-2.5 py-1 rounded-full text-[9px] font-black flex items-center gap-1 w-max">
                            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-500" />
                            STOCK IMPORT (IN)
                          </span>
                        ) : (
                          <span className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 px-2.5 py-1 rounded-full text-[9px] font-black flex items-center gap-1 w-max">
                            <ArrowUpRight className="w-3.5 h-3.5 text-red-500" />
                            STOCK EXPORT (OUT)
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center font-black text-slate-800 dark:text-white text-xs">
                        {log.quantity.toLocaleString()}
                      </td>
                      <td className="p-4 font-bold text-slate-700 dark:text-slate-300">
                        {log.person}
                      </td>
                      <td className="p-4 font-medium text-slate-600 dark:text-slate-400">
                        {log.party || 'Corporate Inventory Account'}
                      </td>
                      <td className="p-4 text-slate-400 max-w-xs truncate" title={log.notes}>
                        {log.notes}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in" id="add-item-modal">
          <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-bold bg-slate-100 dark:bg-slate-800 p-1.5 rounded-full cursor-pointer"
            >
              ✕
            </button>

            <h3 className="text-sm font-extrabold text-slate-850 dark:text-white flex items-center gap-2 mb-4">
              <Package className={`w-5 h-5 ${isMedical ? 'text-indigo-500' : 'text-emerald-500'}`} />
              {isMedical ? 'Register Medical Supply / Item' : 'Register New Store Product'}
            </h3>

            <form onSubmit={handleAddItem} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Item / Supply Name</label>
                  <input
                    required
                    type="text"
                    placeholder={isMedical ? 'e.g. Saline Solution 1L' : 'e.g. Wireless Mouse'}
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl px-3 py-2.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">SKU Code / Model</label>
                  <input
                    required
                    type="text"
                    placeholder={isMedical ? 'e.g. MED-SAL-1000' : 'e.g. TEC-MOU-WRL'}
                    value={newItemSku}
                    onChange={(e) => setNewItemSku(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl px-3 py-2.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Category</label>
                  <input
                    type="text"
                    placeholder={isMedical ? 'e.g. Intravenous, Disinfectants' : 'e.g. Tech, Hardware'}
                    value={newItemCat}
                    onChange={(e) => setNewItemCat(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl px-3 py-2.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Initial stock Level</label>
                  <input
                    type="number"
                    min="0"
                    value={newItemStock}
                    onChange={(e) => setNewItemStock(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl px-3 py-2.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Unit Cost Price ({currencySymbol})</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={newItemCost}
                    onChange={(e) => setNewItemCost(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl px-3 py-2.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Unit Sale/Usage Price ({currencySymbol})</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl px-3 py-2.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Description / Notes</label>
                <textarea
                  rows={3}
                  placeholder="Enter specifications, warehouse location shelf codes, storage constraints..."
                  value={newItemDesc}
                  onChange={(e) => setNewItemDesc(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl p-3 text-xs text-slate-700 dark:text-slate-300 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 text-xs font-bold text-white rounded-xl transition-all shadow-md cursor-pointer ${
                    isMedical ? 'bg-indigo-500 hover:bg-indigo-600' : 'bg-emerald-500 hover:bg-emerald-600'
                  }`}
                >
                  Register Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
