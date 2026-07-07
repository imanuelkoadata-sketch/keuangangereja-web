import React, { useState, useMemo } from 'react';

// KOD BARU: Hanya menerima prop transaksiGlobal
export default function CatatanKeuangan({ transaksiGlobal = [] }) {
  // State UI & Filter Tanggal
  const [tanggalSistem, setTanggalSistem] = useState(new Date());
  const [subTabAktif, setSubTabAktif] = useState('Harian');

  const namaBulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const namaHari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  const ubahBulan = (arah) => {
    const baru = new Date(tanggalSistem);
    baru.setMonth(baru.getMonth() + (arah === 'maju' ? 1 : -1));
    setTanggalSistem(baru);
  };

  const processedData = useMemo(() => {
    const bln = (tanggalSistem.getMonth() + 1).toString().padStart(2, '0');
    const thn = tanggalSistem.getFullYear();
    const targetBulan = `/${bln}/${thn}`;

    const dataBulanIni = transaksiGlobal.filter(item => item.tanggal && item.tanggal.includes(targetBulan));

    let pemTotal = 0;
    let pengTotal = 0;
    const groupedHarian = {};
    const katGrup = {};
    const mingguGrup = [
      { id: 'M1', nama: 'Minggu I (Tgl 1 - 7)', pem: 0, peng: 0 },
      { id: 'M2', nama: 'Minggu II (Tgl 8 - 14)', pem: 0, peng: 0 },
      { id: 'M3', nama: 'Minggu III (Tgl 15 - 21)', pem: 0, peng: 0 },
      { id: 'M4', nama: 'Minggu IV (Tgl 22 - 28)', pem: 0, peng: 0 },
      { id: 'M5', nama: 'Minggu V (Tgl 29 - 31)', pem: 0, peng: 0 },
    ];

    dataBulanIni.forEach(item => {
      const jenis = item.jenis || item.type; 
      const isPem = jenis === 'Penerimaan';
      const nom = parseInt(item.nominal) || 0;

      if (isPem) pemTotal += nom; else pengTotal += nom;

      if (!groupedHarian[item.tanggal]) {
        groupedHarian[item.tanggal] = { tanggal: item.tanggal, items: [], subPem: 0, subPeng: 0 };
      }
      groupedHarian[item.tanggal].items.push({ ...item, jenis });
      if (isPem) groupedHarian[item.tanggal].subPem += nom; else groupedHarian[item.tanggal].subPeng += nom;

      const tglAngka = parseInt(item.tanggal.split('/')[0], 10);
      let idx = tglAngka <= 7 ? 0 : tglAngka <= 14 ? 1 : tglAngka <= 21 ? 2 : tglAngka <= 28 ? 3 : 4;
      if (isPem) mingguGrup[idx].pem += nom; else mingguGrup[idx].peng += nom;

      if (!katGrup[item.kategori]) {
        katGrup[item.kategori] = { kategori: item.kategori, pem: 0, peng: 0, type: jenis };
      }
      if (isPem) katGrup[item.kategori].pem += nom; else katGrup[item.kategori].peng += nom;
    });

    const harianSorted = Object.values(groupedHarian).sort((a, b) => {
      const dayA = parseInt(a.tanggal.split('/')[0], 10);
      const dayB = parseInt(b.tanggal.split('/')[0], 10);
      return dayB - dayA;
    });

    const bulananSorted = Object.values(katGrup).sort((a, b) => a.kategori.localeCompare(b.kategori));

    return {
      totalPemasukan: pemTotal,
      totalPengeluaran: pengTotal,
      dataHarian: harianSorted,
      dataMingguan: mingguGrup,
      dataBulanan: bulananSorted
    };
  }, [transaksiGlobal, tanggalSistem]);


  const exportToCSV = () => {
    if (processedData.dataHarian.length === 0) {
      alert("Info: Tidak ada data transaksi di bulan ini untuk diekspor.");
      return;
    }

    let csvContent = "data:text/csv;charset=utf-8,No,Tanggal,Jenis,Mata Anggaran,Penerimaan,Pengeluaran,Keterangan\n";
    let no = 1;

    processedData.dataHarian.forEach(group => {
      [...group.items].reverse().forEach(item => {
        let kategoriBersih = item.kategori || '';
        if (kategoriBersih.includes('-')) {
          kategoriBersih = kategoriBersih.substring(kategoriBersih.indexOf('-') + 1).trim();
        }
        const pem = item.jenis === 'Penerimaan' ? item.nominal : 0;
        const peng = item.jenis === 'Pengeluaran' ? item.nominal : 0;
        const ket = (item.keterangan || '-').replace(/,/g, ' '); 

        csvContent += `${no++},${item.tanggal},${item.jenis},${kategoriBersih},${pem},${peng},${ket}\n`;
      });
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Catatan_Keuangan_${namaBulan[tanggalSistem.getMonth()]}_${tanggalSistem.getFullYear()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f4f6f9] max-w-2xl mx-auto shadow-md font-sans relative">
      
      {/* HEADER */}
      <div className="bg-[#d32f2f] flex flex-row items-center justify-between pt-6 pb-4 px-5">
        <div className="flex items-center">
          <button className="pr-5 cursor-pointer text-white text-2xl font-bold">{"<"}</button>
          <h1 className="text-xl font-bold text-white m-0">Catatan Keuangan</h1>
        </div>
        <div className="flex flex-row gap-5">
          <button onClick={exportToCSV} className="text-xl text-white cursor-pointer" title="Export CSV">📥</button>
        </div>
      </div>

      {/* MONTH BAR */}
      <div className="flex flex-row bg-[#b71c1c] items-center justify-between py-2 px-8">
        <button className="p-1 cursor-pointer" onClick={() => ubahBulan('mundur')}>
          <span className="text-white text-base font-bold">{"<<"}</span>
        </button>
        <span className="text-white text-base font-bold">
          {namaBulan[tanggalSistem.getMonth()]} {tanggalSistem.getFullYear()}
        </span>
        <button className="p-1 cursor-pointer" onClick={() => ubahBulan('maju')}>
          <span className="text-white text-base font-bold">{">>"}</span>
        </button>
      </div>

      {/* SUB TABS */}
      <div className="flex flex-row bg-white border-b border-gray-200">
        {['Harian', 'Mingguan', 'Bulanan'].map(tab => (
          <button 
            key={tab} 
            className={`flex-1 py-3 text-center cursor-pointer transition-colors ${subTabAktif === tab ? 'border-b-4 border-yellow-400' : ''}`}
            onClick={() => setSubTabAktif(tab)}
          >
            <span className={`text-sm font-bold ${subTabAktif === tab ? 'text-slate-800' : 'text-slate-400'}`}>
              {tab}
            </span>
          </button>
        ))}
      </div>

      {/* SUMMARY BOX */}
      <div className="flex flex-row bg-white m-4 p-4 rounded-lg justify-between border border-gray-200 shadow-sm">
        <div className="flex-1 flex flex-col items-center border-r border-gray-100">
          <span className="text-xs text-gray-500 font-bold mb-1">Pemasukan</span>
          <span className="text-sm font-black text-blue-600">{processedData.totalPemasukan.toLocaleString('id-ID')}</span>
        </div>
        <div className="flex-1 flex flex-col items-center border-r border-gray-100">
          <span className="text-xs text-gray-500 font-bold mb-1">Pengeluaran</span>
          <span className="text-sm font-black text-red-600">{processedData.totalPengeluaran.toLocaleString('id-ID')}</span>
        </div>
        <div className="flex-1 flex flex-col items-center">
          <span className="text-xs text-gray-500 font-bold mb-1">Sisa Saldo</span>
          <span className="text-sm font-black text-slate-800">
            {(processedData.totalPemasukan - processedData.totalPengeluaran).toLocaleString('id-ID')}
          </span>
        </div>
      </div>

      {/* LIST DATA */}
      <div className="flex-1 overflow-y-auto pb-24">
        
        {(subTabAktif === 'Harian' && processedData.dataHarian.length === 0) && (
          <p className="text-center mt-10 text-gray-500 italic px-8">Tidak ada catatan transaksi di bulan ini.</p>
        )}

        {subTabAktif === 'Harian' && processedData.dataHarian.map(group => {
          const [d, m, y] = group.tanggal.split('/');
          const dateObj = new Date(y, m - 1, d);
          const hari = namaHari[dateObj.getDay()];

          return (
            <div key={group.tanggal} className="mb-2.5 bg-white border-b border-gray-100 shadow-sm">
              <div className="bg-slate-100 p-2 text-center border-b border-gray-200">
                <span className="text-xs font-bold text-slate-700">
                  Masuk: Rp {group.subPem.toLocaleString('id-ID')}   |   Keluar: Rp {group.subPeng.toLocaleString('id-ID')}
                </span>
              </div>
              
              {group.items.map(trx => {
                const isPem = trx.jenis === 'Penerimaan';
                return (
                  <div key={trx.id || Math.random()} className="flex flex-row bg-white p-4 border-b border-gray-50 items-center hover:bg-slate-50 cursor-pointer transition-colors">
                    <div className="w-10 h-10 rounded-full bg-slate-200 flex flex-col justify-center items-center mr-4 shrink-0">
                      <span className="text-[10px] font-bold text-slate-600 -mb-0.5">{hari.substring(0,3)}</span>
                      <span className="text-sm font-bold text-slate-800">{d}</span>
                    </div>
                    <div className="flex-1 justify-center min-w-0 pr-2">
                      <h3 className="text-sm font-bold text-slate-800 truncate">{trx.kategori}</h3>
                      <p className="text-xs text-gray-500 mt-0.5 truncate">{trx.keterangan || '-'}</p>
                    </div>
                    <div className={`text-sm font-bold text-right shrink-0 ${isPem ? 'text-blue-600' : 'text-red-600'}`}>
                      {isPem ? '+' : '-'}Rp {trx.nominal.toLocaleString('id-ID')}
                    </div>
                  </div>
                )
              })}
            </div>
          )
        })}

        {subTabAktif === 'Mingguan' && processedData.dataMingguan.map(item => (
          <div key={item.id} className="flex flex-row bg-white p-4 border-b border-gray-100 items-center">
            <div className="flex-1 justify-center pl-2">
              <h3 className="text-sm font-bold text-slate-800">{item.nama}</h3>
              <p className="text-xs text-green-600 mt-1">Masuk: Rp {item.pem.toLocaleString('id-ID')}</p>
              <p className="text-xs text-red-600">Keluar: Rp {item.peng.toLocaleString('id-ID')}</p>
            </div>
            <div className="text-sm font-bold text-slate-800">
              Rp {(item.pem - item.peng).toLocaleString('id-ID')}
            </div>
          </div>
        ))}

        {subTabAktif === 'Bulanan' && processedData.dataBulanan.map(item => {
          const isPem = item.type === 'Penerimaan';
          return (
            <div key={item.kategori} className="flex flex-row bg-white p-4 border-b border-gray-100 items-center">
              <div className="flex-1 justify-center pl-2 pr-2 min-w-0">
                <h3 className="text-sm font-bold text-slate-800 truncate">{item.kategori}</h3>
                <p className="text-xs text-gray-500 mt-0.5">Jenis: {item.type}</p>
              </div>
              <div className={`text-sm font-bold shrink-0 ${isPem ? 'text-blue-600' : 'text-red-600'}`}>
                Rp {(isPem ? item.pem : item.peng).toLocaleString('id-ID')}
              </div>
            </div>
          )
        })}
      </div>

    </div>
  );
}