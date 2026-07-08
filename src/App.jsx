import { collection, getDocs, query, where } from 'firebase/firestore';
import { useState } from 'react';
import { BrowserRouter as Router, Link, Route, Routes, useLocation } from 'react-router-dom';
import { db } from './firebaseConfig';

// Import menu
import Administrasi from './pages/Administrasi';
import BeritaAcara from './pages/BeritaAcara';
import BukuKasUmum from './pages/BukuKasUmum';
import BukuPenerimaan from './pages/BukuPenerimaan';
import BukuPengeluaran from './pages/BukuPengeluaran';
import CatatanKeuangan from './pages/CatatanKeuangan';
import CetakKwitansi from './pages/CetakKwitansi';
import Dashboard from './pages/Dashboard';
import LaporanBulanan from './pages/LaporanBulanan';
import ManajemenData from './pages/ManajemenData';
import MenuLaporanTahunan from './pages/MenuLaporanTahunan'; 
import RealisasiTahunan from './pages/RealisasiTahunan';
import RekapTahunan from './pages/RekapTahunan';
import WartaKeuangan from './pages/WartaKeuangan';

// 1. Ekstraksi menuItems ke luar agar bisa diakses global oleh Desktop & Mobile
const menuItems = [
  { path: '/', label: 'Dashboard Utama', icon: '🏠' },
  { path: '/catatan', label: 'Catatan Keuangan', icon: '📝' },
  { path: '/warta', label: 'Warta Keuangan', icon: '📰' },
  { path: '/administrasi', label: 'Administrasi', icon: '📂' },
  { path: '/laporantahunan', label: 'Laporan Tahunan', icon: '📊' },
  { path: '/manajemen', label: 'Manajemen Data', icon: '⚙️' },
];

