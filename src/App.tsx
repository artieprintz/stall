import React, { useState, useEffect } from 'react';
import { 
  Instagram, 
  Globe, 
  Search, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  Package, 
  CreditCard,
  LogOut,
  X,
  QrCode
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Simple QR Code generator logic (inline)
import qrcode from 'qrcode-generator';

type OrderStatus = 'Preparing' | 'Ready' | 'Delivered';
type PaymentStatus = 'Paid' | 'Unpaid';

interface Order {
  id: number;
  name: string;
  phone: string;
  product: string;
  qty: number;
  price: number;
  total: number;
  payment: PaymentStatus;
  status: OrderStatus;
  date: string;
}

const PRODUCTS = ['Polaroid', 'Poster', 'Photo Strips'];
const ADMIN_PASSWORD = 'admin';

export default function App() {
  const [view, setView] = useState<'customer' | 'admin-login' | 'admin-dashboard'>('customer');
  const [orders, setOrders] = useState<Order[]>([]);
  const [trackPhone, setTrackPhone] = useState('');
  const [foundOrders, setFoundOrders] = useState<Order[] | null>(null);
  
  // Admin Form State
  const [adminPass, setAdminPass] = useState('');
  const [newOrder, setNewOrder] = useState({
    name: '',
    phone: '',
    product: 'Polaroid',
    qty: 1,
    price: 50,
    payment: 'Unpaid' as PaymentStatus,
    status: 'Preparing' as OrderStatus
  });
  
  const [showQR, setShowQR] = useState<string | null>(null);

  // Load orders from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('stall_orders');
    if (saved) {
      setOrders(JSON.parse(saved));
    }
    
    // Check for phone in URL
    const params = new URLSearchParams(window.location.search);
    const phoneParam = params.get('phone');
    if (phoneParam) {
      setTrackPhone(phoneParam);
      handleTrack(phoneParam);
    }
  }, []);

  // Save orders to LocalStorage
  useEffect(() => {
    localStorage.setItem('stall_orders', JSON.stringify(orders));
  }, [orders]);

  const handleTrack = (phone: string = trackPhone) => {
    if (!phone) return;
    const results = orders.filter(o => o.phone === phone);
    setFoundOrders(results.length > 0 ? results : []);
  };

  const handleAdminLogin = () => {
    if (adminPass === ADMIN_PASSWORD) {
      setView('admin-dashboard');
      setAdminPass('');
    } else {
      alert('Incorrect Password');
    }
  };

  const handleAddOrder = () => {
    if (!newOrder.name || !newOrder.phone) {
      alert('Please fill name and phone');
      return;
    }

    const order: Order = {
      ...newOrder,
      id: Date.now(),
      total: newOrder.qty * newOrder.price,
      date: new Date().toLocaleString()
    };

    setOrders([order, ...orders]);
    
    // Generate QR
    const baseUrl = window.location.origin;
    const trackUrl = `${baseUrl}?phone=${order.phone}`;
    const qr = qrcode(4, 'L');
    qr.addData(trackUrl);
    qr.make();
    setShowQR(qr.createDataURL(6));

    // Reset form
    setNewOrder({
      name: '',
      phone: '',
      product: 'Polaroid',
      qty: 1,
      price: 50,
      payment: 'Unpaid',
      status: 'Preparing'
    });
  };

  const handleDeleteOrder = (id: number) => {
    if (confirm('Delete this order?')) {
      setOrders(orders.filter(o => o.id !== id));
    }
  };

  const stats = {
    totalSales: orders.reduce((sum, o) => sum + o.total, 0),
    totalPaid: orders.filter(o => o.payment === 'Paid').reduce((sum, o) => sum + o.total, 0),
    totalUnpaid: orders.filter(o => o.payment === 'Unpaid').reduce((sum, o) => sum + o.total, 0)
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Preparing': return 'bg-orange-100 text-orange-700';
      case 'Ready': return 'bg-green-100 text-green-700';
      case 'Delivered': return 'bg-blue-100 text-blue-700';
      case 'Paid': return 'bg-green-100 text-green-700';
      case 'Unpaid': return 'bg-red-100 text-red-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20">
      {/* Navigation */}
      <nav className="max-w-4xl mx-auto p-6 flex justify-between items-center">
        <h1 className="text-2xl font-black text-indigo-600 tracking-tighter">ARTIEPRINTZ</h1>
        <button 
          onClick={() => setView(view === 'customer' ? 'admin-login' : 'customer')}
          className="text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors uppercase tracking-widest"
        >
          {view === 'customer' ? 'Admin Access' : 'Home'}
        </button>
      </nav>

      <main className="max-w-4xl mx-auto px-4">
        <AnimatePresence mode="wait">
          {view === 'customer' && (
            <motion.div 
              key="customer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-md mx-auto space-y-8"
            >
              <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-slate-200/50 text-center border border-white">
                <h2 className="text-2xl font-bold mb-2">Track Your Order</h2>
                <p className="text-slate-400 text-sm mb-8">Enter your phone number to check your status</p>
                
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5" />
                    <input 
                      type="tel" 
                      placeholder="Phone Number"
                      value={trackPhone}
                      onChange={(e) => setTrackPhone(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 transition-all outline-none font-medium"
                    />
                  </div>
                  <button 
                    onClick={() => handleTrack()}
                    className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    Check Status
                  </button>
                </div>
              </div>

              {foundOrders && (
                <div className="space-y-4">
                  {foundOrders.length === 0 ? (
                    <div className="bg-rose-50 border border-rose-100 rounded-3xl p-8 text-center">
                      <p className="text-rose-600 font-bold">No Order Found</p>
                      <p className="text-xs text-rose-400 mt-1">Please check the number or visit the stall</p>
                    </div>
                  ) : (
                    foundOrders.map(order => (
                      <motion.div 
                        key={order.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-[2rem] p-8 shadow-xl shadow-slate-200/50 border border-white space-y-6"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-xl font-bold">{order.name}</h3>
                            <p className="text-xs text-slate-400 font-medium">{order.date}</p>
                          </div>
                          <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </div>

                        <div className="bg-slate-50 rounded-3xl p-6 space-y-4">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-slate-400 font-medium">Product</span>
                            <span className="font-bold text-slate-700">{order.product}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-slate-400 font-medium">Quantity</span>
                            <span className="font-bold text-slate-700">{order.qty}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-slate-400 font-medium">Price per item</span>
                            <span className="font-bold text-slate-700">₹{order.price}</span>
                          </div>
                          <div className="pt-4 border-t border-slate-200 flex justify-between items-center">
                            <span className="font-black text-slate-900">Total Amount</span>
                            <span className="text-2xl font-black text-indigo-600">₹{order.total}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between px-2">
                          <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">Payment Status</span>
                          <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(order.payment)}`}>
                            {order.payment}
                          </span>
                        </div>

                        <div className="pt-6 border-t border-dashed border-slate-200 text-center">
                          <p className="text-[10px] text-slate-300 font-black uppercase tracking-[0.3em] mb-2">Bill Summary</p>
                          <p className="text-xs text-slate-400 italic">Thank you for your order!</p>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              )}

              {/* Social Links */}
              <div className="grid grid-cols-1 gap-4 pt-8">
                <a 
                  href="https://instagram.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group relative overflow-hidden bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 rounded-[2rem] p-8 text-white shadow-xl shadow-pink-200/50 transition-all hover:scale-[1.02]"
                >
                  <div className="relative z-10 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                        <Instagram className="w-8 h-8" />
                      </div>
                      <div>
                        <p className="text-2xl font-black tracking-tight">Instagram</p>
                        <p className="text-sm font-medium opacity-80">Check out our latest work</p>
                      </div>
                    </div>
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center group-hover:translate-x-2 transition-transform">
                      <Plus className="w-5 h-5 rotate-45" />
                    </div>
                  </div>
                  <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                </a>

                <a 
                  href="https://example.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group relative overflow-hidden bg-indigo-600 rounded-[2rem] p-8 text-white shadow-xl shadow-indigo-200/50 transition-all hover:scale-[1.02]"
                >
                  <div className="relative z-10 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                        <Globe className="w-8 h-8" />
                      </div>
                      <div>
                        <p className="text-2xl font-black tracking-tight">Our Website</p>
                        <p className="text-sm font-medium opacity-80">Browse full collection</p>
                      </div>
                    </div>
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center group-hover:translate-x-2 transition-transform">
                      <Plus className="w-5 h-5 rotate-45" />
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
                </a>
              </div>
            </motion.div>
          )}

          {view === 'admin-login' && (
            <motion.div 
              key="admin-login"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md mx-auto"
            >
              <div className="bg-white rounded-[2rem] p-8 shadow-xl shadow-slate-200/50 text-center border border-white">
                <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <CreditCard className="w-8 h-8 text-slate-400" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Admin Access</h2>
                <p className="text-slate-400 text-sm mb-8">Enter password to manage stall orders</p>
                
                <div className="space-y-4">
                  <input 
                    type="password" 
                    placeholder="Password"
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAdminLogin()}
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 transition-all outline-none font-medium"
                  />
                  <button 
                    onClick={handleAdminLogin}
                    className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold shadow-lg shadow-slate-200 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    Login
                  </button>
                  <button 
                    onClick={() => setView('customer')}
                    className="text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    Back to Home
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {view === 'admin-dashboard' && (
            <motion.div 
              key="admin-dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-3xl font-black tracking-tight">Dashboard</h2>
                <button 
                  onClick={() => setView('customer')}
                  className="flex items-center gap-2 text-sm font-bold text-rose-500 hover:text-rose-600 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-3xl p-8 border border-white shadow-sm">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Sales</p>
                  <p className="text-3xl font-black text-indigo-600">₹{stats.totalSales}</p>
                </div>
                <div className="bg-white rounded-3xl p-8 border border-white shadow-sm">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Paid</p>
                  <p className="text-3xl font-black text-emerald-500">₹{stats.totalPaid}</p>
                </div>
                <div className="bg-white rounded-3xl p-8 border border-white shadow-sm">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Unpaid</p>
                  <p className="text-3xl font-black text-rose-500">₹{stats.totalUnpaid}</p>
                </div>
              </div>

              {/* Add Order Form */}
              <div className="bg-white rounded-[2.5rem] p-10 border border-white shadow-xl shadow-slate-200/30">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                    <Plus className="w-5 h-5 text-indigo-600" />
                  </div>
                  <h3 className="text-xl font-bold">New Order</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Customer Name</label>
                    <input 
                      type="text" 
                      value={newOrder.name}
                      onChange={(e) => setNewOrder({...newOrder, name: e.target.value})}
                      className="w-full px-6 py-3.5 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                    <input 
                      type="tel" 
                      value={newOrder.phone}
                      onChange={(e) => setNewOrder({...newOrder, phone: e.target.value})}
                      className="w-full px-6 py-3.5 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Product</label>
                    <select 
                      value={newOrder.product}
                      onChange={(e) => setNewOrder({...newOrder, product: e.target.value})}
                      className="w-full px-6 py-3.5 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 outline-none font-medium appearance-none"
                    >
                      {PRODUCTS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Qty</label>
                      <input 
                        type="number" 
                        value={newOrder.qty}
                        onChange={(e) => setNewOrder({...newOrder, qty: parseInt(e.target.value) || 0})}
                        className="w-full px-6 py-3.5 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Price (₹)</label>
                      <input 
                        type="number" 
                        value={newOrder.price}
                        onChange={(e) => setNewOrder({...newOrder, price: parseInt(e.target.value) || 0})}
                        className="w-full px-6 py-3.5 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 outline-none font-medium"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Payment</label>
                    <select 
                      value={newOrder.payment}
                      onChange={(e) => setNewOrder({...newOrder, payment: e.target.value as PaymentStatus})}
                      className="w-full px-6 py-3.5 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 outline-none font-medium appearance-none"
                    >
                      <option value="Unpaid">Unpaid</option>
                      <option value="Paid">Paid</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Status</label>
                    <select 
                      value={newOrder.status}
                      onChange={(e) => setNewOrder({...newOrder, status: e.target.value as OrderStatus})}
                      className="w-full px-6 py-3.5 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-500 outline-none font-medium appearance-none"
                    >
                      <option value="Preparing">Preparing</option>
                      <option value="Ready">Ready</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>
                </div>
                
                <div className="mt-10 flex items-center justify-between bg-indigo-50 rounded-3xl p-6">
                  <div>
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Total Calculation</p>
                    <p className="text-2xl font-black text-indigo-600">₹{newOrder.qty * newOrder.price}</p>
                  </div>
                  <button 
                    onClick={handleAddOrder}
                    className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
                  >
                    <QrCode className="w-5 h-5" />
                    Place Order & QR
                  </button>
                </div>
              </div>

              {/* Orders Table */}
              <div className="bg-white rounded-[2.5rem] overflow-hidden border border-white shadow-sm">
                <div className="px-10 py-8 border-b border-slate-50 flex justify-between items-center">
                  <h3 className="text-xl font-bold">Recent Orders</h3>
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{orders.length} Total</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <tr>
                        <th className="px-10 py-5">Customer</th>
                        <th className="px-10 py-5">Product</th>
                        <th className="px-10 py-5">Total</th>
                        <th className="px-10 py-5">Payment</th>
                        <th className="px-10 py-5">Status</th>
                        <th className="px-10 py-5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {orders.map(o => (
                        <tr key={o.id} className="group hover:bg-slate-50/50 transition-colors">
                          <td className="px-10 py-6">
                            <div className="font-bold text-slate-900">{o.name}</div>
                            <div className="text-xs text-slate-400 font-medium">{o.phone}</div>
                          </td>
                          <td className="px-10 py-6">
                            <div className="text-sm font-bold text-slate-700">{o.product}</div>
                            <div className="text-[10px] text-slate-400 font-black uppercase">Qty: {o.qty}</div>
                          </td>
                          <td className="px-10 py-6 font-black text-indigo-600">₹{o.total}</td>
                          <td className="px-10 py-6">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${getStatusColor(o.payment)}`}>
                              {o.payment}
                            </span>
                          </td>
                          <td className="px-10 py-6">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${getStatusColor(o.status)}`}>
                              {o.status}
                            </span>
                          </td>
                          <td className="px-10 py-6 text-right">
                            <button 
                              onClick={() => handleDeleteOrder(o.id)}
                              className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* QR Modal */}
      <AnimatePresence>
        {showQR && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center z-50 p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-[3rem] p-10 max-w-sm w-full text-center shadow-2xl"
            >
              <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              </div>
              <h3 className="text-2xl font-black mb-2">Order Confirmed!</h3>
              <p className="text-slate-400 text-sm mb-8">Customer can scan this QR to track their order status anytime.</p>
              
              <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 mb-8 flex justify-center">
                <img src={showQR} alt="QR Code" className="w-48 h-48 rounded-xl" />
              </div>
              
              <button 
                onClick={() => setShowQR(null)}
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold shadow-xl shadow-slate-200 transition-all active:scale-95"
              >
                Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Branding */}
      <footer className="fixed bottom-0 left-0 right-0 p-6 pointer-events-none">
        <div className="max-w-4xl mx-auto flex justify-center">
          <div className="bg-white/80 backdrop-blur-md px-6 py-2 rounded-full border border-white shadow-sm pointer-events-auto">
            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">ARTIEPRINTZ v1.0</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
