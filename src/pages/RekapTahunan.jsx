import React, { useState, useMemo } from 'react';

export default function RekapTahunan({ transaksiGlobal = [] }) {
  const [tahunSistem, setTahunSistem] = useState(new Date().getFullYear());
  const [bulanAwal, setBulanAwal] = useState(1);
  const [bulanAkhir, setBulanAkhir] = useState(12);
  
  const namaBulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  // PUSAT LOGIKA: Filter & Hitung Data dari memori web (transaksiGlobal)
  const { ringkasanUI, dataExcel } = useMemo(() => {
    let totalMasuk = 0;
    let totalKeluar = 0;
    let laporanDetail = [];

    (transaksiGlobal || []).forEach(trx => {
      if (!trx.tanggal) return;
      const [d, m, y] = trx.tanggal.split('/');
      const tahunTrx = parseInt(y, 10);
      const bulanTrx = parseInt(m, 10);
      
      // Adaptasi jenis transaksi dari Firebase (Penerimaan / Pengeluaran)
      const jenis = trx.jenis || trx.type; 
      const isPem = jenis === 'Penerimaan';

      // Jika tahun cocok dan masuk rentang bulan
      if (tahunTrx === tahunSistem && bulanTrx >= bulanAwal && bulanTrx <= bulanAkhir) {
        const nominal = parseInt(trx.nominal) || 0;
        
        if (isPem) totalMasuk += nominal;
        else totalKeluar += nominal;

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
          laporanDetail.push({ kode_ma: kodeMA, mata_anggaran: namaMA, total: 0 });
          index = laporanDetail.length - 1;
        }

        laporanDetail[index].total += nominal;
      }
    });

    laporanDetail.sort((a,b) => String(a.kode_ma).localeCompare(String(b.kode_ma)));

    return {
      ringkasanUI: { masuk: totalMasuk, keluar: totalKeluar },
      dataExcel: laporanDetail
    };
  }, [transaksiGlobal, tahunSistem, bulanAwal, bulanAkhir]);

  const eksporDataCSV = () => {
    if (dataExcel.length === 0) {
      alert("Info: Tidak ada data transaksi di rentang waktu ini.");
      return;
    }

    let csvContent = "No,Kode M.A,Mata Anggaran,Jumlah,Persen (%)\n";
    dataExcel.forEach((item, index) => {
      // Hilangkan koma pada nama anggaran agar tidak merusak format CSV
      let namaAman = item.mata_anggaran.replace(/,/g, ' ');
      csvContent += `${index + 1},${item.kode_ma},${namaAman},${item.total},100%\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Rekap_${namaBulan[bulanAwal-1]}-${namaBulan[bulanAkhir-1]}_${tahunSistem}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f4f6f9] max-w-2xl mx-auto shadow-md font-sans">
      
      {/* HEADER */}
      <div className="bg-[#d32f2f] flex flex-row items-center justify-between pt-6 pb-4 px-5">
        <button onClick={() => window.history.back()} className="pr-5 cursor-pointer">
          <span className="text-white text-2xl font-bold">{"<"}</span>
        </button>
        <h1 className="text-xl font-bold text-white m-0">Rekap Akumulasi</h1>
        <button onClick={eksporDataCSV} className="pl-5 cursor-pointer text-white text-xl" title="Unduh CSV">
          📥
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

      {/* TAMPILAN KARTU RINGKASAN */}
      <div className="flex-1 overflow-y-auto p-4 pb-12">
        <div className="bg-white p-5 rounded-lg border border-[#e0e0e0] shadow-sm">
          <h3 className="text-base font-bold text-[#2c3e50] text-center mb-4 pb-3 border-b border-[#eee]">
            Ringkasan {namaBulan[bulanAwal - 1]} - {namaBulan[bulanAkhir - 1]} {tahunSistem}
          </h3>
          
          <div className="flex justify-between items-center mb-3">
             <span className="text-sm text-[#555]">Total Pemasukan</span>
             <span className="text-base font-bold text-[#007bff]">Rp {ringkasanUI.masuk.toLocaleString('id-ID')}</span>
          </div>
          
          <div className="flex justify-between items-center mb-3">
             <span className="text-sm text-[#555]">Total Pengeluaran</span>
             <span className="text-base font-bold text-[#d32f2f]">Rp {ringkasanUI.keluar.toLocaleString('id-ID')}</span>
          </div>

          <div className="flex justify-between items-center pt-3 mt-2 border-t border-[#eee]">
             <span className="text-sm font-bold text-[#333]">Sisa Saldo Rentang Ini</span>
             <span className="text-lg font-bold text-[#28a745]">Rp {(ringkasanUI.masuk - ringkasanUI.keluar).toLocaleString('id-ID')}</span>
          </div>
          
          <p className="text-[11px] text-[#7f8c8d] italic mt-5 text-center leading-relaxed">
            *Ketuk ikon buku/unduh (📥) di pojok kanan atas untuk mengunduh rincian detail per Mata Anggaran dalam format Excel/CSV.
          </p>
        </div>
      </div>

    </div>
  );
}