function Sidebar() {
  const location = useLocation();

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
          const aktif = location.pathname.startsWith(item.path) && (item.path !== '/' || location.pathname === '/');
          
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

// 2. Komponen MobileNav Baru
function MobileNav() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="md:hidden flex flex-col relative z-50">
      <header className="bg-white border-b border-[#e0e0e0] p-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsOpen(!isOpen)} 
            className="text-[#2c3e50] hover:text-[#0d47a1] focus:outline-none transition-colors"
          >
            <span className="text-2xl font-bold">{isOpen ? '✕' : '☰'}</span>
          </button>
          <h1 className="text-lg font-bold text-[#2c3e50]">Keuangan Gereja</h1>
        </div>
        <span className="text-[10px] font-bold bg-[#e3f2fd] text-[#0d47a1] px-2 py-1 rounded-md">Sekretaris</span>
      </header>

      {/* Dropdown Menu Seluler */}
      {isOpen && (
        <nav className="absolute top-full left-0 w-full bg-white shadow-xl border-b border-[#e0e0e0] flex flex-col p-2 space-y-1 z-40">
          {menuItems.map((item) => {
            const aktif = location.pathname.startsWith(item.path) && (item.path !== '/' || location.pathname === '/');
            
            return (
              <Link 
                key={item.path} 
                to={item.path}
                onClick={() => setIsOpen(false)} // Otomatis tertutup saat menu dipilih
                className={`flex items-center gap-3 px-4 py-3 rounded-lg font-bold transition-colors ${aktif ? 'bg-[#e3f2fd] text-[#0d47a1]' : 'text-[#34495e] hover:bg-[#f8f9fa]'}`}
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}

export default function App() {
  const [transaksiGlobal, setTransaksiGlobal] = useState([]);
  const [pengaturanGlobal, setPengaturanGlobal] = useState({});
  const [kategoriGlobal, setKategoriGlobal] = useState([]);
  const [anggaranGlobal, setAnggaranGlobal] = useState([]);
  
  const [idGerejaGlobal, setIdGerejaGlobal] = useState('');
  const [loadingGlobal, setLoadingGlobal] = useState(false);
  const [dataTersedia, setDataTersedia] = useState(false);

  const tarikDataFirebase = async (idInput) => {
    if (!idInput) return alert("Masukkan ID Sinkronisasi Pusat!");
    setLoadingGlobal(true);
    try {
      const qPengaturan = query(collection(db, "pengaturan"), where("id_gereja", "==", idInput));
      const snapPengaturan = await getDocs(qPengaturan);
      let dataPengaturan = {};
      snapPengaturan.forEach((doc) => { dataPengaturan = doc.data(); });

      const qTransaksi = query(collection(db, "transaksi"), where("id_gereja", "==", idInput));
      const snapTransaksi = await getDocs(qTransaksi);
      const dataTrx = [];
      snapTransaksi.forEach((doc) => dataTrx.push({ id: doc.id, ...doc.data() }));
      dataTrx.sort((a, b) => b.waktu_input - a.waktu_input);

      const qAnggaran = query(collection(db, "anggaran"), where("id_gereja", "==", idInput));
      const snapAnggaran = await getDocs(qAnggaran);
      const dataAng = [];
      snapAnggaran.forEach((doc) => dataAng.push({ id: doc.id, ...doc.data() }));

      const qKategori = query(collection(db, "kategori"), where("id_gereja", "==", idInput));
      const snapKategori = await getDocs(qKategori);
      const dataKat = [];
      snapKategori.forEach((doc) => dataKat.push({ id: doc.id, ...doc.data() }));

      setPengaturanGlobal(dataPengaturan);
      setTransaksiGlobal(dataTrx);
      setAnggaranGlobal(dataAng);
      setKategoriGlobal(dataKat);
      
      setIdGerejaGlobal(idInput);
      setDataTersedia(true);
      alert("Sinkronisasi Berhasil! Seluruh data (Transaksi, Anggaran & Identitas) telah masuk ke memori web.");
    } catch (error) {
      console.error(error);
      alert("Gagal terhubung ke database.");
    } finally {
      setLoadingGlobal(false);
    }
  };

  return (
    <Router>
      <div className="min-h-screen bg-[#f0f4f8] flex font-sans">
        <Sidebar />
        
        <div className="flex-1 flex flex-col overflow-hidden relative">
          
          {/* 3. Integrasi MobileNav Menggantikan Header Statis Lama */}
          <MobileNav />

          <main className="flex-1 overflow-y-auto p-4 md:p-8 relative print:p-0 print:bg-white print:overflow-visible">
            
            {/* INDIKATOR STATUS DATA */}
            <div className="absolute top-4 right-8 print:hidden">
                {dataTersedia ? (
                   <span className="text-xs font-bold bg-[#d4edda] text-[#155724] px-3 py-1 rounded-full border border-[#c3e6cb]">
                     🟢 Data Aktif: {idGerejaGlobal}
                   </span>
                ) : (
                   <span className="text-xs font-bold bg-[#f8d7da] text-[#721c24] px-3 py-1 rounded-full border border-[#f5c6cb]">
                     🔴 Data Belum Disinkronisasi
                   </span>
                )}
            </div>

            <Routes>
              <Route path="/" element={
                <Dashboard 
                  tarikDataFirebase={tarikDataFirebase} 
                  loadingGlobal={loadingGlobal}
                  idGerejaGlobal={idGerejaGlobal}
                  transaksiGlobal={transaksiGlobal}
                />
              } />
              <Route path="/catatan" element={<CatatanKeuangan transaksiGlobal={transaksiGlobal} />} />
              <Route path="/warta" element={<WartaKeuangan transaksiGlobal={transaksiGlobal} pengaturanGlobal={pengaturanGlobal} />} />
              <Route path="/administrasi" element={<Administrasi />} />
              <Route path="/manajemen" element={<ManajemenData pengaturanGlobal={pengaturanGlobal} anggaranGlobal={anggaranGlobal} kategoriGlobal={kategoriGlobal} />} />

              <Route path="/administrasi/berita-acara" element={<BeritaAcara transaksiGlobal={transaksiGlobal} pengaturan={pengaturanGlobal} />} />
              <Route path="/administrasi/buku-kas-umum" element={<BukuKasUmum transaksiGlobal={transaksiGlobal} pengaturan={pengaturanGlobal} />} />
              <Route path="/administrasi/penerimaan" element={<BukuPenerimaan transaksiGlobal={transaksiGlobal} pengaturan={pengaturanGlobal} />} />
              <Route path="/administrasi/pengeluaran" element={<BukuPengeluaran transaksiGlobal={transaksiGlobal} pengaturan={pengaturanGlobal} />} />
              <Route path="/administrasi/kwitansi" element={<CetakKwitansi transaksiGlobal={transaksiGlobal} pengaturan={pengaturanGlobal} />} />
              <Route path="/administrasi/laporan" element={<LaporanBulanan transaksiGlobal={transaksiGlobal} pengaturan={pengaturanGlobal} />} />

              {/* RUTE LAPORAN TAHUNAN - Tanpa Dropdown */}
              <Route path="/laporantahunan" element={<MenuLaporanTahunan pengaturanGlobal={pengaturanGlobal} />} />
              <Route path="/laporantahunan/realisasi-tahunan" element={<RealisasiTahunan transaksiGlobal={transaksiGlobal} />} />
              <Route path="/laporantahunan/rekap-tahunan" element={<RekapTahunan transaksiGlobal={transaksiGlobal} />} />
              
              <Route path="*" element={
                <div className="flex flex-col items-center justify-center h-full text-[#7f8c8d] font-medium italic mt-20">
                  <span className="text-4xl mb-4">🚧</span>
                  <p>Fitur ini masih dalam tahap perakitan...</p>
                </div>
              } />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}