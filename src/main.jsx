import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Search, ShoppingBag, Plus, Minus, X, ArrowRight, Clock3, CheckCircle2,
  ChefHat, Utensils, LayoutDashboard, PackageCheck, Trash2, Pencil, LogOut,
  Sparkles, ClipboardList, ChevronRight, Menu as MenuIcon, CircleUserRound
} from 'lucide-react';
import './styles.css';

const initialMenu = [
  { id: 1, name: 'Nasi Ayam Geprek', category: 'Makanan', price: 12000, emoji: '🍗', description: 'Ayam crispy, sambal geprek, nasi hangat.', tag: 'Best seller', available: true },
  { id: 2, name: 'Nasi Goreng Spesial', category: 'Makanan', price: 14000, emoji: '🍳', description: 'Nasi goreng dengan telur dan topping pilihan.', tag: 'Favorit', available: true },
  { id: 3, name: 'Mie Goreng', category: 'Makanan', price: 10000, emoji: '🍜', description: 'Mie goreng gurih dengan sayuran.', tag: '', available: true },
  { id: 4, name: 'Chicken Katsu', category: 'Makanan', price: 15000, emoji: '🍱', description: 'Ayam katsu renyah dengan saus khas.', tag: 'Baru', available: true },
  { id: 5, name: 'Roti Bakar Cokelat', category: 'Snack', price: 8000, emoji: '🍞', description: 'Roti panggang dengan cokelat lumer.', tag: '', available: true },
  { id: 6, name: 'Kentang Goreng', category: 'Snack', price: 9000, emoji: '🍟', description: 'Kentang goreng renyah dan gurih.', tag: '', available: true },
  { id: 7, name: 'Es Teh Manis', category: 'Minuman', price: 4000, emoji: '🧋', description: 'Teh segar dengan es batu.', tag: 'Hemat', available: true },
  { id: 8, name: 'Jus Alpukat', category: 'Minuman', price: 9000, emoji: '🥑', description: 'Jus alpukat creamy dan menyegarkan.', tag: '', available: true },
  { id: 9, name: 'Air Mineral', category: 'Minuman', price: 3000, emoji: '💧', description: 'Air mineral kemasan.', tag: '', available: true }
];

const money = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
const read = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

