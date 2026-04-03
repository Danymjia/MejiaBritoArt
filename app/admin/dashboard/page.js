'use client';

import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { 
  Plus, Trash2, Edit, LogOut, Image as ImageIcon, 
  CheckCircle, XCircle, TrendingUp, Calendar, 
  Award, DollarSign, LayoutDashboard, BarChart3, 
  Settings, User, ChevronRight, Menu, X, Search, PlusCircle, RotateCcw, Download
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function AdminDashboard() {
  const [artworks, setArtworks] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('artworks'); // 'artworks' or 'analytics'
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [chartPeriod, setChartPeriod] = useState('Month'); // 'Day', 'Week', 'Month'
  const router = useRouter();

  useEffect(() => {
    async function checkUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/admin');
      } else {
        setUser(user);
        fetchArtworks();
      }
    }
    checkUser();
    
    // Close sidebar by default on mobile
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  }, [router]);

  const fetchArtworks = async () => {
    setLoading(true);
    const { data: artworksData, error: artworksError } = await supabase
      .from('artworks')
      .select('*')
      .order('created_at', { ascending: false });

    if (artworksError) alert(artworksError.message);
    else setArtworks(artworksData || []);

    const { data: salesData, error: salesError } = await supabase
      .from('sales')
      .select('*')
      .order('sold_at', { ascending: false });

    if (salesError) console.error('Error fetching sales:', salesError);
    else setSales(salesData || []);

    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/admin');
  };

  const deleteArtwork = async (id) => {
    if (confirm('¿Estás seguro de eliminar esta obra?')) {
      const { error } = await supabase.from('artworks').delete().eq('id', id);
      if (error) alert(error.message);
      else fetchArtworks();
    }
  };

  const toggleStatus = async (id, currentStatus, artwork) => {
    const isNowSold = currentStatus === true;
    const { error: updateError } = await supabase
      .from('artworks')
      .update({ 
        is_available: !currentStatus,
        sold_at: isNowSold ? new Date().toISOString() : null 
      })
      .eq('id', id);

    if (updateError) {
      alert(updateError.message);
      return;
    }

    if (isNowSold) {
      await supabase.from('sales').insert({
        artwork_id: id,
        title: artwork.title,
        price: artwork.price,
        category: artwork.category,
        sold_at: new Date().toISOString()
      });
    } else {
      await supabase.from('sales').delete().eq('artwork_id', id);
    }
    fetchArtworks();
  };

  const categories = useMemo(() => 
    ['All', ...new Set(artworks.map(art => art.category))].filter(Boolean),
    [artworks]
  );

  const filteredArtworks = useMemo(() => artworks.filter(art => {
    const matchesCategory = categoryFilter === 'All' || art.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || 
      (statusFilter === 'Disponible' && art.is_available) || 
      (statusFilter === 'Vendido' && !art.is_available);
    const matchesSearch = !searchTerm || 
      art.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      art.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesStatus && matchesSearch;
  }), [artworks, categoryFilter, statusFilter, searchTerm]);

  const analyticsData = useMemo(() => {
    const totalRevenue = sales.reduce((acc, sale) => acc + (Number(sale.price) || 0), 0);
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - 7);

    const monthRevenue = sales
      .filter(s => new Date(s.sold_at) >= startOfMonth)
      .reduce((acc, s) => acc + (Number(s.price) || 0), 0);

    const weekRevenue = sales
      .filter(s => new Date(s.sold_at) >= startOfWeek)
      .reduce((acc, s) => acc + (Number(s.price) || 0), 0);

    const categoryStats = sales.reduce((acc, s) => {
      acc[s.category] = (acc[s.category] || 0) + 1;
      return acc;
    }, {});
    
    const bestCategory = Object.keys(categoryStats).length > 0
      ? Object.keys(categoryStats).reduce((a, b) => categoryStats[a] > categoryStats[b] ? a : b)
      : 'N/A';

    const pieData = Object.keys(categoryStats).map(cat => ({
      name: cat,
      value: categoryStats[cat]
    }));

    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    let chartData = [];
    if (chartPeriod === 'Day') {
      const today = new Date();
      today.setHours(0,0,0,0);
      const hours = Array.from({length: 24}, (_, i) => `${i.toString().padStart(2, '0')}:00`);
      const hourlySales = sales.reduce((acc, sale) => {
        const date = new Date(sale.sold_at);
        if (date >= today) {
          const hour = `${date.getHours().toString().padStart(2, '0')}:00`;
          acc[hour] = (acc[hour] || 0) + (Number(sale.price) || 0);
        }
        return acc;
      }, {});
      chartData = hours.map(h => ({ name: h, revenue: hourlySales[h] || 0 }));
    } else if (chartPeriod === 'Week') {
      const last7Days = Array.from({length: 7}, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return d;
      });
      const dayNames = ['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'];
      const weeklySales = sales.reduce((acc, sale) => {
        const date = new Date(sale.sold_at);
        if (date >= startOfWeek) {
          const dayName = dayNames[date.getDay()];
          acc[dayName] = (acc[dayName] || 0) + (Number(sale.price) || 0);
        }
        return acc;
      }, {});
      chartData = last7Days.map(d => ({ name: dayNames[d.getDay()], revenue: weeklySales[dayNames[d.getDay()]] || 0 }));
    } else {
      const annualSales = sales.reduce((acc, sale) => {
        const date = new Date(sale.sold_at);
        const month = monthNames[date.getMonth()];
        acc[month] = (acc[month] || 0) + (Number(sale.price) || 0);
        return acc;
      }, {});
      chartData = monthNames.map(m => ({ name: m, revenue: annualSales[m] || 0 }));
    }

    return { totalRevenue, monthRevenue, weekRevenue, bestCategory, chartData, pieData };
  }, [sales, chartPeriod]);

  const exportToPDF = async () => {
    const element = document.querySelector('.analytics-view');
    if (!element) return;
    try {
      const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.setFontSize(20);
      pdf.text('Reporte de Ventas - P. Mejia Brito', 10, 20);
      pdf.addImage(imgData, 'PNG', 10, 30, imgWidth, imgHeight);
      pdf.save(`reporte-ventas-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (e) { alert('Error al generar PDF'); }
  };

  if (loading && artworks.length === 0) return (
    <div className="admin-loading">
      <div className="spinner"></div>
      <p>Cargando panel...</p>
      <style jsx>{`
        .admin-loading { height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem; color: #666; }
        .spinner { width: 40px; height: 40px; border: 3px solid #eee; border-top-color: #000; border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );

  return (
    <div className="admin-layout">
      {/* Mobile Burger Toggle */}
      <button className="mobile-burger" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
        {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <div className="sidebar-header">
           <div className="logo">PABLO MEJIA</div>
           <div className="user-email">{user?.email || 'Admin Portal'}</div>
        </div>

        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeTab === 'artworks' ? 'active' : ''}`}
            onClick={() => { setActiveTab('artworks'); if (window.innerWidth < 768) setIsSidebarOpen(false); }}
          >
            <LayoutDashboard size={20} />
            <span>Gestión de Obras</span>
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => { setActiveTab('analytics'); if (window.innerWidth < 768) setIsSidebarOpen(false); }}
          >
            <BarChart3 size={20} />
            <span>Análisis & Ventas</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <button className="nav-item logout" onClick={handleLogout}>
            <LogOut size={20} />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Content Area */}
      <main className={`main-content ${isSidebarOpen ? '' : 'sidebar-collapsed'}`}>
         {activeTab === 'analytics' && (
           <div className="analytics-view">
             <header className="view-header">
               <div>
                  <h1 className="view-title">Análisis de Galería</h1>
                  <p className="view-subtitle">Resumen de ventas y rendimiento artístico</p>
               </div>
               <div className="header-actions">
                  <button onClick={exportToPDF} className="btn-export-pdf desktop-only">
                    <Download size={18} /> Exportar PDF
                  </button>
                  <div className="period-selector">
                    <button className={chartPeriod === 'Day' ? 'active' : ''} onClick={() => setChartPeriod('Day')}>Hoy</button>
                    <button className={chartPeriod === 'Week' ? 'active' : ''} onClick={() => setChartPeriod('Week')}>Semana</button>
                    <button className={chartPeriod === 'Month' ? 'active' : ''} onClick={() => setChartPeriod('Month')}>Año</button>
                  </div>
               </div>
             </header>

             <div className="stats-row">
                <div className="stat-box">
                  <div className="s-icon"><DollarSign size={24} color="#22c55e" /></div>
                  <div className="s-info">
                    <span className="s-label">Ingresos Totales</span>
                    <h2 className="s-value">${analyticsData.totalRevenue.toLocaleString()}</h2>
                  </div>
                </div>
                <div className="stat-box">
                  <div className="s-icon"><TrendingUp size={24} color="#3b82f6" /></div>
                  <div className="s-info">
                    <span className="s-label">Ventas del Mes</span>
                    <h2 className="s-value">${analyticsData.monthRevenue.toLocaleString()}</h2>
                  </div>
                </div>
                <div className="stat-box">
                  <div className="s-icon"><Award size={24} color="#f59e0b" /></div>
                  <div className="s-info">
                    <span className="s-label">Categoría Estrella</span>
                    <h2 className="s-value">{analyticsData.bestCategory}</h2>
                  </div>
                </div>
             </div>

             <div className="charts-grid">
               <div className="chart-card">
                 <h3>Rendimiento de Ventas (${chartPeriod === 'Month' ? 'Anual' : 'Reciente'})</h3>
                 <div className="h-[300px] w-full" style={{height: '300px'}}>
                   <ResponsiveContainer width="100%" height="100%">
                     <BarChart data={analyticsData.chartData}>
                       <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                       <XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={false} />
                       <YAxis fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                       <Tooltip cursor={{fill: '#f8f8f8'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} />
                       <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={25} />
                     </BarChart>
                   </ResponsiveContainer>
                 </div>
               </div>
               <div className="chart-card">
                 <h3>Distribución de Ventas</h3>
                 <div className="h-[300px] w-full" style={{height: '300px'}}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={analyticsData.pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                          {analyticsData.pieData.map((e, i) => <Cell key={i} fill={['#3b82f6', '#22c55e', '#f59e0b', '#6366f1', '#ec4899', '#8b5cf6'][i % 6]} />)}
                        </Pie>
                        <Tooltip />
                        <Legend iconType="circle" />
                      </PieChart>
                    </ResponsiveContainer>
                 </div>
               </div>
             </div>
           </div>
         )}

         {activeTab === 'artworks' && (
           <div className="artworks-view">
              <header className="view-header">
                <div>
                   <h1 className="view-title">Gestión de Obras</h1>
                   <p className="view-subtitle">Catálogo completo de tu galería</p>
                </div>
              </header>

              <div className="manage-top-controls">
                  <div className="search-box">
                    <Search size={18} />
                    <input type="text" placeholder="Buscar por título o técnica..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                  </div>
                  
                  <div className="filters-row">
                    <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="filter-select">
                      {categories.map(cat => <option key={cat} value={cat}>{cat === 'All' ? 'Todas las Categorías' : cat}</option>)}
                    </select>
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="filter-select">
                      <option value="All">Todos los Estados</option>
                      <option value="Disponible">Disponible</option>
                      <option value="Vendido">Vendido</option>
                    </select>
                  </div>
              </div>

              <div className="artwork-cards-grid">
                  {filteredArtworks.length === 0 ? (
                    <div className="empty-cards">No hay obras que coincidan con la búsqueda.</div>
                  ) : (
                    filteredArtworks.map((art) => {
                      const imgSrc = (art.images_url && art.images_url[0]) || art.image_url;
                      return (
                        <div key={art.id} className="art-card">
                          <div className="art-card-img">
                            {imgSrc ? <img src={imgSrc} alt={art.title} /> : <div className="art-card-no-img"><ImageIcon size={32} opacity={0.2} /></div>}
                            <span className={`art-card-ribbon ${art.is_available ? 'available' : 'sold'}`}>{art.is_available ? 'Disponible' : 'Vendido'}</span>
                          </div>
                          <div className="art-card-content">
                            <div className="art-card-meta">
                              <span className="art-card-cat">{art.category}</span>
                              <span className="art-card-price">${art.price}</span>
                            </div>
                            <h4 className="art-card-title">{art.title}</h4>
                            <div className="art-card-actions">
                              <button className="art-card-btn edit" onClick={() => router.push(`/admin/edit/${art.id}`)}><Edit size={14} /></button>
                              <button className={`art-card-btn toggle ${art.is_available ? 'available' : 'sold'}`} onClick={() => toggleStatus(art.id, art.is_available, art)}>
                                {art.is_available ? <CheckCircle size={14} /> : <RotateCcw size={14} />}
                              </button>
                              <button className="art-card-btn delete" onClick={() => deleteArtwork(art.id)}><Trash2 size={14} /></button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
           </div>
         )}
         
         {activeTab === 'artworks' && (
           <button onClick={() => router.push('/admin/add')} className="fab-add" title="Añadir obra">
             <Plus size={28} />
           </button>
         )}
      </main>

      <style jsx>{`
        .admin-layout { display: flex; min-height: 100vh; background: #f9fafb; --sidebar-width: 260px; color: #111827; }
        
        .sidebar { 
          width: var(--sidebar-width); background: #000; color: #fff; padding: 2rem 1.25rem; 
          display: flex; flex-direction: column; position: fixed; top: 0; bottom: 0; left: 0; 
          z-index: 1100; transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1); 
        }
        .sidebar-header { margin-bottom: 2.5rem; }
        .logo { font-size: 1.25rem; font-weight: 800; letter-spacing: 0.05em; margin-bottom: 0.5rem; }
        .user-email { font-size: 0.75rem; opacity: 0.5; overflow: hidden; text-overflow: ellipsis; }
        
        .sidebar-nav { display: flex; flex-direction: column; gap: 0.4rem; flex: 1; }
        .nav-item { 
          display: flex; align-items: center; gap: 0.75rem; padding: 0.85rem 1rem; border-radius: 8px; 
          color: rgba(255,255,255,0.6) !important; font-size: 0.9rem; transition: 0.2s; width: 100%; text-align: left;
        }
        .nav-item:hover { background: rgba(255,255,255,0.05); color: #fff !important; }
        .nav-item.active { background: #fff; color: #000 !important; font-weight: 600; }
        .nav-item.logout { margin-top: auto; color: #ef4444 !important; }
        
        .mobile-burger { 
          display: none; position: fixed; top: 1rem; right: 1rem; z-index: 1200; 
          background: #000; color: #fff; width: 44px; height: 44px; border-radius: 50%; 
          border: none; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }

        .main-content { flex: 1; margin-left: var(--sidebar-width); padding: 3rem; transition: margin-left 0.4s; min-height: 100vh; }
        .sidebar-collapsed { margin-left: 0; }

        .view-header { margin-bottom: 2.5rem; display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1.5rem; }
        .view-title { font-size: 2rem; font-weight: 800; letter-spacing: -0.02em; }
        .view-subtitle { color: #6b7280 !important; font-size: 0.95rem; }
        
        .header-actions { display: flex; gap: 1rem; align-items: center; }
        .btn-export-pdf { 
          display: flex; align-items: center; gap: 0.5rem; padding: 0.6rem 1.25rem; 
          background: #fff; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 0.85rem; font-weight: 600; 
        }

        .period-selector { background: #f3f4f6; padding: 0.25rem; border-radius: 8px; display: flex; }
        .period-selector button { padding: 0.45rem 1rem; border-radius: 6px; font-size: 0.8rem; font-weight: 600; }
        .period-selector button.active { background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }

        .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin-bottom: 2.5rem; }
        .stat-box { background: #fff; padding: 1.5rem; border-radius: 12px; display: flex; align-items: center; gap: 1rem; border: 1px solid #f3f4f6; }
        .s-icon { width: 48px; height: 48px; border-radius: 10px; background: #f9fafb; display: flex; align-items: center; justify-content: center; }
        .s-label { font-size: 0.75rem; color: #6b7280 !important; font-weight: 600; text-transform: uppercase; }
        .s-value { font-size: 1.5rem; font-weight: 800; }

        .charts-grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: 1.5rem; }
        .chart-card { background: #fff; padding: 1.5rem; border-radius: 12px; border: 1px solid #f3f4f6; }
        .chart-card h3 { font-size: 1rem; font-weight: 700; margin-bottom: 1.5rem; }

        .manage-top-controls { display: grid; grid-template-columns: 1fr auto; gap: 1rem; margin-bottom: 2rem; align-items: center; }
        .search-box { display: flex; align-items: center; gap: 0.75rem; background: #fff; border: 1px solid #e5e7eb; padding: 0.75rem 1rem; border-radius: 10px; }
        .search-box input { border: none; outline: none; font-size: 0.9rem; flex: 1; }
        .filters-row { display: flex; gap: 0.75rem; }
        .filter-select { padding: 0.6rem 1rem; border-radius: 8px; border: 1px solid #e5e7eb; background: #fff; font-size: 0.85rem; outline: none; }

        .artwork-cards-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 1.5rem; }
        .art-card { background: #fff; border-radius: 12px; border: 1px solid #eee; overflow: hidden; transition: 0.2s; }
        .art-card:hover { transform: translateY(-4px); box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
        .art-card-img { position: relative; aspect-ratio: 1; background: #f3f4f6; }
        .art-card-img img { width: 100%; height: 100%; object-fit: cover; }
        .art-card-ribbon { position: absolute; top: 0.75rem; left: 0.75rem; font-size: 0.65rem; font-weight: 800; padding: 0.2rem 0.6rem; border-radius: 4px; text-transform: uppercase; }
        .art-card-ribbon.available { background: #dcfce7; color: #166534; }
        .art-card-ribbon.sold { background: #fee2e2; color: #991b1b; }
        
        .art-card-content { padding: 1.25rem; }
        .art-card-meta { display: flex; justify-content: space-between; margin-bottom: 0.5rem; font-size: 0.75rem; font-weight: 700; color: #6b7280; }
        .art-card-title { font-size: 1rem; font-weight: 700; margin-bottom: 1rem; color: #111; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .art-card-actions { display: flex; gap: 0.5rem; }
        .art-card-btn { flex: 1; display: flex; align-items: center; justify-content: center; padding: 0.6rem; border-radius: 6px; border: 1px solid #e5e7eb; transition: 0.2s; }
        .art-card-btn:hover { background: #f9fafb; border-color: #d1d5db; }
        .art-card-btn.delete:hover { background: #fef2f2; border-color: #fee2e2; color: #ef4444; }

        .fab-add { position: fixed; bottom: 2rem; right: 2rem; width: 60px; height: 60px; border-radius: 50%; background: #000; color: #fff; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 25px rgba(0,0,0,0.25); transition: 0.3s; z-index: 1000; }
        .fab-add:hover { transform: scale(1.1) rotate(90deg); }

        @media (max-width: 1024px) { .charts-grid { grid-template-columns: 1fr; } }
        @media (max-width: 768px) {
          .mobile-burger { display: flex; }
          .main-content { margin-left: 0; padding: 5rem 1.5rem 6rem; }
          .sidebar { transform: translateX(-100%); width: 80%; max-width: 300px; box-shadow: 20px 0 50px rgba(0,0,0,0.1); }
          .sidebar-open { transform: translateX(0); }
          .stats-row { grid-template-columns: 1fr; gap: 1rem; }
          .manage-top-controls { grid-template-columns: 1fr; }
          .filters-row { flex-direction: column; }
          .view-title { font-size: 1.75rem; }
          .desktop-only { display: none; }
        }
      `}</style>
    </div>
  );
}
