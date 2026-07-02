import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { 
  Utensils, Coffee, Beer, IceCream, ShoppingCart, 
  Plus, Minus, Check, Clock, Shield, LogIn, 
  UserPlus, HelpCircle, DollarSign, TrendingUp, 
  Trash2, PlusCircle, Globe 
} from 'lucide-react';

// --- SUPABASE CLIENT INITIALIZATION (እውነተኛ ቁልፎችህ ተተክተዋል) ---
const SUPABASE_URL = "https://loakmxenkegxlusahfoo.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxvYWtteGVua2VneGx1c2FoZm9vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI4NTE5NjQsImV4cCI6MjA5ODQyNzk2NH0.4PRvUWO8cxdTXdSZ2Cgtamfo2I_VZ7BxAVVHu-7BIUY";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// --- TRANSLATIONS DICTIONARY ---
const translations = {
  EN: {
    title: "Sofi Restaurant",
    subtitle: "FRESH. FAST. HOME-STYLE.",
    customer: "Customer",
    kitchen: "Kitchen & Bar",
    admin: "Admin",
    table: "Table 3",
    scanned: "Scanned from table QR code",
    search: "Search menu...",
    food: "Foods",
    cold_drink: "Cold Drinks",
    hot_drink: "Hot Beverages",
    dessert: "Desserts",
    add_to_cart: "Add to Cart",
    cart: "Cart",
    order_now: "Order Now",
    total: "Total",
    currency: "Birr",
    new: "New",
    preparing: "Preparing",
    ready: "Ready",
    paid: "Paid",
    revenue: "Revenue",
    expenses: "Expenses",
    profit: "Net Profit",
    add_item: "Add Menu Item",
    add_expense: "Log Expense",
    delete: "Delete",
    login: "Log In",
    signup: "Sign Up",
    forgot: "Forgot Password",
    email: "Email Address",
    password: "Password",
    name: "Full Name",
    reset_link: "Send Reset Link",
    no_items: "No items in cart",
    stock: "In Stock",
    out_of_stock: "Out of Stock"
  },
  AM: {
    title: "ሶፊ ሬስቶራንት",
    subtitle: "ትኩስ። ፈጣን። የቤት ውስጥ ጣዕም፡፡",
    customer: "ደንበኛ",
    kitchen: "ኩሽና እና ባር",
    admin: "አስተዳዳሪ",
    table: "ጠረጴዛ 3",
    scanned: "ከጠረጴዛ QR ኮድ የተነበበ",
    search: "ሜኑ ፈልግ...",
    food: "ምግብ",
    cold_drink: "መጠጥ",
    hot_drink: "ትኩስ ነገሮች",
    dessert: "ጣፋጮች",
    add_to_cart: "ወደ ጋሪ ጨምር",
    cart: "ጋሪ",
    order_now: "አሁን እዘዝ",
    total: "ጠቅላላ",
    currency: "ብር",
    new: "አዲስ",
    preparing: "በመስራት ላይ",
    ready: "የደረሰ",
    paid: "የተከፈለ",
    revenue: "ገቢ",
    expenses: "ወጪ",
    profit: "የተጣራ ትርፍ",
    add_item: "አዲስ ሜኑ ጨምር",
    add_expense: "ወጪ መዝግብ",
    delete: "አጥፋ",
    login: "ግባ",
    signup: "ተመዝገብ",
    forgot: "የይለፍ ቃል ረሳሁ",
    email: "ኢሜይል አድራሻ",
    password: "የይለፍ ቃል",
    name: "ሙሉ ስም",
    reset_link: "ማስተካከያ ሊንክ ላክ",
    no_items: "በጋሪው ውስጥ ምንም እቃ የለም",
    stock: "አለ",
    out_of_stock: "አልቋል"
  }
};

