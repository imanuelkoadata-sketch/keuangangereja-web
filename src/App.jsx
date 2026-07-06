import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import WartaKeuangan from './pages/WartaKeuangan';

// Komponen Bilah Sisi (Sidebar) Kiri
function Sidebar() {
  const location = useLocation();
  
  // Daftar menu yang di-copy konsepnya dari DashboardScreen.js (Mobile)
  const menuItems = [
    { path: '/', label: 'Dashboard Utama', icon: '🏠' },
    { path: '/catatan', label: 'Catatan Keuangan', icon: '📝' },
    { path: '/warta', label: 'Warta Keuangan', icon: '📊' },
    { path: '/administrasi', label: 'Administrasi', icon: '🗂️' },
    { path: '/manajemen', label: 'Manajemen Data', icon: '⚙️' },
  ];

  return (
    <div className="w-64 bg-white border-r border-[#e0e0e0] flex-col hidden md:flex min-h-screen">
      <div className="p-6 border-b border-[#f0f4f8]">
        <h2 className="text-xl font-bold text-[#2c3e50] leading-tight">Sistem Keuangan<br/>Gereja</h2>
        <span className="inline-block mt-2 text-xs font-bold bg-[#e3f2fd] text-[#0d47a1] px-3 py-1 rounded-full border border-[#bbdefb]">
          Akses Sekretaris
        </span>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const aktif = location.pathname === item.path;
          return (
            <Link 
              key={item.path} 
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg font-bold transition-colors ${aktif ? 'bg-[#e3f2fd] text-[#0d47a1]' : 'text-[#34495e] hover:bg-[#f8f9fa]'}`}
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#f0f4f8] flex font-sans">
        <Sidebar />
        
        {/* Area Konten Kanan */}
        <div className="flex-1 flex flex-col overflow-hidden">
          
          {/* Header Atas (Hanya Muncul di Layar HP/Kecil) */}
          <header className="bg-white border-b border-[#e0e0e0] p-4 flex md:hidden justify-between items-center shadow-sm">
            <h1 className="text-lg font-bold text-[#2c3e50]">Keuangan Gereja</h1>
            <span className="text-[10px] font-bold bg-[#e3f2fd] text-[#0d47a1] px-2 py-1 rounded-md">Sekretaris</span>
          </header>

          {/* Tempat layar berganti-ganti secara dinamis */}
          <main className="flex-1 overflow-y-auto p-4 md:p-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/warta" element={<WartaKeuangan />} />
              
              {/* Halaman Sementara untuk menu yang belum dibuat */}
              <Route path="*" element={
                <div className="flex items-center justify-center h-full text-[#7f8c8d] font-medium italic">
                  Fitur ini masih dalam tahap perakitan...
                </div>
              } />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}