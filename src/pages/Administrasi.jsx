import { Link } from 'react-router-dom';

export default function Administrasi() {
  // Daftar menu yang diadaptasi dari AdministrasiScreen.js
  const menuAdministrasi = [
    { path: '/administrasi/penerimaan', label: 'Buku Penerimaan', icon: '📔' },
    { path: '/administrasi/pengeluaran', label: 'Buku Pengeluaran', icon: '📕' },
    
    // PERBAIKAN: path disamakan dengan yang ada di App.jsx
    { path: '/administrasi/buku-kas-umum', label: 'Buku Kas Umum', icon: '📘' }, 
    
    { path: '/administrasi/laporan', label: 'Laporan Bulanan', icon: '📊' },
    { path: '/administrasi/kwitansi', label: 'Cetak Kwitansi', icon: '🧾' },
    { path: '/administrasi/berita-acara', label: 'Berita Acara (BAP)', icon: '📝' },
  ];

  return (
    <div className="max-w-5xl">
      {/* Header Halaman */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-[#e0e0e0] mb-6">
        <h2 className="text-2xl font-bold text-[#2c3e50] mb-2">Menu Administrasi</h2>
        <p className="text-[#7f8c8d] italic text-[15px]">Pilih Buku atau Laporan yang ingin dibuka:</p>
      </div>

      {/* Grid Menu Kartu */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
        {menuAdministrasi.map((item, index) => (
          <Link
            key={index}
            to={item.path}
            className="bg-white p-8 rounded-xl flex flex-col items-center justify-center border border-[#e0e0e0] hover:bg-[#f8f9fa] hover:border-[#0d47a1] hover:shadow-md transition-all group"
          >
            <span className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-200">
              {item.icon}
            </span>
            <span className="text-[15px] font-bold text-[#2c3e50] text-center">
              {item.label}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}