function App() {
  const [menu, setMenu] = useState(() => read('kk-menu', initialMenu));
  const [orders, setOrders] = useState(() => read('kk-orders', []));
  const [cart, setCart] = useState({});
  const [category, setCategory] = useState('Semua');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState('home');
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [toast, setToast] = useState('');
  const [admin, setAdmin] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', category: 'Makanan', price: '', emoji: '🍽️', description: '' });
  const [customer, setCustomer] = useState({ name: '', className: '', note: '' });

  useEffect(() => write('kk-menu', menu), [menu]);
  useEffect(() => write('kk-orders', orders), [orders]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const cartItems = useMemo(() => Object.entries(cart).map(([id, qty]) => {
    const item = menu.find(m => m.id === Number(id));
    return item ? { ...item, qty } : null;
  }).filter(Boolean), [cart, menu]);
  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const visibleMenu = menu.filter(item => item.available && (category === 'Semua' || item.category === category) &&
    `${item.name} ${item.description}`.toLowerCase().includes(search.toLowerCase()));

  const notify = message => setToast(message);
  const add = id => setCart(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  const changeQty = (id, amount) => setCart(prev => {
    const next = { ...prev, [id]: (prev[id] || 0) + amount };
    if (next[id] <= 0) delete next[id];
    return next;
  });

  const submitOrder = e => {
    e.preventDefault();
    if (!customer.name.trim() || !customer.className.trim()) return notify('Nama dan kelas wajib diisi.');
    if (!cartItems.length) return notify('Keranjang masih kosong.');
    const order = {
      id: `KK${Date.now().toString().slice(-7)}`,
      customer: customer.name.trim(),
      className: customer.className.trim(),
      note: customer.note.trim(),
      items: cartItems.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
      total: subtotal,
      status: 'Menunggu',
      createdAt: new Date().toISOString()
    };
    setOrders(prev => [order, ...prev]);
    setLastOrder(order);
    setCart({});
    setCheckoutOpen(false);
    setCartOpen(false);
    setCustomer({ name: '', className: '', note: '' });
    setPage('track');
    notify('Pesanan berhasil dibuat!');
  };

  const updateStatus = (id, status) => {
    setOrders(prev => prev.map(order => order.id === id ? { ...order, status } : order));
    notify('Status pesanan diperbarui.');
  };
  const removeOrder = id => {
    setOrders(prev => prev.filter(order => order.id !== id));
    notify('Pesanan dihapus.');
  };
  const openAdmin = () => {
    if (admin) { setPage('admin'); return; }
    setLoginOpen(true);
  };
  const login = e => {
    e.preventDefault();
    if (pin === '1234') { setAdmin(true); setLoginOpen(false); setPin(''); setPage('admin'); }
    else notify('PIN salah. Coba lagi.');
  };
  const saveMenu = e => {
    e.preventDefault();
    if (!form.name.trim() || !form.price || Number(form.price) <= 0) return notify('Isi nama dan harga menu dengan benar.');
    if (editing) setMenu(prev => prev.map(item => item.id === editing ? { ...item, ...form, price: Number(form.price) } : item));
    else setMenu(prev => [...prev, { ...form, id: Date.now(), price: Number(form.price), available: true, tag: '' }]);
    setEditing(null);
    setForm({ name: '', category: 'Makanan', price: '', emoji: '🍽️', description: '' });
    notify('Menu berhasil disimpan.');
  };
  const editMenu = item => {
    setEditing(item.id);
    setForm({ name: item.name, category: item.category, price: String(item.price), emoji: item.emoji, description: item.description });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" onClick={e => { e.preventDefault(); setPage('home'); }}>
        <span className="brand-mark"><Utensils size={21}/></span>
        <span>Kantin<span className="brand-accent">Ku.</span><small>ORDER • PICK UP • ENJOY</small></span>
      </a>
      <nav className="desktop-nav">
        <button className={page === 'home' ? 'nav-link active' : 'nav-link'} onClick={() => setPage('home')}>Menu</button>
        <button className={page === 'track' ? 'nav-link active' : 'nav-link'} onClick={() => setPage('track')}>Pesanan saya</button>
        {admin && <button className={page === 'admin' ? 'nav-link active' : 'nav-link'} onClick={() => setPage('admin')}>Dashboard</button>}
      </nav>
      <div className="header-actions">
        <button className="admin-entry" onClick={openAdmin}><LayoutDashboard size={16}/><span>{admin ? 'Dashboard' : 'Mode pengelola'}</span></button>
        <button className="cart-button" onClick={() => setCartOpen(true)} aria-label="Buka keranjang"><ShoppingBag size={19}/><span>Keranjang</span>{totalQty > 0 && <b>{totalQty}</b>}</button>
      </div>
    </header>

    {page === 'home' && <>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={14}/> ISTIRAHAT JADI LEBIH PRAKTIS</div>
            <h1>Lapar? Pesan dulu.<br/><em>Nggak perlu antre.</em></h1>
            <p>Pilih menu favoritmu, pesan dari kelas, lalu ambil saat jam istirahat. Gampang, cepat, kenyang.</p>
            <button className="primary-button" onClick={() => document.getElementById('menu-section')?.scrollIntoView({ behavior: 'smooth' })}>Lihat menu <ArrowRight size={17}/></button>
            <div className="hero-proof"><span><CheckCircle2 size={15}/> Pesan dalam hitungan menit</span><span><Clock3 size={15}/> Ambil saat istirahat</span></div>
          </div>
          <div className="hero-art">
            <div className="art-glow"></div>
            <div className="food-card"><span className="food-emoji">🍛</span><div><strong>Lunch mood</strong><small>Freshly made for you</small></div><span className="food-spark">✦</span></div>
            <div className="floating-note note-one">⚡ Praktis & cepat</div>
            <div className="floating-note note-two">♡ Menu favoritmu</div>
            <div className="hero-orbit orbit-one"></div><div className="hero-orbit orbit-two"></div>
          </div>
          <div className="hero-bottom">GOOD FOOD. GOOD MOOD. <span>✳</span></div>
        </section>

        <section className="benefit-strip">
          <div><span className="benefit-icon">🛒</span><span><b>Pilih makanan</b><small>Menu lengkap dalam satu tempat</small></span></div>
          <div><span className="benefit-icon">📲</span><span><b>Pesan online</b><small>Tanpa harus ikut antre</small></span></div>
          <div><span className="benefit-icon">🥡</span><span><b>Tinggal ambil</b><small>Ambil pesanan di kantin</small></span></div>
        </section>

        <section className="menu-section section-wrap" id="menu-section">
          <div className="section-heading"><div><div className="eyebrow dark">PILIHAN HARI INI</div><h2>Menu kantin<span>.</span></h2><p>Temukan makanan yang bikin istirahatmu makin seru.</p></div><div className="menu-count">{visibleMenu.length} menu tersedia</div></div>
          <div className="menu-toolbar">
            <div className="category-tabs">{['Semua', 'Makanan', 'Snack', 'Minuman'].map(cat => <button key={cat} className={category === cat ? 'category-tab selected' : 'category-tab'} onClick={() => setCategory(cat)}>{cat}</button>)}</div>
            <label className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari makanan..." /></label>
          </div>
          <div className="menu-grid">
            {visibleMenu.map(item => <article className="menu-card" key={item.id}>
              <div className={`menu-visual visual-${item.category.toLowerCase()}`}><span>{item.emoji}</span>{item.tag && <label>{item.tag}</label>}<button className="quick-add" onClick={() => { add(item.id); notify(`${item.name} ditambahkan.`); }} aria-label={`Tambah ${item.name}`}><Plus size={20}/></button></div>
              <div className="menu-info"><div className="menu-category">{item.category}</div><h3>{item.name}</h3><p>{item.description}</p><div className="menu-card-bottom"><strong>{money(item.price)}</strong><button onClick={() => { add(item.id); notify(`${item.name} ditambahkan.`); }}>Tambah <Plus size={14}/></button></div></div>
            </article>)}
            {!visibleMenu.length && <div className="empty-state"><span>🥣</span><b>Menu tidak ditemukan</b><p>Coba kata kunci atau kategori lain.</p></div>}
          </div>
        </section>
      </main>
      <footer className="footer"><div className="footer-brand">Kantin<span>Ku.</span></div><p>Istirahat lebih santai, urusan makan lebih mudah.</p><small>© {new Date().getFullYear()} KantinKu • Prototype TEFA Programming</small></footer>
    </>}

    {page === 'track' && <main className="page-main">
      <div className="page-title"><div className="eyebrow dark">PESANANMU</div><h1>Lacak pesanan<span>.</span></h1><p>Pantau pesanan yang sudah kamu buat.</p></div>
      {lastOrder && <div className="success-banner"><CheckCircle2 size={23}/><div><b>Pesanan berhasil dibuat!</b><span>Nomor pesanan: {lastOrder.id}</span></div></div>}
      {orders.length ? <div className="orders-list">{orders.map(order => <article className="order-card" key={order.id}>
        <div className="order-top"><div><small>NOMOR PESANAN</small><b>{order.id}</b><span>{new Date(order.createdAt).toLocaleString('id-ID')}</span></div><Status status={order.status}/></div>
        <div className="order-customer"><CircleUserRound size={16}/> {order.customer} • {order.className}</div>
        <div className="order-items">{order.items.map(item => <div key={item.id}><span>{item.qty}× {item.name}</span><b>{money(item.price * item.qty)}</b></div>)}</div>
        {order.note && <p className="order-note">Catatan: {order.note}</p>}
        <div className="order-total"><span>Total pembayaran</span><b>{money(order.total)}</b></div>
      </article>)}</div> : <div className="empty-large"><span>🧾</span><h3>Belum ada pesanan</h3><p>Pesanan yang kamu buat akan muncul di sini.</p><button className="primary-button" onClick={() => setPage('home')}>Pilih menu <ArrowRight size={16}/></button></div>}
    </main>}

    {page === 'admin' && <main className="page-main admin-page">
      <div className="admin-heading"><div><div className="eyebrow dark">PANEL PENGELOLA</div><h1>Dashboard<span>.</span></h1><p>Kelola pesanan dan menu kantin.</p></div><button className="outline-button" onClick={() => { setAdmin(false); setPage('home'); }}><LogOut size={16}/> Keluar</button></div>
      <div className="stats-grid"><Stat icon={<ClipboardList/>} label="Total pesanan" value={orders.length}/><Stat icon={<Clock3/>} label="Menunggu" value={orders.filter(o => o.status === 'Menunggu').length}/><Stat icon={<ChefHat/>} label="Diproses" value={orders.filter(o => o.status === 'Diproses').length}/><Stat icon={<PackageCheck/>} label="Selesai" value={orders.filter(o => o.status === 'Selesai').length}/></div>
      <section className="admin-section"><div className="admin-section-head"><div><h2>Pesanan masuk</h2><p>Perbarui status pesanan sesuai proses di kantin.</p></div><span className="count-pill">{orders.length} pesanan</span></div>
        {orders.length ? <div className="admin-table-wrap"><table><thead><tr><th>Pesanan</th><th>Pelanggan</th><th>Detail</th><th>Total</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{orders.map(order => <tr key={order.id}><td><b>{order.id}</b><small>{new Date(order.createdAt).toLocaleString('id-ID')}</small></td><td>{order.customer}<small>{order.className}</small></td><td>{order.items.map(i => `${i.qty}x ${i.name}`).join(', ')}</td><td><b>{money(order.total)}</b></td><td><select value={order.status} onChange={e => updateStatus(order.id, e.target.value)}><option>Menunggu</option><option>Diproses</option><option>Siap diambil</option><option>Selesai</option><option>Dibatalkan</option></select></td><td><button className="icon-action danger" onClick={() => removeOrder(order.id)} aria-label="Hapus pesanan"><Trash2 size={16}/></button></td></tr>)}</tbody></table></div> : <p className="admin-empty">Belum ada pesanan masuk.</p>}
      </section>
      <section className="admin-section"><div className="admin-section-head"><div><h2>{editing ? 'Edit menu' : 'Kelola menu'}</h2><p>Tambah menu baru atau ubah menu yang sudah ada.</p></div></div>
        <form className="menu-form" onSubmit={saveMenu}>
          <label>Nama menu<input value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="Contoh: Nasi Ayam" required/></label>
          <label>Kategori<select value={form.category} onChange={e => setForm({...form, category:e.target.value})}><option>Makanan</option><option>Snack</option><option>Minuman</option></select></label>
          <label>Harga (Rp)<input type="number" min="1" value={form.price} onChange={e => setForm({...form, price:e.target.value})} placeholder="12000" required/></label>
          <label>Emoji<input value={form.emoji} onChange={e => setForm({...form, emoji:e.target.value})} maxLength="4"/></label>
          <label className="form-wide">Deskripsi<input value={form.description} onChange={e => setForm({...form, description:e.target.value})} placeholder="Deskripsi singkat menu"/></label>
          <div className="form-actions"><button className="primary-button" type="submit">{editing ? 'Simpan perubahan' : 'Tambah menu'} <Plus size={16}/></button>{editing && <button type="button" className="outline-button" onClick={() => {setEditing(null);setForm({name:'',category:'Makanan',price:'',emoji:'🍽️',description:''});}}>Batal</button>}</div>
        </form>
        <div className="manage-menu-list">{menu.map(item => <div className="manage-menu-item" key={item.id}><span className="manage-emoji">{item.emoji}</span><span className="manage-name"><b>{item.name}</b><small>{item.category} • {money(item.price)}</small></span><button className="icon-action" onClick={() => setMenu(prev => prev.map(m => m.id === item.id ? {...m, available:!m.available} : m))} title="Ubah ketersediaan">{item.available ? 'Aktif' : 'Habis'}</button><button className="icon-action" onClick={() => editMenu(item)} aria-label="Edit menu"><Pencil size={16}/></button><button className="icon-action danger" onClick={() => setMenu(prev => prev.filter(m => m.id !== item.id))} aria-label="Hapus menu"><Trash2 size={16}/></button></div>)}</div>
      </section>
    </main>}

    {cartOpen && <div className="overlay" onMouseDown={e => {if(e.target === e.currentTarget)setCartOpen(false);}}><aside className="cart-drawer"><div className="drawer-head"><div><small>RINGKASAN</small><h2>Keranjangmu</h2></div><button className="close-button" onClick={() => setCartOpen(false)}><X/></button></div>
      {cartItems.length ? <><div className="cart-items">{cartItems.map(item => <div className="cart-item" key={item.id}><span className="cart-emoji">{item.emoji}</span><div className="cart-item-info"><b>{item.name}</b><small>{money(item.price)}</small><div className="qty-control"><button onClick={() => changeQty(item.id,-1)}><Minus size={13}/></button><b>{item.qty}</b><button onClick={() => changeQty(item.id,1)}><Plus size={13}/></button></div></div><strong>{money(item.price*item.qty)}</strong></div>)}</div><div className="drawer-bottom"><div className="subtotal"><span>Subtotal</span><b>{money(subtotal)}</b></div><small>Bayar langsung saat mengambil pesanan di kantin.</small><button className="primary-button full-button" onClick={() => {setCartOpen(false);setCheckoutOpen(true);}}>Lanjut checkout <ArrowRight size={17}/></button></div></> : <div className="empty-cart"><span>🛍️</span><b>Keranjang masih kosong</b><p>Tambahkan menu favoritmu dulu.</p><button className="primary-button" onClick={() => {setCartOpen(false);setPage('home');}}>Cari makanan</button></div>}
    </aside></div>}

    {checkoutOpen && <div className="overlay modal-overlay" onMouseDown={e => {if(e.target===e.currentTarget)setCheckoutOpen(false);}}><form className="checkout-modal" onSubmit={submitOrder}><div className="drawer-head"><div><small>SELANGKAH LAGI</small><h2>Checkout pesanan</h2></div><button type="button" className="close-button" onClick={() => setCheckoutOpen(false)}><X/></button></div><div className="checkout-summary"><span>{totalQty} item dalam pesanan</span><b>{money(subtotal)}</b></div><label>Nama lengkap<input value={customer.name} onChange={e=>setCustomer({...customer,name:e.target.value})} placeholder="Nama kamu" required/></label><label>Kelas<input value={customer.className} onChange={e=>setCustomer({...customer,className:e.target.value})} placeholder="Contoh: XI PPLG 1" required/></label><label>Catatan untuk penjual <small>(opsional)</small><textarea value={customer.note} onChange={e=>setCustomer({...customer,note:e.target.value})} placeholder="Contoh: sambal dipisah..." rows="3"/></label><div className="payment-info"><span>💵</span><div><b>Pembayaran di kantin</b><small>Bayar saat mengambil pesanan. Belum tersedia pembayaran online.</small></div></div><button className="primary-button full-button" type="submit">Buat pesanan <ArrowRight size={17}/></button></form></div>}

    {loginOpen && <div className="overlay modal-overlay"><form className="login-modal" onSubmit={login}><button type="button" className="close-button modal-close" onClick={()=>setLoginOpen(false)}><X/></button><span className="login-icon"><LayoutDashboard/></span><h2>Masuk pengelola</h2><p>Masukkan PIN demo untuk membuka dashboard.</p><label>PIN pengelola<input type="password" inputMode="numeric" maxLength="4" value={pin} onChange={e=>setPin(e.target.value)} placeholder="••••" autoFocus required/></label><button className="primary-button full-button" type="submit">Masuk dashboard <ArrowRight size={16}/></button><small className="demo-hint">PIN demo: 1234</small></form></div>}

    {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
    <button className="mobile-cart" onClick={() => setCartOpen(true)}><ShoppingBag size={18}/> Keranjang {totalQty > 0 && `(${totalQty})`} <b>{money(subtotal)}</b></button>
  </div>;
}

function Status({status}) {
  const cls = status.toLowerCase().replaceAll(' ','-');
  return <span className={`status status-${cls}`}><i></i>{status}</span>;
}
function Stat({icon,label,value}) {
  return <div className="stat-card"><span>{icon}</span><div><small>{label}</small><b>{value}</b></div></div>;
}

createRoot(document.getElementById('root')).render(<App />);