export default function App() {
  const [lang, setLang] = useState<'EN' | 'AM'>('AM');
  const [activeRole, setActiveRole] = useState<'customer' | 'kitchen' | 'admin'>('customer');
  
  // App States
  const t = translations[lang];
  const [menu, setMenu] = useState<any[]>([]);
  const [cart, setCart] = useState<{ [key: string]: number }>({});
  const [orders, setOrders] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [category, setCategory] = useState<string>('food');

  // Admin Auth States
  const [authView, setAuthView] = useState<'login' | 'signup' | 'forgot' | 'dashboard'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');

  // Admin Forms States
  const [newItem, setNewItem] = useState({ name_en: '', name_am: '', price: '', category: 'food' });
  const [newExpense, setNewExpense] = useState({ title_en: '', title_am: '', amount: '' });

  // --- FETCH DATA FROM SUPABASE ---
  useEffect(() => {
    fetchMenu();
    fetchOrders();
    fetchExpenses();

    // Setup Realtime Subscription for Live Table Updates
    const orderChannel = supabase
      .channel('public:orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(orderChannel);
    };
  }, []);

  const fetchMenu = async () => {
    const { data } = await supabase.from('menu_items').select('*');
    if (data) setMenu(data);
  };

  const fetchOrders = async () => {
    const { data } = await supabase.from('orders').select('*, order_items(*, menu_items(*))').order('created_at', { ascending: false });
    if (data) setOrders(data);
  };

  const fetchExpenses = async () => {
    const { data } = await supabase.from('expenses').select('*');
    if (data) setExpenses(data);
  };

  // --- CUSTOMER ACTIONS ---
  const addToCart = (id: string) => {
    setCart(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => {
      const updated = { ...prev };
      if (updated[id] > 1) updated[id]--;
      else delete updated[id];
      return updated;
    });
  };

  const submitOrder = async () => {
    const totalPrice = Object.keys(cart).reduce((sum, id) => {
      const item = menu.find(m => m.id.toString() === id);
      return sum + (item ? item.price * cart[id] : 0);
    }, 0);

    // 1. Insert into orders table
    const { data: orderData, error } = await supabase
      .from('orders')
      .insert([{ table_number: 3, status: 'New', total_price: totalPrice }])
      .select()
      .single();

    if (error) return alert("Order failed: " + error.message);

    // 2. Insert into order_items table
    const orderItemsPayload = Object.keys(cart).map(id => ({
      order_id: orderData.id,
      item_id: parseInt(id),
      quantity: cart[id]
    }));

    await supabase.from('order_items').insert(orderItemsPayload);
    setCart({});
    alert(lang === 'AM' ? "ትዕዛዝዎ በተሳካ ሁኔታ ተልኳል!" : "Order placed successfully!");
    fetchOrders();
  };

  // --- KITCHEN ACTIONS ---
  const updateOrderStatus = async (orderId: number, nextStatus: string) => {
    await supabase.from('orders').update({ status: nextStatus }).eq('id', orderId);
    fetchOrders();
  };

  // --- ADMIN ACTIONS (CRUD) ---
  const handleAddMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name_en || !newItem.name_am || !newItem.price) return;
    await supabase.from('menu_items').insert([{
      name_en: newItem.name_en,
      name_am: newItem.name_am,
      price: parseFloat(newItem.price),
      category: newItem.category,
      is_available: true
    }]);
    setNewItem({ name_en: '', name_am: '', price: '', category: 'food' });
    fetchMenu();
  };

  const handleDeleteMenuItem = async (id: number) => {
    await supabase.from('menu_items').delete().eq('id', id);
    fetchMenu();
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpense.title_en || !newExpense.title_am || !newExpense.amount) return;
    await supabase.from('expenses').insert([{
      title_en: newExpense.title_en,
      title_am: newExpense.title_am,
      amount: parseFloat(newExpense.amount)
    }]);
    setNewExpense({ title_en: '', title_am: '', amount: '' });
    fetchExpenses();
  };

  // Financial Calculations
  const totalRevenue = orders.filter(o => o.status === 'Paid').reduce((sum, o) => sum + o.total_price, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfit = totalRevenue - totalExpenses;

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-12">
      {/* GLOBAL TOP NAVIGATION */}
      <header className="bg-slate-900 text-white sticky top-0 z-50 shadow-md px-4 py-3 flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-amber-500">{t.title}</h1>
            <p className="text-xs text-gray-400 tracking-wider">{t.subtitle}</p>
          </div>
          <button 
            onClick={() => setLang(lang === 'EN' ? 'AM' : 'EN')} 
            className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-full text-xs font-semibold border border-slate-700 transition"
          >
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            {lang === 'EN' ? 'አማርኛ' : 'English'}
          </button>
        </div>

        {/* ROLE SIMULATOR BAR */}
        <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-lg text-xs mt-1">
          <button 
            onClick={() => setActiveRole('customer')} 
            className={`py-2 px-1 rounded-md text-center font-medium transition ${activeRole === 'customer' ? 'bg-amber-500 text-slate-950 shadow' : 'text-gray-400 hover:text-white'}`}
          >
            {t.customer}
          </button>
          <button 
            onClick={() => setActiveRole('kitchen')} 
            className={`py-2 px-1 rounded-md text-center font-medium transition ${activeRole === 'kitchen' ? 'bg-amber-500 text-slate-950 shadow' : 'text-gray-400 hover:text-white'}`}
          >
            {t.kitchen}
          </button>
          <button 
            onClick={() => setActiveRole('admin')} 
            className={`py-2 px-1 rounded-md text-center font-medium transition ${activeRole === 'admin' ? 'bg-amber-500 text-slate-950 shadow' : 'text-gray-400 hover:text-white'}`}
          >
            {t.admin}
          </button>
        </div>
      </header>

      {/* --- 1. CUSTOMER VIEW --- */}
      {activeRole === 'customer' && (
        <main className="max-w-md mx-auto px-4 pt-4">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-4 flex items-center gap-4">
            <div className="bg-amber-100 p-3 rounded-xl text-amber-600">
              <Utensils className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-lg">{t.table}</h2>
              <p className="text-xs text-gray-500">{t.scanned}</p>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-none">
            {['food', 'cold_drink', 'hot_drink', 'dessert'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full whitespace-nowrap text-xs font-semibold transition ${category === cat ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200'}`}
              >
                {t[cat as keyof typeof t]}
              </button>
            ))}
          </div>

          {/* Menu Items */}
          <div className="space-y-3">
            {menu.filter(m => m.category === category).map(item => (
              <div key={item.id} className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm flex justify-between items-center">
                <div className="flex-1 pr-3">
                  <h3 className="font-bold text-sm text-gray-900">{lang === 'EN' ? item.name_en : item.name_am}</h3>
                  <p className="text-amber-600 font-bold text-xs mt-1">{item.price} {t.currency}</p>
                </div>
                <div>
                  {cart[item.id] ? (
                    <div className="flex items-center gap-2 bg-amber-500 text-slate-950 px-2 py-1 rounded-lg font-bold text-xs">
                      <button onClick={() => removeFromCart(item.id.toString())}><Minus className="w-3.5 h-3.5" /></button>
                      <span className="w-4 text-center">{cart[item.id]}</span>
                      <button onClick={() => addToCart(item.id.toString())}><Plus className="w-3.5 h-3.5" /></button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => addToCart(item.id.toString())}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold text-xs px-3 py-1.5 rounded-lg transition"
                    >
                      {t.add_to_cart}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Floating Cart Button */}
          {Object.keys(cart).length > 0 && (
            <div className="fixed bottom-4 left-4 right-4 max-w-md mx-auto bg-slate-900 text-white p-4 rounded-xl shadow-xl flex justify-between items-center z-40">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-amber-400" />
                <span className="text-xs font-bold bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
                  {Object.values(cart).reduce((a, b) => a + b, 0)}
                </span>
              </div>
              <button onClick={submitOrder} className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs px-4 py-2 rounded-lg transition">
                {t.order_now}
              </button>
            </div>
          )}
        </main>
      )}

      {/* --- 2. KITCHEN INTERFACE --- */}
      {activeRole === 'kitchen' && (
        <main className="px-4 pt-4 max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-4">
            {['New', 'Preparing', 'Ready'].map((colStatus) => (
              <div key={colStatus} className="bg-gray-100 p-3 rounded-xl min-h-[400px]">
                <h2 className="font-bold text-sm uppercase text-gray-600 mb-3 flex items-center justify-between">
                  <span>{colStatus === 'New' ? t.new : colStatus === 'Preparing' ? t.preparing : t.ready}</span>
                  <span className="bg-gray-300 text-gray-700 px-2 py-0.5 rounded-full text-xs">
                    {orders.filter(o => o.status === colStatus).length}
                  </span>
                </h2>
                
                <div className="space-y-3">
                  {orders.filter(o => o.status === colStatus).map(order => (
                    <div key={order.id} className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 text-xs">
                      <div className="flex justify-between font-bold mb-2 text-slate-700">
                        <span>{t.table} (ID: #{order.id})</span>
                        <span className="text-gray-400">{new Date(order.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                      <div className="border-b border-gray-100 pb-2 mb-2 space-y-1">
                        {order.order_items?.map((oi: any) => (
                          <div key={oi.id} className="flex justify-between">
                            <span className="font-medium">{lang === 'EN' ? oi.menu_items?.name_en : oi.menu_items?.name_am}</span>
                            <span className="font-bold text-amber-600">x{oi.quantity}</span>
                          </div>
                        ))}
                      </div>
                      
                      {colStatus === 'New' && (
                        <button onClick={() => updateOrderStatus(order.id, 'Preparing')} className="w-full bg-slate-900 text-white py-1.5 rounded font-bold hover:bg-slate-800 transition">
                          {lang === 'EN' ? "Start Cooking" : "መስራት ጀምር"}
                        </button>
                      )}
                      {colStatus === 'Preparing' && (
                        <button onClick={() => updateOrderStatus(order.id, 'Ready')} className="w-full bg-amber-500 text-slate-950 py-1.5 rounded font-bold hover:bg-amber-600 transition">
                          {lang === 'EN' ? "Mark as Ready" : "ደረሰ በል"}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* --- 3. ADMIN & CASHIER INTERFACE --- */}
      {activeRole === 'admin' && (
        <main className="max-w-md mx-auto px-4 pt-4">
          {authView === 'login' && (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-center mb-4">{t.login}</h2>
              <div className="space-y-3">
                <input type="email" placeholder={t.email} className="w-full p-2.5 text-xs border rounded-lg" value={email} onChange={e => setEmail(e.target.value)} />
                <input type="password" placeholder={t.password} className="w-full p-2.5 text-xs border rounded-lg" value={password} onChange={e => setPassword(e.target.value)} />
                <button onClick={() => setAuthView('dashboard')} className="w-full bg-slate-900 text-white py-2.5 rounded-lg font-bold text-xs">{t.login}</button>
                <div className="flex justify-between text-[11px] text-amber-600 pt-2 font-medium">
                  <button onClick={() => setAuthView('signup')}>{t.signup}</button>
                  <button onClick={() => setAuthView('forgot')}>{t.forgot}</button>
                </div>
              </div>
            </div>
          )}

          {authView === 'signup' && (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-center mb-4">{t.signup}</h2>
              <div className="space-y-3">
                <input type="text" placeholder={t.name} className="w-full p-2.5 text-xs border rounded-lg" value={fullName} onChange={e => setFullName(e.target.value)} />
                <input type="email" placeholder={t.email} className="w-full p-2.5 text-xs border rounded-lg" value={email} onChange={e => setEmail(e.target.value)} />
                <input type="password" placeholder={t.password} className="w-full p-2.5 text-xs border rounded-lg" value={password} onChange={e => setPassword(e.target.value)} />
                <button onClick={() => setAuthView('dashboard')} className="w-full bg-slate-900 text-white py-2.5 rounded-lg font-bold text-xs">{t.signup}</button>
                <button onClick={() => setAuthView('login')} className="w-full text-xs text-gray-500 pt-2 font-medium">{lang === 'EN' ? "Back to Login" : "ወደ መግቢያ ተመለስ"}</button>
              </div>
            </div>
          )}

          {authView === 'forgot' && (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-center mb-4">{t.forgot}</h2>
              <div className="space-y-3">
                <input type="email" placeholder={t.email} className="w-full p-2.5 text-xs border rounded-lg" value={email} onChange={e => setEmail(e.target.value)} />
                <button onClick={() => alert('Reset link sent!')} className="w-full bg-slate-900 text-white py-2.5 rounded-lg font-bold text-xs">{t.reset_link}</button>
                <button onClick={() => setAuthView('login')} className="w-full text-xs text-gray-500 pt-2 font-medium">{lang === 'EN' ? "Back to Login" : "ወደ መግቢያ ተመለስ"}</button>
              </div>
            </div>
          )}

          {authView === 'dashboard' && (
            <div className="space-y-6">
              {/* Financial Metrics */}
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-white p-3 rounded-xl border text-center shadow-sm">
                  <p className="text-[10px] text-gray-500 font-bold uppercase">{t.revenue}</p>
                  <p className="text-xs font-black text-emerald-600 mt-1">{totalRevenue} ብር</p>
                </div>
                <div className="bg-white p-3 rounded-xl border text-center shadow-sm">
                  <p className="text-[10px] text-gray-500 font-bold uppercase">{t.expenses}</p>
                  <p className="text-xs font-black text-rose-600 mt-1">{totalExpenses} ብር</p>
                </div>
                <div className="bg-white p-3 rounded-xl border text-center shadow-sm">
                  <p className="text-[10px] text-gray-500 font-bold uppercase">{t.profit}</p>
                  <p className="text-xs font-black text-blue-600 mt-1">{netProfit} ብር</p>
                </div>
              </div>

              {/* Cashier Billing */}
              <div className="bg-white p-4 rounded-xl border shadow-sm">
                <h3 className="font-bold text-xs text-gray-700 uppercase mb-3 border-b pb-1.5">{lang === 'EN' ? "Cashier Ready Orders" : "የካሸር ክፍያ መሰብሰቢያ"}</h3>
                <div className="space-y-2">
                  {orders.filter(o => o.status === 'Ready').map(order => (
                    <div key={order.id} className="flex justify-between items-center text-xs p-2 bg-gray-50 rounded border">
                      <div>
                        <span className="font-bold block text-slate-800">{t.table} (#{order.id})</span>
                        <span className="text-amber-600 font-bold">{order.total_price} {t.currency}</span>
                      </div>
                      <button onClick={() => updateOrderStatus(order.id, 'Paid')} className="bg-emerald-600 text-white px-3 py-1.5 rounded font-bold text-[11px] hover:bg-emerald-700 transition">
                        {lang === 'EN' ? "Collect Cash" : "ክፍያ ተቀበል"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Menu Add/Delete CRUD */}
              <div className="bg-white p-4 rounded-xl border shadow-sm space-y-4">
                <h3 className="font-bold text-xs text-gray-700 uppercase border-b pb-1.5">{t.add_item}</h3>
                <form onSubmit={handleAddMenuItem} className="space-y-2">
                  <input type="text" placeholder="Name (English)" className="w-full p-2 text-xs border rounded" value={newItem.name_en} onChange={e => setNewItem({...newItem, name_en: e.target.value})} />
                  <input type="text" placeholder="ስም (አማርኛ)" className="w-full p-2 text-xs border rounded" value={newItem.name_am} onChange={e => setNewItem({...newItem, name_am: e.target.value})} />
                  <input type="number" placeholder="Price / ዋጋ" className="w-full p-2 text-xs border rounded" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} />
                  <select className="w-full p-2 text-xs border rounded bg-white" value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})}>
                    <option value="food">{t.food}</option>
                    <option value="cold_drink">{t.cold_drink}</option>
                    <option value="hot_drink">{t.hot_drink}</option>
                    <option value="dessert">{t.dessert}</option>
                  </select>
                  <button type="submit" className="w-full bg-slate-900 text-white py-2 rounded text-xs font-bold hover:bg-slate-800 transition">{t.add_item}</button>
                </form>

                <div className="pt-2 max-h-48 overflow-y-auto space-y-2 border-t">
                  {menu.map(item => (
                    <div key={item.id} className="flex justify-between items-center text-xs p-2 bg-slate-50 rounded">
                      <span>{lang === 'EN' ? item.name_en : item.name_am} - <strong className="text-amber-600">{item.price}B</strong></span>
                      <button onClick={() => handleDeleteMenuItem(item.id)} className="text-rose-600 hover:text-rose-800"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Expense Tracker */}
              <div className="bg-white p-4 rounded-xl border shadow-sm space-y-3">
                <h3 className="font-bold text-xs text-gray-700 uppercase border-b pb-1.5">{t.add_expense}</h3>
                <form onSubmit={handleAddExpense} className="space-y-2">
                  <input type="text" placeholder="Expense Title (EN)" className="w-full p-2 text-xs border rounded" value={newExpense.title_en} onChange={e => setNewExpense({...newExpense, title_en: e.target.value})} />
                  <input type="text" placeholder="የወጪው ርዕስ (አማርኛ)" className="w-full p-2 text-xs border rounded" value={newExpense.title_am} onChange={e => setNewExpense({...newExpense, title_am: e.target.value})} />
                  <input type="number" placeholder="Amount / የገንዘብ መጠን" className="w-full p-2 text-xs border rounded" value={newExpense.amount} onChange={e => setNewExpense({...newExpense, amount: e.target.value})} />
                  <button type="submit" className="w-full bg-slate-900 text-white py-2 rounded text-xs font-bold hover:bg-slate-800 transition">{t.add_expense}</button>
                </form>
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  );
}
