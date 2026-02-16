import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Database, Plus, Trash2, TrendingUp, BarChart3, PieChart as PieChartIcon, Sun, Moon, X, ShoppingBasket, Calculator, Filter, ArrowUp, ArrowDown, Search, Check, Eye, EyeOff, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';


// --- Initial Data ---
const INITIAL_SALES_DATA = [
  { id: 1, product: 'Chocolate Cake', date: '2023-10-01', quantity: 12, revenue: 6000, cost: 3000, rating: 4.8, category: 'Cake' },
  { id: 2, product: 'Sourdough Bread', date: '2023-10-02', quantity: 25, revenue: 2500, cost: 1000, rating: 4.5, category: 'Bread' },
  { id: 3, product: 'Blueberry Muffin', date: '2023-10-03', quantity: 40, revenue: 2000, cost: 800, rating: 4.2, category: 'Pastry' },
  { id: 4, product: 'Red Velvet', date: '2023-10-05', quantity: 8, revenue: 4800, cost: 2000, rating: 4.9, category: 'Cake' },
];

const INITIAL_RAW_MATERIALS = [
  { id: 1, name: 'Flour (kg)', costPerUnit: 45, stock: 50, unitType: 'weight' }, // weight = cost per kg, use in g
  { id: 2, name: 'Sugar (kg)', costPerUnit: 42, stock: 30, unitType: 'weight' },
  { id: 3, name: 'Eggs (Tray/30)', costPerUnit: 180, stock: 10, unitType: 'piece' }, // piece = cost per unit/tray, use in units
  { id: 4, name: 'Butter (kg)', costPerUnit: 550, stock: 15, unitType: 'weight' },
  { id: 5, name: 'Chocolate (kg)', costPerUnit: 800, stock: 10, unitType: 'weight' },
];

const INITIAL_PRODUCT_RECIPES = [
  { id: 1, name: 'Chocolate Cake', ingredients: [{ materialId: 1, quantity: 0.5 }, { materialId: 2, quantity: 0.3 }, { materialId: 5, quantity: 0.2 }] },
];


// --- Utilities ---
const getMaterialUnitInfo = (material) => {
  // Default to weight if not specified
  const type = material.unitType || 'weight';
  if (type === 'piece') return { divisor: 1, label: 'units', stockLabel: 'units' };
  if (type === 'volume') return { divisor: 1000, label: 'ml', stockLabel: 'L' };
  return { divisor: 1000, label: 'g', stockLabel: 'kg' }; // weight
};

const calculateSuggestedPrice = (ingredients, materials, laborCost = 5, profitMargin = 0.4) => {
  let totalMaterialCost = 0;
  ingredients.forEach(ing => {
    const material = materials.find(m => m.id === Number(ing.materialId));
    if (material) {
      const { divisor } = getMaterialUnitInfo(material);
      const costPerSubUnit = material.costPerUnit / divisor;
      totalMaterialCost += costPerSubUnit * Number(ing.quantity);
    }
  });

  const totalCost = totalMaterialCost + Number(laborCost);
  const suggestedPrice = totalCost / (1 - profitMargin);

  return {
    materialCost: totalMaterialCost.toFixed(2),
    totalCost: totalCost.toFixed(2),
    suggestedPrice: suggestedPrice.toFixed(2)
  };
};


// --- Components ---

// --- Components ---

function Sidebar({ onLogout }) {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <div className="w-64 glass-panel h-[calc(100vh-2rem)] fixed left-4 top-4 p-6 flex flex-col z-10 rounded-2xl justify-between">
      <div>
        <h1 className="text-2xl font-bold mb-10 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
          Danish Analytics
        </h1>
        <nav className="flex-1 space-y-2">
          <Link to="/" className={`flex items-center gap-3 p-3 rounded-xl transition-all ${isActive('/') ? 'bg-purple-600/20 text-purple-300' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]'}`}>
            <LayoutDashboard size={20} /> Dashboard
          </Link>

          <div className="text-xs font-semibold text-[var(--text-secondary)] uppercase mt-6 mb-2 ml-3">Operations</div>

          <Link to="/data" className={`flex items-center gap-3 p-3 rounded-xl transition-all ${isActive('/data') ? 'bg-purple-600/20 text-purple-300' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]'}`}>
            <Database size={20} /> Sales Data
          </Link>
          <Link to="/raw-materials" className={`flex items-center gap-3 p-3 rounded-xl transition-all ${isActive('/raw-materials') ? 'bg-purple-600/20 text-purple-300' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]'}`}>
            <ShoppingBasket size={20} /> Raw Materials
          </Link>
          <Link to="/pricing" className={`flex items-center gap-3 p-3 rounded-xl transition-all ${isActive('/pricing') ? 'bg-purple-600/20 text-purple-300' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]'}`}>
            <Calculator size={20} /> Price Calculator
          </Link>
        </nav>
      </div>

      <button
        onClick={onLogout}
        className="flex items-center gap-3 p-3 text-red-400 hover:bg-red-500/10 hover:text-red-500 rounded-xl cursor-pointer transition-colors w-full text-left mt-auto"
      >
        <LogOut size={20} />
        <span className="font-medium">Sign Out</span>
      </button>
    </div>
  );
}

