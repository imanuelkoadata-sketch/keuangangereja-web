import React, { useState, useEffect } from 'react';

export default function Dashboard({ 
  tarikDataFirebase, 
  loadingGlobal, 
  idGerejaGlobal,
  transaksiGlobal = []
}) {
  const [idGerejaInput, setIdGerejaInput] = useState(idGerejaGlobal || '');
  
  // Master Data: Nama Mata Jemaat & ID
  const [daftarJemaat, setDaftarJemaat] = useState([]);
  const [inputNama, setInputNama] = useState('');
  const [inputId, setInputId] = useState('');
  const [editIdLama, setEditIdLama] = useState(null); // Penanda jika sedang mode Edit

  // Tarik data dari memori browser saat halaman dimuat
  useEffect(() => {
    const dataTersimpan = localStorage.getItem('masterDaftarJemaat');
    if (dataTersimpan) setDaftarJemaat(JSON.parse(dataTersimpan));
  }, []);

  // Fungsi Simpan (Bisa untuk Tambah Baru atau Update yang sudah ada)
  const simpanKeMaster = () => {
    if (!inputNama || !inputId) return alert("Nama Jemaat dan Kunci ID wajib diisi!");
    
    const idBaru = inputId.trim().toUpperCase();
    let daftarBaru = [...daftarJemaat];

    if (editIdLama) {
      // Mode Edit: Perbarui data yang lama
      daftarBaru = daftarBaru.map(j => 
        j.id === editIdLama ? { nama: inputNama, id: idBaru } : j
      );
    } else {
      // Mode Tambah: Cek apakah ID sudah ada
      if (daftarJemaat.find(j => j.id === idBaru)) {
        return alert("Kunci ID ini sudah ada di daftar! Silakan gunakan ID yang berbeda.");
      }
      daftarBaru.push({ nama: inputNama, id: idBaru });
    }

    setDaftarJemaat(daftarBaru);
    localStorage.setItem('masterDaftarJemaat', JSON.stringify(daftarBaru));
    
    // Bersihkan form
    batalEdit();
  };

  const hapusJemaat = (id) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus data ini dari daftar?")) {
      const daftarBaru = daftarJemaat.filter(j => j.id !== id);
      setDaftarJemaat(daftarBaru);
      localStorage.setItem('masterDaftarJemaat', JSON.stringify(daftarBaru));
      
      // Jika yang dihapus sedang dipilih di dropdown, kosongkan dropdown
      if (idGerejaInput === id) setIdGerejaInput('');
    }
  };

  const mulaiEdit = (jemaat) => {
    setInputNama(jemaat.nama);
    setInputId(jemaat.id);
    setEditIdLama(jemaat.id);
  };

  const batalEdit = () => {
    setInputNama('');
    setInputId('');
    setEditIdLama(null);
  };

  const handleTarikData = () => {
    if (!idGerejaInput) return alert("Silakan pilih Mata Jemaat terlebih dahulu dari dropdown!");
    tarikDataFirebase(idGerejaInput);
  };

  return (
    <div className="max-w-5xl space-y-6">
      
      {/* ========================================================= */}
      {/* HEADER DASHBOARD (DESAIN LAMA YANG DIPERTAHANKAN) */}
      {/* ========================================================= */}
      <div className="bg-white p-8 rounded-xl shadow-sm border border-[#e0e0e0]">
        <h2 className="text-2xl font-bold text-[#2c3e50] mb-2">Selamat Datang, Sekretaris! 📖</h2>
        <p className="text-[#34495e] mb-6">
          Ini adalah portal administrasi pusat. Silakan lakukan sinkronisasi ID untuk menarik data warta keuangan yang dikirimkan oleh bendahara secara real-time.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#f8f9fa] p-5 rounded-lg border border-[#e0e0e0]">
            <h3 className="font-bold text-[#2c3e50] mb-1">Status Sistem</h3>
            <p className="text-sm text-[#28a745] font-bold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#28a745]"></span> Database Online
            </p>
          </div>
          <div className="bg-[#f8f9fa] p-5 rounded-lg border border-[#e0e0e0]">
            <h3 className="font-bold text-[#2c3e50] mb-1">Memori Aktif</h3>
            <p className="text-sm text-[#7f8c8d]">
              Total Transaksi ditarik: <b className="text-[#007bff]">{transaksiGlobal.length}</b> baris data.
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* PANEL SINKRONISASI PUSAT (KINI MENGGUNAKAN DROPDOWN) */}
      {/* ========================================================= */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-200 bg-blue-50/30 flex flex-col md:flex-row gap-4 items-end">
        <div className="w-full md:w-1/2 flex flex-col">
          <label className="text-[14px] font-bold text-[#34495e] mb-2">Pilih Mata Jemaat untuk Sinkronisasi</label>
          <select 
            value={idGerejaInput}
            onChange={(e) => setIdGerejaInput(e.target.value)}
            className="bg-white border border-[#007bff] p-3 rounded-lg text-[16px] text-[#0d47a1] focus:ring-2 focus:ring-[#007bff] outline-none font-bold cursor-pointer"
          >
            <option value="" className="text-gray-500 font-normal">-- Pilih Mata Jemaat --</option>
            {daftarJemaat.map(j => (
              <option key={`opt-${j.id}`} value={j.id}>
                {j.nama} (ID: {j.id})
              </option>
            ))}
          </select>
        </div>
        <button 
          onClick={handleTarikData}
          disabled={loadingGlobal}
          className={`w-full md:w-auto px-8 py-3 rounded-lg font-bold text-white shadow-sm transition-opacity ${
            loadingGlobal ? 'bg-[#74b9ff]' : 'bg-[#007bff] hover:opacity-90'
          }`}
        >
          {loadingGlobal ? 'Menarik Data...' : '🔄 Tarik & Kunci Data'}
        </button>
      </div>

      {/* ========================================================= */}
      {/* PANEL MANAJEMEN DAFTAR MATA JEMAAT & ID (KOTAK BARU) */}
      {/* ========================================================= */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-[#e0e0e0]">
        <h3 className="text-lg font-bold text-[#2c3e50] mb-4 border-b border-[#eee] pb-2">Manajemen Daftar Mata Jemaat & Kunci ID</h3>
        
        {/* Kotak Form Tambah/Edit */}
        <div className="bg-[#f8f9fa] p-4 rounded-lg border border-[#e0e0e0] mb-5 flex flex-col md:flex-row gap-3 items-end">
          <div className="flex-1 w-full">
            <label className="text-xs font-bold text-[#7f8c8d] mb-1 block">Nama Mata Jemaat</label>
            <input 
              className="w-full border border-[#ced4da] p-2.5 rounded-md outline-none focus:border-[#007bff] text-sm font-bold text-[#333]" 
              placeholder="Contoh: Imanuel Koa" 
              value={inputNama} 
              onChange={e => setInputNama(e.target.value)} 
            />
          </div>
          <div className="flex-1 md:max-w-[250px] w-full">
            <label className="text-xs font-bold text-[#7f8c8d] mb-1 block">Kunci ID Sinkronisasi</label>
            <input 
              className="w-full border border-[#ced4da] p-2.5 rounded-md outline-none focus:border-[#007bff] text-sm font-bold text-[#1565c0] uppercase" 
              placeholder="Contoh: SION-123" 
              value={inputId} 
              onChange={e => setInputId(e.target.value.toUpperCase())} 
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            {editIdLama && (
              <button 
                className="bg-gray-500 text-white px-4 py-2.5 rounded-md font-bold hover:bg-gray-600 transition-colors" 
                onClick={batalEdit}
              >
                Batal
              </button>
            )}
            <button 
              className="flex-1 md:w-auto bg-[#28a745] text-white px-5 py-2.5 rounded-md font-bold hover:bg-[#218838] transition-colors" 
              onClick={simpanKeMaster}
            >
              {editIdLama ? '💾 Perbarui' : '➕ Tambah'}
            </button>
          </div>
        </div>

        {/* Kotak Tabel Daftar */}
        <div className="space-y-2">
          {daftarJemaat.length === 0 ? (
            <p className="text-sm text-gray-500 italic text-center py-4">Belum ada daftar mata jemaat. Silakan tambahkan di atas.</p>
          ) : (
            daftarJemaat.map(j => (
              <div key={j.id} className="flex justify-between items-center bg-white p-3 rounded-lg border border-[#e0e0e0] hover:bg-blue-50 transition-colors">
                <div className="flex flex-col">
                  <span className="font-bold text-[#2c3e50]">{j.nama}</span>
                  <span className="text-xs font-bold text-[#0d47a1] bg-[#e3f2fd] px-2 py-0.5 rounded-md self-start mt-1">ID: {j.id}</span>
                </div>
                <div className="flex gap-3">
                  <button 
                    className="text-blue-600 font-bold text-sm hover:text-blue-800" 
                    onClick={() => mulaiEdit(j)}
                  >
                    Edit
                  </button>
                  <button 
                    className="text-red-500 font-bold text-sm hover:text-red-700" 
                    onClick={() => hapusJemaat(j.id)}
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}