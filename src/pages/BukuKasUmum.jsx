import React, { useState, useEffect, useMemo } from 'react';

export default function BukuKasUmum({ 
  pengaturan = {}, 
  transaksiGlobal = [], // Suplai data dari Firebase (App.jsx)
  onBack 
}) {
  const [tanggalSistem, setTanggalSistem] = useState(new Date());

  const namaBulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const bulan = tanggalSistem.getMonth() + 1;
  const tahun = tanggalSistem.getFullYear();

  const ubahBulan = (arah) => {
    const baru = new Date(tanggalSistem);
    baru.setMonth(baru.getMonth() + (arah === 'maju' ? 1 : -1));
    setTanggalSistem(baru);
  };

  // ----------------------------------------------------------------------
  // PUSAT LOGIKA: Kalkulasi Saldo Awal & Mutasi BKU via In-Memory (useMemo)
  // ----------------------------------------------------------------------
  const bkuData = useMemo(() => {
    let sAwal = 0;
    let totalDebet = 0;
    let totalKredit = 0;
    
    // Batas waktu untuk filter
    const awalBulanIni = new Date(tahun, bulan - 1, 1).getTime();
    const akhirBulanIni = new Date(tahun, bulan, 0, 23, 59, 59).getTime();

    const transaksiBulanIni = [];

    // 1. Pilah Transaksi (Saldo Awal vs Bulan Berjalan)
    (transaksiGlobal || []).forEach(item => {
      if (!item.tanggal) return;

      const [d, m, y] = item.tanggal.split('/');
      const waktuTrx = new Date(y, m - 1, d).getTime();
      
      const jenis = item.jenis || item.type;
      const nom = parseInt(item.nominal) || 0;
      const isPem = jenis === 'Penerimaan';

      if (waktuTrx < awalBulanIni) {
        // Kalkulasi Saldo Awal (semua bulan sebelum bulan yang dipilih)
        if (isPem) sAwal += nom; else sAwal -= nom;
      } else if (waktuTrx >= awalBulanIni && waktuTrx <= akhirBulanIni) {
        // Simpan transaksi bulan ini untuk diolah
        transaksiBulanIni.push({ ...item, isPem, nom, day: parseInt(d) });
      }
    });

    // Urutkan transaksi bulan berjalan berdasarkan tanggal
    transaksiBulanIni.sort((a, b) => a.day - b.day);

    // 2. Olah Data Bulan Berjalan (Hitung Saldo Berjalan / sBerjalan)
    let sBerjalan = sAwal;
    const olahanBulanIni = transaksiBulanIni.map(item => {
      if (item.isPem) {
        sBerjalan += item.nom;
        totalDebet += item.nom;
      } else {
        sBerjalan -= item.nom;
        totalKredit += item.nom;
      }

      // Logika pemecahan string Kategori/Mata Anggaran (sesuai DNA offline)
      let kodeMA = '';
      let uraian = item.keterangan !== '-' ? item.keterangan : '';
      
      if (item.kategori && item.kategori.includes(' - ')) {
         const anggaran = item.kategori.split(' - ').slice(1).join(' - ').trim();
         kodeMA = anggaran.substring(0,3).trim();
         uraian = anggaran.substring(3).trim();
      }

      return { ...item, kodeMA, uraian, sBerjalan };
    });

    return {
      saldoAwal: sAwal,
      dataBKU: olahanBulanIni,
      totalDebet,
      totalKredit
    };
  }, [transaksiGlobal, tanggalSistem]); // Hanya dihitung ulang jika data / bulan berubah


  const cetakPDF = () => {
    try {
      const tglAkhirBulan = new Date(tahun, bulan, 0).getDate();
      
      // Susun Baris Saldo Awal
      let htmlBaris = `
        <tr>
          <td class="text-center"></td>
          <td class="text-center">01/${bulan.toString().padStart(2,'0')}</td>
          <td></td><td></td><td></td>
          <td>Saldo Awal Bulan Ini</td>
          <td class="text-right"></td><td class="text-right"></td>
          <td class="text-right bold">${bkuData.saldoAwal.toLocaleString('id-ID')}</td>
        </tr>
      `;

      // Susun Baris Transaksi
      bkuData.dataBKU.forEach((item, index) => {
        const nilaiDebet = item.isPem ? item.nom : 0;
        const nilaiKredit = !item.isPem ? item.nom : 0;

        htmlBaris += `
          <tr>
            <td class="text-center">${index + 1}</td>
            <td class="text-center">${item.tanggal.substring(0,5)}</td>
            <td></td><td></td>
            <td class="text-center">${item.kodeMA}</td>
            <td>${item.uraian}</td>
            <td class="text-right">${nilaiDebet > 0 ? nilaiDebet.toLocaleString('id-ID') : ''}</td>
            <td class="text-right">${nilaiKredit > 0 ? nilaiKredit.toLocaleString('id-ID') : ''}</td>
            <td class="text-right bold">${item.sBerjalan.toLocaleString('id-ID')}</td>
          </tr>
        `;
      });

      // Template HTML 100% DNA Offline
      const htmlContent = `
        <html>
          <head>
            <title>BKU ${namaBulan[bulan-1]} ${tahun}</title>
            <style>
              @page { size: A4 portrait; margin: 15px; }
              body { font-family: Helvetica, sans-serif; font-size: 8.5px; }
              table { width: 100%; border-collapse: collapse; margin-top: 10px; table-layout: fixed; }
              th, td { border: 1px solid #000; padding: 4px; word-wrap: break-word; }
              th { background-color: #f2f2f2; text-align: center; }
              .text-right { text-align: right; }
              .text-center { text-align: center; }
              .bold { font-weight: bold; }
              .ttd-box { width: 100%; margin-top: 20px; border: none; font-size: 11px; }
              .ttd-box td { border: none; text-align: center; height: 70px; vertical-align: bottom; }
            </style>
          </head>
          <body>
            <h2 style="text-align: center; margin:0; font-size: 16px;">BUKU KAS UMUM</h2>
            <p style="text-align: center; margin:5px 0; font-size: 12px;">Mata Jemaat: ${pengaturan.nama_mata_jemaat || pengaturan.nama_jemaat || '...'} | Periode: ${namaBulan[bulan-1]} ${tahun}</p>
            <table>
              <thead>
                <tr>
                  <th rowspan="2" style="width: 4%;">No</th>
                  <th rowspan="2" style="width: 7%;">Tgl</th>
                  <th colspan="2" style="width: 14%;">Nomor Bukti</th>
                  <th rowspan="2" style="width: 8%;">Kode M.A.</th>
                  <th rowspan="2" style="width: 31%;">Uraian</th>
                  <th rowspan="2" style="width: 12%;">Debet</th>
                  <th rowspan="2" style="width: 12%;">Kredit</th>
                  <th rowspan="2" style="width: 12%;">Saldo</th>
                </tr>
                <tr><th>Debet</th><th>Kredit</th></tr>
              </thead>
              <tbody>
                ${htmlBaris}
                <tr style="background-color: #e8f8f5;" class="bold">
                  <td colspan="6" class="text-right">TOTAL BULAN INI:</td>
                  <td class="text-right">${bkuData.totalDebet.toLocaleString('id-ID')}</td>
                  <td class="text-right">${bkuData.totalKredit.toLocaleString('id-ID')}</td>
                  <td class="text-right">${(bkuData.saldoAwal + bkuData.totalDebet - bkuData.totalKredit).toLocaleString('id-ID')}</td>
                </tr>
              </tbody>
            </table>
            <table class="ttd-box">
              <tr>
                <td width="50%">Mengetahui,<br>Ketua Majelis Jemaat<br><br><br><br><b><u>${pengaturan.nama_ketua_majelis || '.......................'}</u></b></td>
                <td width="50%">........................, ${tglAkhirBulan} ${namaBulan[bulan-1]} ${tahun}<br>Bendahara Jemaat<br><br><br><br><b><u>${pengaturan.nama_bendahara || '.......................'}</u></b></td>
              </tr>
            </table>
          </body>
        </html>
      `;

      // Render dan Cetak via Browser
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
          printWindow.onafterprint = () => printWindow.close();
        }, 250);
      } else {
        alert('Gagal mencetak. Pastikan pop-up browser tidak diblokir.');
      }
    } catch (error) { 
      alert('Terjadi kesalahan pada saat mencetak BKU.'); 
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f4f6f9] max-w-2xl mx-auto shadow-md">
      
      {/* HEADER */}
      <div className="bg-[#d32f2f] flex flex-row items-center justify-between pt-6 pb-4 px-5">
        <button onClick={onBack} className="pr-5 cursor-pointer">
          <span className="text-white text-2xl font-bold">{"<"}</span>
        </button>
        <h1 className="text-xl font-bold text-white m-0">Buku Kas Umum</h1>
        <div className="w-8" /> {/* Placeholder untuk spacing */}
      </div>

      {/* MONTH BAR */}
      <div className="flex flex-row bg-[#b71c1c] py-3 px-8 justify-between items-center">
        <button className="p-1 cursor-pointer" onClick={() => ubahBulan('mundur')}>
          <span className="text-white text-lg font-bold">{"<<"}</span>
        </button>
        <span className="text-white text-base font-bold">
          {namaBulan[bulan-1]} {tahun}
        </span>
        <button className="p-1 cursor-pointer" onClick={() => ubahBulan('maju')}>
          <span className="text-white text-lg font-bold">{">>"}</span>
        </button>
      </div>
      
      {/* TABLE CONTAINER */}
      <div className="flex-1 overflow-y-auto bg-white m-4 rounded-lg p-3 border border-[#e0e0e0] shadow-sm">
        
        {/* Row Saldo Awal */}
        <div className="flex flex-row border-b border-gray-200 py-3 items-center">
          <span className="flex-[2] text-[13px] font-bold text-[#17a2b8]">Saldo Awal Bulan Ini</span>
          <span className="flex-[1] text-[13px] text-right font-bold text-[#17a2b8]">
            Rp {bkuData.saldoAwal.toLocaleString('id-ID')}
          </span>
        </div>

        {/* Rows Transaksi */}
        {bkuData.dataBKU.map((item, idx) => (
          <div key={idx} className="flex flex-row border-b border-gray-200 py-3 items-center hover:bg-slate-50">
            <span className="flex-[0.5] text-[13px] text-slate-700">
              {item.tanggal.substring(0,5)}
            </span>
            <span className="flex-[1.8] text-[13px] text-slate-700 pr-2 line-clamp-2 leading-snug">
              ({item.kodeMA}) {item.uraian}
            </span>
            <span className={`flex-[1.2] text-[13px] text-right font-bold ${item.isPem ? 'text-[#28a745]' : 'text-[#d32f2f]'}`}>
               {item.isPem ? '+' : '-'} Rp {item.nom.toLocaleString('id-ID')}
            </span>
          </div>
        ))}

        {bkuData.dataBKU.length === 0 && (
          <div className="py-6 text-center text-gray-400 italic text-sm">
            Belum ada transaksi pada bulan ini.
          </div>
        )}
      </div>

      {/* PRINT BUTTON */}
      <button 
        className="bg-[#17a2b8] hover:bg-[#138496] p-4 m-4 mb-10 rounded-lg flex justify-center items-center border border-[#138496] transition-colors cursor-pointer shadow-sm"
        onClick={cetakPDF}
      >
        <span className="text-white font-bold text-base">🖨️ Cetak PDF BKU (A4 Portrait)</span>
      </button>
      
    </div>
  );
}