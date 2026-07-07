import React, { useState, useMemo } from 'react';

export default function ManajemenData({ 
  pengaturanGlobal = {}, 
  kategoriGlobal = [], 
  anggaranGlobal = [] 
}) {
  const [filterJenis, setFilterJenis] = useState('Semua');
  const [halamanAktif, setHalamanAktif] = useState(1);
  const itemPerHalaman = 10;

  // PAGINASI ANGGARAN
  const listPaginasiTampil = useMemo(() => {
    return filterJenis === 'Semua' 
      ? anggaranGlobal 
      : anggaranGlobal.filter(item => item.jenis === filterJenis);
  }, [filterJenis, anggaranGlobal]);

  const totalHalaman = Math.ceil(listPaginasiTampil.length / itemPerHalaman) || 1;
  const dataPaginasi = useMemo(() => {
    return listPaginasiTampil.slice((halamanAktif - 1) * itemPerHalaman, halamanAktif * itemPerHalaman);
  }, [listPaginasiTampil, halamanAktif]);

  return (
    <div className="flex flex-col min-h-screen bg-[#f0f4f8] max-w-4xl mx-auto p-4 md:p-6 pb-24 font-sans">
      
      <div className="flex items-center mb-6">
        <h1 className="text-2xl font-bold text-[#2c3e50] flex-1">Manajemen Data (Mode Pantau)</h1>
      </div>

      {/* BANNER PERINGATAN READ-ONLY */}
      <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-6 shadow-sm flex items-start gap-3">
        <span className="text-2xl">ℹ️</span>
        <div>
          <h3 className="text-sm font-bold text-blue-800 mb-1">Mode Hanya Baca (Read-Only)</h3>
          <p className="text-xs text-blue-700 leading-relaxed">
            Data identitas dan mata anggaran di bawah ini ditarik langsung dari aplikasi Bendahara (Offline). Anda tidak dapat mengubahnya melalui portal web untuk mencegah tabrakan data. Hubungi Bendahara jika ada perubahan struktur.
          </p>
        </div>
      </div>

      {/* KARTU 1: IDENTITAS ORGANISASI */}
      <div className="bg-white p-6 rounded-lg mb-6 border border-[#e0e0e0] shadow-sm">
        <h2 className="text-lg font-bold text-[#34495e] mb-4 border-b border-[#eee] pb-2">1. Identitas Organisasi Aktif</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-4">
          <div className="bg-slate-50 p-3 rounded border border-slate-100">
            <span className="block text-[11px] text-gray-500 font-bold mb-1">ID SINKRONISASI PUSAT</span>
            <span className="font-bold text-blue-600 text-lg">{pengaturanGlobal.id_gereja || '-'}</span>
          </div>
          <div className="bg-slate-50 p-3 rounded border border-slate-100">
            <span className="block text-[11px] text-gray-500 font-bold mb-1">NAMA KLASIS</span>
            <span className="font-bold text-gray-800">{pengaturanGlobal.nama_klasis || '-'}</span>
          </div>
          <div className="bg-slate-50 p-3 rounded border border-slate-100">
            <span className="block text-[11px] text-gray-500 font-bold mb-1">NAMA JEMAAT</span>
            <span className="font-bold text-gray-800">{pengaturanGlobal.nama_jemaat || '-'}</span>
          </div>
          <div className="bg-slate-50 p-3 rounded border border-slate-100">
            <span className="block text-[11px] text-gray-500 font-bold mb-1">MATA JEMAAT</span>
            <span className="font-bold text-gray-800">{pengaturanGlobal.nama_mata_jemaat || '-'}</span>
          </div>
          <div className="bg-slate-50 p-3 rounded border border-slate-100">
            <span className="block text-[11px] text-gray-500 font-bold mb-1">KETUA MAJELIS JEMAAT</span>
            <span className="font-bold text-gray-800">{pengaturanGlobal.nama_ketua_majelis || '-'}</span>
          </div>
          <div className="bg-slate-50 p-3 rounded border border-slate-100">
            <span className="block text-[11px] text-gray-500 font-bold mb-1">BENDAHARA</span>
            <span className="font-bold text-gray-800">{pengaturanGlobal.nama_bendahara || '-'}</span>
          </div>
        </div>
      </div>

      {/* KARTU 2: DAFTAR KATEGORI */}
      <div className="bg-white p-6 rounded-lg mb-6 border border-[#e0e0e0] shadow-sm">
        <h2 className="text-lg font-bold text-[#34495e] mb-4 border-b border-[#eee] pb-2">2. Kategori Dinamis</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {kategoriGlobal.length === 0 && <p className="text-xs text-gray-400 italic">Belum ada data kategori tersinkronisasi.</p>}
          {kategoriGlobal.map(item => (
             <div key={item.id} className="p-3 border border-gray-200 rounded-md bg-gray-50">
               <span className="text-xs font-bold text-gray-500 block">{item.jenis}</span>
               <span className="text-sm font-bold text-slate-800">{item.nama_kategori}</span>
             </div>
          ))}
        </div>
      </div>

      {/* KARTU 3: DAFTAR MATA ANGGARAN */}
      <div className="bg-white p-6 rounded-lg mb-6 border border-[#e0e0e0] shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
          <h2 className="text-lg font-bold text-[#34495e] mb-3 md:mb-0">3. Daftar Mata Anggaran</h2>
          <select 
            className="w-full md:w-auto p-2 bg-gray-50 border border-[#ced4da] rounded-md outline-none focus:ring-2 focus:ring-blue-400 text-sm font-bold text-slate-700"
            value={filterJenis} 
            onChange={(e) => { setFilterJenis(e.target.value); setHalamanAktif(1); }}
          >
            <option value="Semua">Semua Jenis</option>
            <option value="Penerimaan">Hanya Penerimaan</option>
            <option value="Pengeluaran">Hanya Pengeluaran</option>
          </select>
        </div>

        <div className="min-h-[300px]">
          {dataPaginasi.map(item => (
            <div key={item.id} className="flex flex-col py-3 border-b border-[#eee]">
              <span className="text-sm font-bold text-[#2c3e50] mb-0.5">{item.nama_anggaran}</span>
              <span className="text-xs font-bold text-[#7f8c8d]">
                <span className={item.jenis === 'Penerimaan' ? 'text-blue-600' : 'text-red-600'}>{item.jenis}</span> - {item.kategori}
              </span>
            </div>
          ))}
          {dataPaginasi.length === 0 && <p className="text-center text-sm text-gray-400 italic mt-10">Data anggaran kosong.</p>}
        </div>

        {/* NAVIGASI PAGINASI */}
        <div className="flex justify-between items-center pt-4 mt-4 border-t border-[#eee]">
          <button className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#007bff] font-bold rounded disabled:opacity-50" onClick={() => setHalamanAktif(prev => Math.max(1, prev - 1))} disabled={halamanAktif === 1}>{"<<"} Prev</button>
          <span className="text-sm font-bold text-[#555]">Hal {halamanAktif} / {totalHalaman}</span>
          <button className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-[#007bff] font-bold rounded disabled:opacity-50" onClick={() => setHalamanAktif(prev => Math.min(totalHalaman, prev + 1))} disabled={halamanAktif === totalHalaman}>Next {">>"}</button>
        </div>
      </div>
    </div>
  );
}