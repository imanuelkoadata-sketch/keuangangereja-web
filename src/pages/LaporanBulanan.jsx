import React, { useState, useMemo } from 'react';

export default function LaporanBulanan({ 
  pengaturan = {}, 
  transaksiGlobal = [] 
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
  // PUSAT LOGIKA: Kalkulasi Saldo Lalu & Pemetaan Matriks Mingguan (M1-M5)
  // ----------------------------------------------------------------------
  const ringkasanData = useMemo(() => {
    let sLalu = 0;
    let pemRekap = {};
    let pengRekap = {};
    let pemTotal = 0;
    let pengTotal = 0;

    const awalBulanIni = new Date(tahun, bulan - 1, 1).getTime();
    const akhirBulanIni = new Date(tahun, bulan, 0, 23, 59, 59).getTime();

    (transaksiGlobal || []).forEach(item => {
      if (!item.tanggal) return;

      const [dStr, mStr, yStr] = item.tanggal.split('/');
      const d = parseInt(dStr, 10);
      const m = parseInt(mStr, 10);
      const y = parseInt(yStr, 10);
      const waktuTrx = new Date(y, m - 1, d).getTime();

      const jenis = item.jenis || item.type;
      const isPem = jenis === 'Penerimaan';
      const nom = parseInt(item.nominal) || 0;

      // 1. Kalkulasi Saldo Kas Bulan Lalu
      if (waktuTrx < awalBulanIni) {
        if (isPem) sLalu += nom; else sLalu -= nom;
      } 
      // 2. Pemetaan Transaksi Bulan Berjalan
      else if (waktuTrx >= awalBulanIni && waktuTrx <= akhirBulanIni) {
        let kodeMA = '';
        let namaMA = item.kategori || '';
        let katInduk = 'Lainnya';

        // Memecah format "Kategori - 101 Nama Anggaran"
        if (namaMA.includes(' - ')) {
          const splitKat = namaMA.split(' - ');
          katInduk = splitKat[0].trim();
          const anggaranUtuh = splitKat.slice(1).join(' - ').trim();
          kodeMA = anggaranUtuh.substring(0, 3).trim();
          namaMA = anggaranUtuh.substring(3).trim();
        }

        const targetRekap = isPem ? pemRekap : pengRekap;
        
        if (!targetRekap[item.kategori]) {
          targetRekap[item.kategori] = { 
            kode: kodeMA, 
            nama: namaMA, 
            kat: katInduk, 
            originalCode: item.kategori, 
            m: [0, 0, 0, 0, 0], 
            total: 0 
          };
        }

        // Penentuan Minggu ke berapa (M1 - M5)
        let mIdx = d <= 7 ? 0 : d <= 14 ? 1 : d <= 21 ? 2 : d <= 28 ? 3 : 4;
        
        targetRekap[item.kategori].m[mIdx] += nom;
        targetRekap[item.kategori].total += nom;

        if (isPem) pemTotal += nom; else pengTotal += nom;
      }
    });

    // Fungsi pembantu untuk mengurutkan array objek
    const olahArray = (rekaps) => Object.values(rekaps).sort((a,b) => a.originalCode.localeCompare(b.originalCode));

    return {
      saldoLalu: sLalu,
      pem: { arr: olahArray(pemRekap), grandTotal: pemTotal },
      peng: { arr: olahArray(pengRekap), grandTotal: pengTotal }
    };
  }, [transaksiGlobal, tanggalSistem]);

  const saldoAkhir = ringkasanData.saldoLalu + ringkasanData.pem.grandTotal - ringkasanData.peng.grandTotal;


  const cetakPDF = () => {
    try {
      const tglAkhirBulan = new Date(tahun, bulan, 0).getDate();
      const urutanStandar = ['rutin', 'non rutin', 'ke sinode', 'ke klasis', 'ke wilayah/jemaat', 'mata jemaat'];
      
      const prosesGrup = (dataArray, warnaHeader, warnaSub) => {
         const kategoriUnik = [...new Set(dataArray.map(i => i.kat))].sort((a, b) => {
            const strA = a.toLowerCase().replace(/\s*\/\s*/g, '/').trim();
            const strB = b.toLowerCase().replace(/\s*\/\s*/g, '/').trim();

            let idxA = urutanStandar.indexOf(strA); 
            let idxB = urutanStandar.indexOf(strB);
            
            if (idxA === -1) idxA = 99; 
            if (idxB === -1) idxB = 99;
           
            if (idxA === idxB) return a.localeCompare(b);
            return idxA - idxB;
         });
         
         let html = '';
         kategoriUnik.forEach(katName => {
            const items = dataArray.filter(i => i.kat === katName);
            let subTotal = 0; let barisHtml = '';
            items.forEach(item => {
               subTotal += item.total;
               barisHtml += `
                  <tr>
                    <td style="text-align:center;">${item.kode}</td>
                    <td>${item.nama}</td>
                    <td class="text-right">${item.m[0] > 0 ? item.m[0].toLocaleString('id-ID') : '-'}</td>
                    <td class="text-right">${item.m[1] > 0 ? item.m[1].toLocaleString('id-ID') : '-'}</td>
                    <td class="text-right">${item.m[2] > 0 ? item.m[2].toLocaleString('id-ID') : '-'}</td>
                    <td class="text-right">${item.m[3] > 0 ? item.m[3].toLocaleString('id-ID') : '-'}</td>
                    <td class="text-right">${item.m[4] > 0 ? item.m[4].toLocaleString('id-ID') : '-'}</td>
                    <td class="text-right bold">${item.total.toLocaleString('id-ID')}</td>
                  </tr>
               `;
            });
            html += `
              <tr class="bold" style="background-color: ${warnaHeader};"><td colspan="8">Kelompok: ${katName}</td></tr>
              ${barisHtml}
              <tr class="bold" style="background-color: ${warnaSub};">
                <td colspan="2">Sub Total ${katName}</td><td colspan="5"></td><td class="text-right">Rp ${subTotal.toLocaleString('id-ID')}</td>
              </tr>
            `;
         });
         return html;
      };

      const htmlContent = `
        <html>
          <head>
            <title>Laporan Bulanan ${namaBulan[bulan-1]} ${tahun}</title>
            <style>
              @page { size: A4 portrait; margin: 15px 20px; }
              body { font-family: Helvetica, sans-serif; font-size: 10px; }
              table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
              th, td { border: 1px solid #000; padding: 4px 2px; }
              th { background-color: #f2f2f2; text-align: center; }
              .text-right { text-align: right; }
              .bold { font-weight: bold; }
              .bg-section { background-color: #f9f9f9; font-weight: bold; text-align: center; font-size: 11px;}
              .recap-table { width: 100%; border-collapse: collapse; margin-top: 25px; margin-bottom: 25px; page-break-inside: avoid; }
              .recap-table td, .recap-table th { padding: 6px; border: 1px solid #000; font-size: 11px; }
              .ttd-box { width: 100%; margin-top: 20px; border: none; page-break-inside: avoid; }
              .ttd-box td { border: none; text-align: center; height: 75px; vertical-align: bottom; font-size: 11px; }
            </style>
          </head>
          <body>
            <div style="text-align: center; margin-bottom: 15px;">
              <h2 style="margin: 0; font-size: 14px;">LAPORAN BULANAN MATA JEMAAT ${pengaturan.nama_mata_jemaat?.toUpperCase() || pengaturan.nama_jemaat?.toUpperCase() || ''}</h2>
              <p style="margin: 3px 0; font-size: 12px;">Periode Laporan: ${namaBulan[bulan-1]} ${tahun}</p>
            </div>
            <table>
              <thead>
                <tr>
                  <th rowspan="2" style="width: 7%;">KODE<br>M.A</th>
                  <th rowspan="2" style="width: 25%;">URAIAN / MATA ANGGARAN</th>
                  <th colspan="5" style="width: 48%;">REKAPITULASI MINGGUAN</th>
                  <th rowspan="2" style="width: 20%;">JUMLAH (Rp)</th>
                </tr>
                <tr><th>M1</th><th>M2</th><th>M3</th><th>M4</th><th>M5</th></tr>
              </thead>
              <tbody>
                <tr class="bg-section"><td colspan="8">I. PENDAPATAN BULAN INI</td></tr>
                ${prosesGrup(ringkasanData.pem.arr, '#f1f8ff', '#e8f4f8')}
                <tr class="bold" style="background-color: #d1ecf1; font-size:11px;"><td colspan="7">TOTAL SELURUH PENDAPATAN (I)</td><td class="text-right">Rp ${ringkasanData.pem.grandTotal.toLocaleString('id-ID')}</td></tr>

                <tr class="bg-section"><td colspan="8">II. PENGELUARAN BULAN INI</td></tr>
                ${prosesGrup(ringkasanData.peng.arr, '#fdf2f2', '#fce8e6')}
                <tr class="bold" style="background-color: #f8d7da; font-size:11px;"><td colspan="7">TOTAL SELURUH PENGELUARAN (II)</td><td class="text-right">Rp ${ringkasanData.peng.grandTotal.toLocaleString('id-ID')}</td></tr>
              </tbody>
            </table>

            <table class="recap-table">
              <thead>
                <tr style="background-color: #e9ecef; font-weight: bold; text-align: center;">
                  <th style="width: 5%;">No</th>
                  <th style="width: 65%; text-align: left;">Uraian Rekapitulasi Saldo Kas Berjalan</th>
                  <th style="width: 30%; text-align: right;">Jumlah (Rp)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style="text-align: center; font-weight:bold;">1</td>
                  <td style="font-weight:bold;">Saldo Kas Bulan Lalu (Bulan Sebelumnya)</td>
                  <td style="text-align: right; font-weight: bold; color: #17a2b8;">Rp ${ringkasanData.saldoLalu.toLocaleString('id-ID')}</td>
                </tr>
                <tr>
                  <td style="text-align: center;">2</td>
                  <td>Total Seluruh Penerimaan/Pendapatan Bulan Ini (I)</td>
                  <td style="text-align: right; font-weight: bold; color: #007bff;">Rp ${ringkasanData.pem.grandTotal.toLocaleString('id-ID')}</td>
                </tr>
                <tr>
                  <td style="text-align: center;">3</td>
                  <td>Total Seluruh Pengeluaran/Belanja Bulan Ini (II)</td>
                  <td style="text-align: right; font-weight: bold; color: #d32f2f;">Rp ${ringkasanData.peng.grandTotal.toLocaleString('id-ID')}</td>
                </tr>
                <tr style="background-color: #fff2cc; font-weight: bold;">
                  <td style="text-align: center; font-size: 12px;">4</td>
                  <td style="font-size: 12px;">SISA SALDO KAS BERJALAN BULAN INI (1 + 2 - 3)</td>
                  <td style="text-align: right; font-size: 12.5px; color: #28a745;">Rp ${saldoAkhir.toLocaleString('id-ID')}</td>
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
      alert('Terjadi kesalahan saat mencetak laporan.'); 
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f4f6f9] max-w-2xl mx-auto shadow-md relative">
      
      {/* HEADER */}
      <div className="bg-[#d32f2f] flex flex-row items-center justify-between pt-6 pb-4 px-5">
        <button onClick={() => window.history.back()} className="pr-5 cursor-pointer">
          <span className="text-white text-2xl font-bold">{"<"}</span>
        </button>
        <h1 className="text-xl font-bold text-white m-0">Laporan Bulanan</h1>
        <div className="w-8" />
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
      
      {/* KARTU PRATINJAU SALDO */}
      <div className="flex-1 overflow-y-auto bg-white m-4 rounded-lg p-5 border border-[#e0e0e0] shadow-sm">
        <h2 className="font-bold text-base text-[#2c3e50] mb-4 border-b border-[#eee] pb-2">
          Pratinjau Saldo Kas Berjalan:
        </h2>
        
        <div className="flex justify-between mb-3 text-sm">
          <span className="text-[#333]">Saldo Bulan Lalu:</span>
          <span className="font-bold text-[#17a2b8]">Rp {ringkasanData.saldoLalu.toLocaleString('id-ID')}</span>
        </div>
        
        <div className="flex justify-between mb-3 text-sm">
          <span className="text-[#333]">Penerimaan Bulan Ini (I):</span>
          <span className="font-bold text-[#007bff]">Rp {ringkasanData.pem.grandTotal.toLocaleString('id-ID')}</span>
        </div>
        
        <div className="flex justify-between mb-3 text-sm">
          <span className="text-[#333]">Pengeluaran Bulan Ini (II):</span>
          <span className="font-bold text-[#d32f2f]">Rp {ringkasanData.peng.grandTotal.toLocaleString('id-ID')}</span>
        </div>
        
        <div className="border-b border-[#ccc] my-4" />
        
        <div className="flex justify-between text-sm">
          <span className="text-[15px] font-bold text-[#28a745]">SISA SALDO KAS:</span>
          <span className="text-[16px] font-black text-[#28a745]">
             Rp {saldoAkhir.toLocaleString('id-ID')}
          </span>
        </div>
      </div>

      {/* PRINT BUTTON */}
      <button 
        className="bg-[#6f42c1] hover:bg-[#5a32a3] p-4 mx-4 mb-10 rounded-lg flex justify-center items-center border border-[#5a32a3] transition-colors cursor-pointer shadow-sm"
        onClick={cetakPDF}
      >
        <span className="text-white font-bold text-base">🖨️ Cetak PDF Laporan</span>
      </button>

    </div>
  );
}