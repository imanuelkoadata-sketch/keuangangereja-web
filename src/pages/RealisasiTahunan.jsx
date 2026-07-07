import React, { useState, useMemo } from 'react';

export default function RealisasiTahunan({ transaksiGlobal = [] }) {
  const [tahunSistem, setTahunSistem] = useState(new Date().getFullYear());
  const [bulanAwal, setBulanAwal] = useState(1);
  const [bulanAkhir, setBulanAkhir] = useState(12);
  const namaBulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const namaBulanPendek = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  // PUSAT LOGIKA: Meniru filter & agregasi matriks SQLite ke In-Memory JS
  const { ringkasanBulan, dataExcel, kolomDinamis } = useMemo(() => {
    let arrBulanUI = [];
    let kolomBulanArr = [];
    for (let i = bulanAwal; i <= bulanAkhir; i++) {
       arrBulanUI.push({ bulan: i, masuk: 0, keluar: 0 });
       kolomBulanArr.push(i);
    }

    let laporanDetail = [];
    
    // Saring transaksi hanya untuk tahunSistem
    (transaksiGlobal || []).forEach(trx => {
      if (!trx.tanggal) return;
      
      const [d, m, y] = trx.tanggal.split('/');
      const tahunTrx = parseInt(y, 10);
      const bulanTrx = parseInt(m, 10);
      const jenis = trx.jenis || trx.type; // Adaptasi format
      const isPem = jenis === 'Penerimaan';

      // Jika tahun cocok dan bulan masuk rentang filter
      if (tahunTrx === tahunSistem && bulanTrx >= bulanAwal && bulanTrx <= bulanAkhir) {
        
        const nominal = parseInt(trx.nominal) || 0;
      
        // 1. Masukkan ke ringkasan UI per Bulan
        let uiIndex = arrBulanUI.findIndex(b => b.bulan === bulanTrx);
        if (uiIndex !== -1) {
           if (isPem) arrBulanUI[uiIndex].masuk += nominal;
           else arrBulanUI[uiIndex].keluar += nominal;
        }

        // 2. Susun untuk Matriks Laporan (Excel/CSV)
        let kodeMA = '';
        let namaMA = trx.kategori || 'Tanpa Kategori';

        if (trx.kategori && trx.kategori.includes(' - ')) {
           const splitKat = trx.kategori.split(' - ');
           if (splitKat.length > 1) {
               const anggaranUtuh = splitKat.slice(1).join(' - ').trim();
               kodeMA = anggaranUtuh.substring(0,3).trim();
               namaMA = anggaranUtuh.substring(3).replace(/^[-\s]+/, '').trim() || namaMA;
           }
        }

        let index = laporanDetail.findIndex(l => {
           return (l.kode_ma !== '' && l.kode_ma === kodeMA) || l.mata_anggaran === namaMA;
        });

        if (index === -1) {
          let newRow = { kode_ma: kodeMA, mata_anggaran: namaMA, total: 0 };
          kolomBulanArr.forEach(b => newRow[`bulan_${b}`] = 0);
          laporanDetail.push(newRow);
          index = laporanDetail.length - 1;
        }

        laporanDetail[index].total += nominal;
        laporanDetail[index][`bulan_${bulanTrx}`] += nominal;
      }
    });
    laporanDetail.sort((a,b) => String(a.kode_ma).localeCompare(String(b.kode_ma)));

    return {
      ringkasanBulan: arrBulanUI,
      dataExcel: laporanDetail,
      kolomDinamis: kolomBulanArr
    };
  }, [transaksiGlobal, tahunSistem, bulanAwal, bulanAkhir]);

  const eksporDataCSV = () => {
    if (dataExcel.length === 0) {
      alert("Info: Tidak ada data transaksi di rentang waktu ini.");
      return;
    }

    // Header CSV Dinamis mengikuti bulan
    let headerStr = "No,Kode M.A,Mata Anggaran";
    kolomDinamis.forEach(b => headerStr += `,${namaBulanPendek[b-1]}`);
    headerStr += ",Jumlah\n";

    let isiStr = "";
    dataExcel.forEach((item, index) => {
      let baris = `${index + 1},${item.kode_ma},${item.mata_anggaran.replace(/,/g, ' ')}`;
      kolomDinamis.forEach(b => baris += `,${item[`bulan_${b}`]}`);
      baris += `,${item.total}\n`;
      isiStr += baris;
    });

    const csvContent = "data:text/csv;charset=utf-8," + headerStr + isiStr;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Realisasi_${namaBulanPendek[bulanAwal-1]}-${namaBulanPendek[bulanAkhir-1]}_${tahunSistem}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f4f6f9] max-w-2xl mx-auto shadow-md">
      
      {/* HEADER */}
      <div className="bg-[#d32f2f] flex flex-row items-center justify-between pt-6 pb-4 px-5">
        <button onClick={() => window.history.back()} className="pr-5 cursor-pointer">
          <span className="text-white text-2xl font-bold">{"<"}</span>
        </button>
        <h1 className="text-xl font-bold text-white m-0">Rincian Realisasi</h1>
        <button onClick={eksporDataCSV} className="pl-5 cursor-pointer text-white text-xl" title="Unduh CSV">
          📥 {/* Ikon Unduh Diperbaiki */}
        </button>
      </div>

      {/* YEAR BAR */}
      <div className="flex flex-row bg-[#b71c1c] py-3 px-8 justify-between items-center">
        <button className="p-1 cursor-pointer" onClick={() => setTahunSistem(prev => prev - 1)}>
          <span className="text-white text-lg font-bold">{"<<"}</span>
        </button>
        <span className="text-white text-base font-bold">Tahun {tahunSistem}</span>
        <button className="p-1 cursor-pointer" onClick={() => setTahunSistem(prev => prev + 1)}>
          <span className="text-white text-lg font-bold">{">>"}</span>
        </button>
      </div>

      {/* FILTER RENTANG BULAN */}
      <div className="bg-white p-4 border-b border-[#ddd] shadow-sm">
        <p className="text-xs font-bold text-[#7f8c8d] mb-3">Filter Rentang Bulan:</p>
        <div className="flex items-center gap-3">
          <select 
            className="flex-1 p-3 bg-[#f8f9fa] border border-[#ddd] rounded-lg text-sm font-bold text-[#333] outline-none"
            value={bulanAwal}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              if (val > bulanAkhir) setBulanAkhir(val);
              setBulanAwal(val);
            }}
          >
            {namaBulan.map((bln, idx) => (
              <option key={`awal-${idx}`} value={idx + 1}>{bln}</option>
            ))}
          </select>
          
          <span className="font-bold text-[#7f8c8d]">s/d</span>
          
          <select 
            className="flex-1 p-3 bg-[#f8f9fa] border border-[#ddd] rounded-lg text-sm font-bold text-[#333] outline-none"
            value={bulanAkhir}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              if (val < bulanAwal) alert("Bulan akhir tidak boleh mendahului bulan awal.");
              else setBulanAkhir(val);
            }}
          >
            {namaBulan.map((bln, idx) => (
              <option key={`akhir-${idx}`} value={idx + 1}>{bln}</option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-xs text-[#7f8c8d] italic mt-4 text-center px-6">
        *Ketuk ikon unduh (📥) di pojok kanan atas untuk mengekstrak tabel matriks (CSV) per bulan.
      </p>

      {/* DAFTAR KARTU RINGKASAN */}
      <div className="flex-1 overflow-y-auto p-4 pb-12">
        {ringkasanBulan.map((item) => (
          <div key={item.bulan} className="bg-white mb-4 rounded-lg overflow-hidden border border-[#e0e0e0] shadow-sm">
            <div className="bg-[#e9ecef] p-3 border-b border-[#ddd]">
              <h3 className="text-[15px] font-bold text-[#2c3e50] text-center">Bulan {namaBulan[item.bulan - 1]}</h3>
            </div>
            <div className="flex justify-between p-3 border-b border-[#f4f6f9]">
              <span className="text-sm font-semibold text-[#555]">Pemasukan</span>
              <span className="text-[15px] font-bold text-[#007bff]">Rp {item.masuk.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between p-3">
              <span className="text-sm font-semibold text-[#555]">Pengeluaran</span>
              <span className="text-[15px] font-bold text-[#d32f2f]">Rp {item.keluar.toLocaleString('id-ID')}</span>
            </div>
          </div>
        ))}
      </div>
      
    </div>
  );
}