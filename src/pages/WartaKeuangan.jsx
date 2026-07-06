import { collection, getDocs, query, where } from 'firebase/firestore';
import { useState } from 'react';
import { db } from '../firebaseConfig'; 

export default function WartaKeuangan() {
  const [transaksi, setTransaksi] = useState([]);
  const [loading, setLoading] = useState(false);
  const [idGerejaInput, setIdGerejaInput] = useState('');

  const tarikDataWarta = async () => {
    if (!idGerejaInput) return alert("Masukkan ID Sinkronisasi terlebih dahulu!");
    
    setLoading(true);
    try {
      const q = query(collection(db, "transaksi"), where("id_gereja", "==", idGerejaInput));
      const querySnapshot = await getDocs(q);
      
      const dataWarta = [];
      querySnapshot.forEach((doc) => dataWarta.push({ id: doc.id, ...doc.data() }));
      
      dataWarta.sort((a, b) => b.waktu_input - a.waktu_input);
      setTransaksi(dataWarta);
    } catch (error) {
      console.error(error);
      alert("Gagal terhubung ke database.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl">
      {/* PANEL SINKRONISASI */}
      <div className="bg-white p-6 rounded-xl mb-6 shadow-sm border border-[#e0e0e0] flex flex-col md:flex-row gap-4 items-end">
        <div className="w-full md:w-1/2 flex flex-col">
          <label className="text-[14px] font-bold text-[#34495e] mb-2">ID Sinkronisasi Pusat</label>
          <input 
            type="text" 
            value={idGerejaInput}
            onChange={(e) => setIdGerejaInput(e.target.value.toUpperCase())}
            placeholder="Contoh: BZ-SION-9F2" 
            className="bg-[#f8f9fa] border border-[#ced4da] p-3 rounded-lg text-[16px] text-[#2c3e50] focus:ring-2 focus:ring-[#e74c3c] outline-none uppercase"
          />
        </div>
        <button 
          onClick={tarikDataWarta}
          disabled={loading}
          className={`w-full md:w-auto px-6 py-3 rounded-lg font-bold text-white shadow-sm ${loading ? 'bg-[#ff7979]' : 'bg-[#e74c3c] hover:opacity-90'}`}
        >
          {loading ? 'Menarik Data...' : '🔄 Tarik Warta Terbaru'}
        </button>
      </div>

      {/* TABEL DATA WARTA */}
      <div className="bg-white rounded-xl shadow-sm border border-[#e0e0e0] overflow-hidden">
        <div className="p-5 border-b border-[#f0f4f8] bg-white">
          <h2 className="text-[18px] font-bold text-[#2c3e50]">Daftar Transaksi (Warta)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#f0f4f8] bg-[#f8f9fa]">
                <th className="p-4 text-[14px] font-bold text-[#34495e]">Tanggal</th>
                <th className="p-4 text-[14px] font-bold text-[#34495e]">Jenis</th>
                <th className="p-4 text-[14px] font-bold text-[#34495e]">Mata Anggaran</th>
                <th className="p-4 text-[14px] font-bold text-[#34495e]">Keterangan</th>
                <th className="p-4 text-[14px] font-bold text-[#34495e] text-right">Nominal (Rp)</th>
              </tr>
            </thead>
            <tbody>
              {transaksi.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-[#7f8c8d] text-[15px] italic">
                    Belum ada data warta. Silakan masukkan ID dan Tarik Warta.
                  </td>
                </tr>
              ) : (
                transaksi.map((item) => (
                  <tr key={item.id} className="border-b border-[#f0f4f8] hover:bg-[#f8f9fa]">
                    <td className="p-4 text-[14px] font-medium text-[#2c3e50]">{item.tanggal}</td>
                    <td className="p-4 text-[14px]">
                      <span className={`px-3 py-1 rounded-md text-xs font-bold ${item.jenis === 'Penerimaan' ? 'bg-[#d4edda] text-[#155724]' : 'bg-[#f8d7da] text-[#721c24]'}`}>
                        {item.jenis}
                      </span>
                    </td>
                    <td className="p-4 text-[14px] font-bold text-[#2c3e50]">{item.kategori}</td>
                    <td className="p-4 text-[14px] text-[#7f8c8d]">{item.keterangan || '-'}</td>
                    <td className="p-4 text-[14px] font-bold text-right text-[#2c3e50]">
                      {item.nominal?.toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}