function ThemeToggle({ theme, toggleTheme }) {
  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full glass-panel hover:bg-[var(--bg-card-hover)] text-[var(--text-primary)] transition-colors"
    >
      {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}



// --- Dashboard Component ---
function Dashboard({ data, theme, toggleTheme }) {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const filteredData = categoryFilter === 'All' ? data : data.filter(d => d.category === categoryFilter);

  const totalRevenue = filteredData.reduce((acc, curr) => acc + Number(curr.revenue || 0), 0);
  const totalCost = filteredData.reduce((acc, curr) => acc + Number(curr.cost || 0), 0);
  const profit = totalRevenue - totalCost;
  const topProduct = filteredData.sort((a, b) => b.quantity - a.quantity)[0]?.product || 'N/A';

  // --- Chart Data Preparation ---

  // 1. Monthly Sales Trend (Line Chart) - Existing
  const monthlySales = Object.entries(filteredData.reduce((acc, curr) => {
    const date = new Date(curr.date);
    const key = date.toLocaleString('default', { month: 'short', year: 'numeric' });
    acc[key] = (acc[key] || 0) + Number(curr.revenue);
    return acc;
  }, {})).map(([name, value]) => ({ name, value }));

  // 2. Revenue by Category (Pie Chart)
  const categoryRevenue = Object.entries(data.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + Number(curr.revenue);
    return acc;
  }, {})).map(([name, value]) => ({ name, value }));

  // Colors for Pie Chart
  const COLORS = ['#8b5cf6', '#ec4899', '#3b82f6', '#10b981', '#f59e0b', '#6366f1'];

  // 3. Top 5 Products by Quantity (Bar Chart)
  const topProductsData = [...data] // copy to avoid mutation
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5)
    .map(p => ({
      name: p.product.length > 15 ? p.product.substring(0, 15) + '...' : p.product,
      quantity: p.quantity,
      revenue: p.revenue
    }));

  // 4. Revenue vs Cost per Month (Multi Bar Chart)
  const monthlyFinancials = Object.values(data.reduce((acc, curr) => {
    const date = new Date(curr.date);
    const key = date.toLocaleString('default', { month: 'short', year: 'numeric' });

    if (!acc[key]) {
      acc[key] = { name: key, revenue: 0, cost: 0 };
    }
    acc[key].revenue += Number(curr.revenue);
    acc[key].cost += Number(curr.cost);
    return acc;
  }, {}));


  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <header className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-[var(--text-primary)]">Performance Overview</h2>
        <div className="flex gap-4 items-center">
          <div className="glass-panel p-2 flex gap-2 items-center">
            <span className="text-sm text-[var(--text-secondary)]">Filter:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-[var(--bg-card)] text-[var(--text-primary)] outline-none border border-[var(--border-color)] rounded px-2 py-1"
            >
              <option value="All">All Categories</option>
              {Array.from(new Set(data.map(d => d.category))).map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
          <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
        </div>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 flex flex-col items-start hover:scale-105 transition-transform border border-[var(--border-color)]">
          <div className="bg-green-500/20 p-3 rounded-full mb-4"><TrendingUp className="text-green-400" /></div>
          <span className="text-[var(--text-secondary)] text-sm">Total Revenue</span>
          <span className="text-3xl font-bold text-[var(--text-primary)]">₹{totalRevenue.toLocaleString()}</span>
        </div>
        <div className="glass-panel p-6 flex flex-col items-start hover:scale-105 transition-transform border border-[var(--border-color)]">
          <div className="bg-blue-500/20 p-3 rounded-full mb-4"><BarChart3 className="text-blue-400" /></div>
          <span className="text-[var(--text-secondary)] text-sm">Net Profit</span>
          <span className="text-3xl font-bold text-[var(--text-primary)]">₹{profit.toLocaleString()}</span>
        </div>
        <div className="glass-panel p-6 flex flex-col items-start hover:scale-105 transition-transform border border-[var(--border-color)]">
          <div className="bg-purple-500/20 p-3 rounded-full mb-4"><PieChartIcon className="text-purple-400" /></div>
          <span className="text-[var(--text-secondary)] text-sm">Top Product</span>
          <span className="text-3xl font-bold text-[var(--text-primary)]">{topProduct}</span>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Pie Chart: Revenue by Category */}
        <div className="glass-panel p-6 h-[400px]">
          <h3 className="text-xl font-semibold mb-6 text-[var(--text-primary)]">Revenue by Category</h3>
          <ResponsiveContainer width="100%" height="90%">
            <PieChart>
              <Pie
                data={categoryRevenue}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryRevenue.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'black' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart: Top Products */}
        <div className="glass-panel p-6 h-[400px]">
          <h3 className="text-xl font-semibold mb-6 text-[var(--text-primary)]">Top 5 Products (Qty)</h3>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={topProductsData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false} />
              <XAxis type="number" stroke="var(--text-secondary)" />
              <YAxis dataKey="name" type="category" width={100} stroke="var(--text-secondary)" tick={{ fontSize: 12 }} />
              <Tooltip cursor={{ fill: 'var(--bg-card-hover)' }} contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'black' }} />
              <Bar dataKey="quantity" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Multi Bar Chart: Rev vs Cost */}
        <div className="glass-panel p-6 h-[400px] lg:col-span-2">
          <h3 className="text-xl font-semibold mb-6 text-[var(--text-primary)]">Financials (Revenue vs Cost)</h3>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={monthlyFinancials}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="name" stroke="var(--text-secondary)" />
              <YAxis stroke="var(--text-secondary)" />
              <Tooltip cursor={{ fill: 'var(--bg-card-hover)' }} contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'black' }} />
              <Legend />
              <Bar dataKey="revenue" fill="#10b981" name="Revenue" />
              <Bar dataKey="cost" fill="#ef4444" name="Cost" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Line Chart: Trend (Existing) */}
        <div className="glass-panel p-6 h-[400px] lg:col-span-2">
          <h3 className="text-xl font-semibold mb-6 text-[var(--text-primary)]">Monthly Sales Trend</h3>
          <ResponsiveContainer width="100%" height="90%">
            <LineChart data={monthlySales}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="name" stroke="var(--text-secondary)" />
              <YAxis stroke="var(--text-secondary)" />
              <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'black' }} />
              <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

    </motion.div>
  );
}


// --- Raw Materials Component ---
function RawMaterials({ materials, setMaterials, theme, toggleTheme }) {
  const [newMaterial, setNewMaterial] = useState({ unitType: 'weight' });

  const addMaterial = () => {
    if (newMaterial.name && newMaterial.costPerUnit) {
      setMaterials([...materials, { id: Date.now(), ...newMaterial }]);
      setNewMaterial({ unitType: 'weight' });
    }
  };

  const deleteMaterial = (id) => {
    setMaterials(materials.filter(m => m.id !== id));
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
      <header className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-[var(--text-primary)]">Raw Materials Inventory</h2>
        <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
      </header>

      <div className="glass-panel p-6">
        <div className="flex flex-wrap gap-4 mb-6 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="text-xs text-[var(--text-secondary)] mb-1 block">Material Name</label>
            <input
              placeholder="e.g., Sugar or Eggs"
              className="input-field w-full"
              value={newMaterial.name || ''}
              onChange={e => setNewMaterial({ ...newMaterial, name: e.target.value })}
            />
          </div>

          <div className="w-32">
            <label className="text-xs text-[var(--text-secondary)] mb-1 block">Type</label>
            <select
              className="input-field w-full"
              value={newMaterial.unitType || 'weight'}
              onChange={e => setNewMaterial({ ...newMaterial, unitType: e.target.value })}
            >
              <option value="weight">Weight (kg/g)</option>
              <option value="piece">Pieces (Units)</option>
              <option value="volume">Volume (L/ml)</option>
            </select>
          </div>

          <div className="w-32">
            <label className="text-xs text-[var(--text-secondary)] mb-1 block">Cost / Unit (₹)</label>
            <input
              type="number"
              placeholder="0.00"
              className="input-field w-full"
              value={newMaterial.costPerUnit || ''}
              onChange={e => setNewMaterial({ ...newMaterial, costPerUnit: e.target.value })}
            />
          </div>

          <div className="w-32">
            <label className="text-xs text-[var(--text-secondary)] mb-1 block">Stock Level</label>
            <input
              type="number"
              placeholder="0"
              className="input-field w-full"
              value={newMaterial.stock || ''}
              onChange={e => setNewMaterial({ ...newMaterial, stock: e.target.value })}
            />
          </div>

          <button onClick={addMaterial} className="btn-primary flex items-center gap-2 h-[42px]"><Plus size={18} /> Add</button>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Material Name</th>
              <th>Type</th>
              <th>Cost / Unit (₹)</th>
              <th>Stock Level</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {materials.map(m => {
              const { stockLabel } = getMaterialUnitInfo(m);
              return (
                <tr key={m.id}>
                  <td className="text-[var(--text-primary)]">{m.name}</td>
                  <td className="text-xs uppercase text-[var(--text-secondary)] font-semibold">{m.unitType || 'weight'}</td>
                  <td className="text-[var(--text-primary)]">₹{Number(m.costPerUnit).toFixed(2)}</td>
                  <td>
                    <span className={`px-2 py-1 rounded text-xs ${m.stock < 10 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                      {Number(m.stock).toFixed(3)} {stockLabel}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => deleteMaterial(m.id)} className="text-red-400 hover:text-red-300"><Trash2 size={18} /></button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}



// --- Pricing Calculator Component ---
function PricingCalculator({ materials, setMaterials, data, setData, theme, toggleTheme }) {
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState('');
  const [ingredients, setIngredients] = useState([]);
  const [selectedMaterial, setSelectedMaterial] = useState('');
  const [quantity, setQuantity] = useState('');
  const [laborCost, setLaborCost] = useState(5);
  const [profitMargin, setProfitMargin] = useState(40); // Percentage
  const [showSuccess, setShowSuccess] = useState(false);

  // Get unique categories from sales data + defaults
  const categories = Array.from(new Set([
    'Cake', 'Bread', 'Pastry', 'Cookie', 'Other',
    ...data.map(d => d.category)
  ])).filter(Boolean).sort();

  const addIngredient = () => {
    if (selectedMaterial && quantity) {
      setIngredients([...ingredients, { materialId: selectedMaterial, quantity }]);
      setSelectedMaterial('');
      setQuantity('');
    }
  };

  const removeIngredient = (index) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const results = calculateSuggestedPrice(ingredients, materials, laborCost, profitMargin / 100);

  const handleAddToSales = () => {
    if (!productName || !category) {
      alert("Please enter Product Name and Category.");
      return;
    }

    // 1. Check stock availability first (optional but good practice)
    for (const ing of ingredients) {
      const mat = materials.find(m => m.id === Number(ing.materialId));
      if (mat) {
        const { divisor, stockLabel } = getMaterialUnitInfo(mat);
        const quantityNeeded = Number(ing.quantity) / divisor;

        if (mat.stock < quantityNeeded) {
          if (!confirm(`Warning: Not enough stock for ${mat.name}. Current: ${mat.stock} ${stockLabel}, Required: ${quantityNeeded} ${stockLabel}. Proceed anyway?`)) {
            return;
          }
        }
      }
    }

    // 2. Reduce Stock
    const updatedMaterials = materials.map(m => {
      const ing = ingredients.find(i => Number(i.materialId) === m.id);
      if (ing) {
        const { divisor } = getMaterialUnitInfo(m);
        const quantityNeeded = Number(ing.quantity) / divisor;
        return { ...m, stock: Math.max(0, m.stock - quantityNeeded) };
      }
      return m;
    });
    setMaterials(updatedMaterials);

    // 3. Add to Sales Data
    const id = data.length > 0 ? Math.max(...data.map(d => d.id)) + 1 : 1;
    const newEntry = {
      id,
      product: productName,
      date: new Date().toISOString().split('T')[0],
      quantity: 1, // Default to 1
      revenue: Number(results.suggestedPrice),
      cost: Number(results.totalCost),
      rating: 0,
      category: category
    };
    setData([...data, newEntry]);

    // Trigger Success Animation
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
    }, 2000);
    // Reset form optionally?
    // setProductName(''); setCategory(''); setIngredients([]); 
  };

  const currentMaterialUnit = selectedMaterial
    ? getMaterialUnitInfo(materials.find(m => m.id === Number(selectedMaterial)) || {})
    : { label: 'g' };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6 relative">
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          >
            <div className="bg-black/50 backdrop-blur-md p-8 rounded-2xl shadow-2xl flex flex-col items-center border border-white/10">
              <div className="bg-green-500 rounded-full p-4 mb-4 shadow-lg shadow-green-500/30">
                <Check size={48} className="text-white" strokeWidth={3} />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Success!</h3>
              <p className="text-gray-200">Added to Sales & Stock Updated</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-[var(--text-primary)]">Smart Price Calculator</h2>
        <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recipe Builder */}
        <div className="glass-panel p-6 space-y-6">
          <h3 className="text-xl font-semibold text-[var(--text-secondary)]">1. Build Recipe</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-2">Product Name</label>
              <input
                className="input-field w-full"
                placeholder="e.g. Strawberry Cheesecake"
                value={productName}
                onChange={e => setProductName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-2">Category</label>
              <div className="relative">
                <input
                  list="category-options"
                  className="input-field w-full text-black bg-white"
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  placeholder="Select or Type Category"
                />
                <datalist id="category-options">
                  {categories.map(cat => <option key={cat} value={cat} />)}
                </datalist>
              </div>
            </div>
          </div>

          <div className="p-4 bg-[var(--bg-card-hover)] rounded-xl space-y-4">
            <div className="flex gap-2">
              <select
                className="input-field flex-1"
                value={selectedMaterial}
                onChange={e => setSelectedMaterial(e.target.value)}
              >
                <option value="">Select Ingredient...</option>
                {materials.map(m => (
                  <option key={m.id} value={m.id}>{m.name} (₹{m.costPerUnit}/unit)</option>
                ))}
              </select>
              <input
                type="number"
                placeholder={`Qty (${currentMaterialUnit.label})`}
                className="input-field w-32"
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
              />
              <button onClick={addIngredient} className="btn-primary"><Plus size={18} /></button>
            </div>

            <div className="space-y-2 max-h-40 overflow-y-auto">
              {ingredients.map((ing, i) => {
                const mat = materials.find(m => m.id === Number(ing.materialId));
                const { label, divisor } = getMaterialUnitInfo(mat || {});
                return (
                  <div key={i} className="flex justify-between items-center bg-[var(--bg-main)] p-2 rounded text-sm">
                    <span>{mat?.name} ({ing.quantity}{label})</span>

                    <div className="flex items-center gap-3">
                      <span>₹{((mat?.costPerUnit / divisor) * ing.quantity).toFixed(2)}</span>
                      <button onClick={() => removeIngredient(i)} className="text-red-400 hover:text-red-300"><X size={14} /></button>
                    </div>
                  </div>
                );
              })}
              {ingredients.length === 0 && <p className="text-sm text-[var(--text-secondary)] text-center py-2">No ingredients added yet.</p>}
            </div>
          </div>
        </div>

        {/* Cost Analysis & Pricing */}
        <div className="glass-panel p-6 space-y-6">
          <h3 className="text-xl font-semibold text-[var(--text-secondary)]">2. Cost Analysis</h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-2">Labor/Overhead (₹)</label>
              <input
                type="number"
                className="input-field w-full"
                value={laborCost}
                onChange={e => setLaborCost(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-sm text-[var(--text-secondary)] mb-2">Profit Margin (%)</label>
              <input
                type="number"
                className="input-field w-full"
                value={profitMargin}
                onChange={e => setProfitMargin(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Total Material Cost:</span>
              <span className="font-mono">₹{results.materialCost}</span>
            </div>
            <div className="flex justify-between text-[var(--text-secondary)]">
              <span>Total Production Cost:</span>
              <span className="font-mono">₹{results.totalCost}</span>
            </div>
            <div className="h-px bg-[var(--border-color)] my-4"></div>
            <div className="flex justify-between items-center text-xl font-bold text-[var(--text-primary)]">
              <span>Suggested Price:</span>
              <span className="text-green-400 text-2xl">₹{results.suggestedPrice}</span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] text-right">
              Based on {profitMargin}% profit margin target.
            </p>

            <button onClick={handleAddToSales} className="w-full btn-primary bg-green-500 hover:bg-green-600 mt-4 py-3 text-lg font-bold shadow-lg">
              Add to Sales Data
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}


// --- Data Entry Component ---
function DataEntry({ data, setData, theme, toggleTheme }) {
  const [newRow, setNewRow] = useState({});
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColName, setNewColName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Excel Filter & Sort State
  const [sortConfig, setSortConfig] = useState(null); // { key, direction }
  const [activeFilterColumn, setActiveFilterColumn] = useState(null);
  const [filters, setFilters] = useState({}); // { colKey: new Set([selectedValue1, ...]) }

  const [columns, setColumns] = useState(() => {
    try {
      const saved = localStorage.getItem('bakingColumns');
      const parsed = saved ? JSON.parse(saved) : null;
      if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(c => c && c.key)) {
        return parsed;
      }
    } catch (e) {
      console.error("Failed to load columns", e);
    }
    return [
      { key: 'product', label: 'Product Name', type: 'text', isCore: true },
      { key: 'category', label: 'Category', type: 'text', isCore: true },
      { key: 'date', label: 'Date', type: 'date', isCore: true },
      { key: 'quantity', label: 'Qty Sold', type: 'number', isCore: true },
      { key: 'revenue', label: 'Revenue (₹)', type: 'number', isCore: true },
      { key: 'cost', label: 'Cost (₹)', type: 'number', isCore: true },
      { key: 'rating', label: 'Rating', type: 'number', isCore: false },
    ];
  });

  useEffect(() => {
    localStorage.setItem('bakingColumns', JSON.stringify(columns));
  }, [columns]);

  const handleAddRow = () => {
    const id = data.length > 0 ? Math.max(...data.map(d => d.id)) + 1 : 1;
    setData([...data, { id, ...newRow }]);
    setNewRow({});
  };

  const handleDeleteRow = (id) => {
    setData(data.filter(d => d.id !== id));
  };

  const handleEditCell = (id, key, value) => {
    setData(data.map(d => d.id === id ? { ...d, [key]: value } : d));
  };

  const handleAddColumn = () => {
    if (newColName && !columns.find(c => c.key === newColName.toLowerCase())) {
      setColumns([...columns, { key: newColName.toLowerCase(), label: newColName, type: 'text', isCore: false }]);
      setNewColName('');
      setIsAddingColumn(false);
    }
  };

  const handleDeleteColumn = (key) => {
    if (window.confirm(`Are you sure you want to delete the column "${key}"?`)) {
      setColumns(columns.filter(c => c.key !== key));
    }
  };

  // --- Filtering & Sorting Logic ---

  // Get unique values for a column
  const getUniqueValues = (key) => {
    const values = new Set([
      ...data.map(d => d[key]).filter(v => v !== undefined && v !== null && v !== '')
    ]);
    return Array.from(values).sort();
  };

  const handleSort = (key, direction) => {
    setSortConfig({ key, direction });
    setActiveFilterColumn(null); // Close menu
  };

  const handleFilterToggle = (key, value) => {
    const currentFilters = filters[key] ? new Set(filters[key]) : new Set();
    if (currentFilters.has(value)) {
      currentFilters.delete(value);
    } else {
      currentFilters.add(value);
    }

    // If empty set, remove key entirely to signify "All"
    if (currentFilters.size === 0) {
      const newFitlers = { ...filters };
      delete newFitlers[key];
      setFilters(newFitlers);
    } else {
      setFilters({ ...filters, [key]: currentFilters });
    }
  };

  const clearFilter = (key) => {
    const newFilters = { ...filters };
    delete newFilters[key];
    setFilters(newFilters);
  };

  const clearAllFilters = () => {
    setFilters({});
    setSortConfig(null);
    setSearchTerm('');
  };

  // Process Data
  const processedData = [...data].filter(row => {
    // 1. Global Search
    const matchesSearch = Object.values(row).some(val =>
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    );
    if (!matchesSearch && searchTerm) return false;

    // 2. Column-specific Excel Filters
    return Object.entries(filters).every(([key, valueSet]) => {
      if (!valueSet || valueSet.size === 0) return true;
      return valueSet.has(row[key]);
    });
  });

  // Sort Data
  if (sortConfig) {
    processedData.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
      if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      <header className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-[var(--text-primary)]">Manage Baking Data</h2>

        {/* Search Bar */}
        <div className="flex-1 max-w-md mx-4 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            placeholder="Search anything..."
            className="input-field w-full pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex gap-4 items-center">
          <button
            onClick={clearAllFilters}
            className="btn-primary bg-gradient-to-r from-red-500 to-orange-500 flex items-center gap-2"
            title="Clear all filters and sorting"
          >
            <Filter size={18} className="rotate-45" /> Clear Filters
          </button>
          <button
            onClick={() => setIsAddingColumn(!isAddingColumn)}
            className="btn-primary bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center gap-2"
          >
            <Plus size={18} /> {isAddingColumn ? 'Cancel' : 'Add Column'}
          </button>
          <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
        </div>
      </header>

      {isAddingColumn && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="glass-panel p-4 mb-6 flex gap-4 items-center"
        >
          <input
            type="text"
            placeholder="New Column Name"
            className="input-field flex-1"
            value={newColName}
            onChange={(e) => setNewColName(e.target.value)}
          />
          <button onClick={handleAddColumn} className="btn-primary">Confirm</button>
        </motion.div>
      )}

      <div className="glass-panel overflow-visible pb-32"> {/* Extra padding for dropdowns */}
        <div className="overflow-visible min-h-[400px]">
          <table className="data-table w-full border-collapse">
            <thead>
              {/* Header Row */}
              <tr>
                {columns.map(col => (
                  <th key={col.key} className="relative group text-left align-top py-3 px-4 border-b border-[var(--border-color)]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{col.label}</span>
                      <div className="flex items-center gap-1">
                        {/* Sort Indicator */}
                        {sortConfig?.key === col.key && (
                          sortConfig.direction === 'asc' ? <ArrowUp size={14} className="text-purple-400" /> : <ArrowDown size={14} className="text-purple-400" />
                        )}

                        {/* Filter Button */}
                        <button
                          onClick={() => setActiveFilterColumn(activeFilterColumn === col.key ? null : col.key)}
                          className={`p-1 rounded hover:bg-[var(--bg-card-hover)] ${filters[col.key] ? 'text-purple-400' : 'text-gray-400'}`}
                        >
                          <Filter size={14} fill={filters[col.key] ? "currentColor" : "none"} />
                        </button>
                      </div>
                    </div>

                    {!col.isCore && (
                      <button
                        onClick={() => handleDeleteColumn(col.key)}
                        className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity p-0.5"
                        title="Delete Column"
                      >
                        <X size={12} />
                      </button>
                    )}

                    {/* --- EXCEL FILTER DROPDOWN --- */}
                    {activeFilterColumn === col.key && (
                      <div className="absolute z-50 top-full left-0 mt-2 w-56 bg-white dark:bg-gray-800 shadow-xl rounded-lg border border-gray-200 dark:border-gray-700 p-2 text-sm text-[var(--text-primary)]">
                        {/* Sort Actions */}
                        <button
                          onClick={() => handleSort(col.key, 'asc')}
                          className="flex w-full items-center gap-2 px-2 py-1.5 hover:bg-purple-100 dark:hover:bg-purple-900 rounded text-left text-gray-700 dark:text-gray-200"
                        >
                          <ArrowUp size={14} /> Sort A to Z
                        </button>
                        <button
                          onClick={() => handleSort(col.key, 'desc')}
                          className="flex w-full items-center gap-2 px-2 py-1.5 hover:bg-purple-100 dark:hover:bg-purple-900 rounded text-left text-gray-700 dark:text-gray-200"
                        >
                          <ArrowDown size={14} /> Sort Z to A
                        </button>

                        <div className="my-2 border-b border-gray-200 dark:border-gray-700"></div>

                        {/* Search Within Filter */}
                        <div className="px-2 pb-2">
                          <input
                            placeholder="Search..."
                            className="w-full px-2 py-1 text-xs border rounded bg-gray-50 dark:bg-gray-900 dark:border-gray-600 dark:text-gray-200 outline-none focus:border-purple-500"
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>

                        {/* Value List */}
                        <div className="max-h-40 overflow-y-auto px-2 space-y-1">
                          <label className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 p-1 rounded cursor-pointer">
                            <input
                              type="checkbox"
                              checked={!filters[col.key]}
                              onChange={() => clearFilter(col.key)}
                              className="rounded text-purple-600 focus:ring-purple-500"
                            />
                            <span className="truncate">(Select All)</span>
                          </label>
                          {getUniqueValues(col.key).map(val => (
                            <label key={val} className="flex items-center gap-2 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 p-1 rounded cursor-pointer">
                              <input
                                type="checkbox"
                                checked={filters[col.key]?.has(val) || false}
                                onChange={() => handleFilterToggle(col.key, val)}
                                className="rounded text-purple-600 focus:ring-purple-500"
                              />
                              <span className="truncate">{val}</span>
                            </label>
                          ))}
                        </div>

                        <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                          <button
                            onClick={() => setActiveFilterColumn(null)}
                            className="text-xs px-3 py-1 bg-purple-600 text-white rounded hover:bg-purple-700"
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    )}
                  </th>
                ))}
                <th className="py-3 px-4 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {/* Add New Row Input */}
              <tr className="bg-[var(--bg-card-hover)] border-b border-[var(--border-color)]">
                {columns.map(col => (
                  <td key={col.key} className="py-2 px-4">
                    <input
                      type={col.type === 'number' ? 'number' : 'text'}
                      placeholder={`New ${col.label}`}
                      className="bg-transparent border-b border-[var(--border-color)] focus:border-purple-500 outline-none w-full text-sm py-1 text-[var(--text-primary)]"
                      value={newRow[col.key] || ''}
                      onChange={(e) => setNewRow({ ...newRow, [col.key]: e.target.value })}
                    />
                  </td>
                ))}
                <td className="py-2 px-4">
                  <button onClick={handleAddRow} className="text-green-400 hover:text-green-300 p-2"><Plus size={20} /></button>
                </td>
              </tr>

              {/* Data Rows */}
              {processedData.map(row => (
                <tr key={row.id} className="hover:bg-[var(--bg-card-hover)] transition-colors border-b border-[var(--border-color)]">
                  {columns.map(col => (
                    <td key={col.key} className="py-3 px-4">
                      <input
                        type="text"
                        value={row[col.key] || ''}
                        onChange={(e) => handleEditCell(row.id, col.key, e.target.value)}
                        className="bg-transparent border-none w-full text-[var(--text-primary)] focus:text-[var(--text-secondary)] outline-none"
                      />
                    </td>
                  ))}
                  <td className="py-3 px-4">
                    <button onClick={() => handleDeleteRow(row.id)} className="text-red-400 hover:text-red-300 p-2"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))}

              {processedData.length === 0 && (
                <tr>
                  <td colSpan={columns.length + 1} className="text-center py-8 text-[var(--text-secondary)]">
                    No matching records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}


// --- Login Component ---
function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check if remember me was set previously
    const rememberedUser = localStorage.getItem('rememberUser');
    if (rememberedUser) {
      setUsername(rememberedUser);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      if (username === 'Ramyamani' && password === 'Ff2003;') {
        if (rememberMe) {
          localStorage.setItem('rememberUser', username);
        } else {
          localStorage.removeItem('rememberUser');
        }
        onLogin();
      } else {
        setError('Invalid Credentials');
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-main)] text-[var(--text-primary)] p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="glass-panel p-10 rounded-3xl w-full max-w-md shadow-2xl border border-white/5 relative z-10 backdrop-blur-xl bg-slate-900/40"
      >
        <div className="text-center mb-10">
          <div className="mb-6 inline-flex p-4 rounded-full bg-blue-500/10 border border-blue-400/20 shadow-lg shadow-blue-500/20">
            <LayoutDashboard size={32} className="text-blue-400" />
          </div>
          <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300 mb-2 tracking-tight">
            Danish Analytics
          </h2>
          <p className="text-slate-400 text-sm">Secure Access Portal</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Username</label>
            <div className="relative group">
              <input
                className="input-field w-full px-4 py-3.5 bg-slate-950/50 border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all rounded-xl text-slate-200 placeholder-slate-600"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Enter username"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Password</label>
            <div className="relative group">
              <input
                type={showPassword ? "text" : "password"}
                className="input-field w-full px-4 py-3.5 bg-slate-950/50 border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all rounded-xl text-slate-200 placeholder-slate-600 pr-12"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
              />
              <button
                type="button"
                className="absolute right-4 top-3.5 text-slate-500 hover:text-blue-400 transition-colors"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer hover:text-slate-300 transition-colors">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded text-blue-500 focus:ring-blue-500 bg-slate-800 border-slate-700"
              />
              Remember me
            </label>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center font-medium flex items-center justify-center gap-2"
              >
                <X size={14} /> {error}
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full btn-primary py-4 text-lg font-bold shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40 transition-all rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
          >
            {isLoading ? (
              <>
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                Authenticating...
              </>
            ) : "Access Dashboard"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}


// --- Main App ---
function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('isLoggedIn') === 'true';
  });

  const handleLogin = () => {
    localStorage.setItem('isLoggedIn', 'true');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    setIsAuthenticated(false);
  };

  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem('bakingData');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) ? parsed : INITIAL_SALES_DATA;
    } catch {
      return INITIAL_SALES_DATA;
    }
  });

  const [materials, setMaterials] = useState(() => {
    try {
      const saved = localStorage.getItem('rawMaterials');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) ? parsed : INITIAL_RAW_MATERIALS;
    } catch {
      return INITIAL_RAW_MATERIALS;
    }
  });

  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  useEffect(() => { localStorage.setItem('bakingData', JSON.stringify(data)); }, [data]);
  useEffect(() => { localStorage.setItem('rawMaterials', JSON.stringify(materials)); }, [materials]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Router>
      <div className="flex min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] font-sans transition-colors duration-300">
        <Sidebar onLogout={handleLogout} />
        <main className="flex-1 ml-[280px] p-8 relative">
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Dashboard data={data} theme={theme} toggleTheme={toggleTheme} />} />
              <Route path="/data" element={<DataEntry data={data} setData={setData} theme={theme} toggleTheme={toggleTheme} />} />
              <Route path="/raw-materials" element={<RawMaterials materials={materials} setMaterials={setMaterials} theme={theme} toggleTheme={toggleTheme} />} />
              <Route path="/pricing" element={<PricingCalculator materials={materials} setMaterials={setMaterials} data={data} setData={setData} theme={theme} toggleTheme={toggleTheme} />} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </Router>
  );
}

export default App;
