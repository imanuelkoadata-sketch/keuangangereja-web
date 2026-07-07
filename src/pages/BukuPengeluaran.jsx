import React, { useState, useMemo } from 'react';

export default function BukuPengeluaran({ 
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
  // PUSAT LOGIKA: Filter khusus Pengeluaran dan Pembersihan String Kategori
  // ----------------------------------------------------------------------
  const { dataTampil, totalKas } = useMemo(() => {
    const blnStr = bulan.toString().padStart(2, '0');
    const targetBulan = `/${blnStr}/${tahun}`; // Format pencarian: /05/2026

    let total = 0;
    const olahanData = [];

    (transaksiGlobal || []).forEach(item => {
      const jenis = item.jenis || item.type;
      
      // Hanya ambil transaksi Pengeluaran di bulan dan tahun yang sesuai
      if (jenis === 'Pengeluaran' && item.tanggal && item.tanggal.includes(targetBulan)) {
        const nominalInt = parseInt(item.nominal) || 0;
        total += nominalInt;

        // Membersihkan string kategori (Membuang kode anggaran di depan)
        let uraian = item.kategori || '';
        if (uraian.includes(' - ')) {
           uraian = uraian.split(' - ').slice(1).join(' - ').substring(3).trim();
        }

        // Simpan hari untuk keperluan sorting
        const hari = parseInt(item.tanggal.split('/')[0]) || 0;
        
        olahanData.push({ 
          ...item, 
          uraianBersih: uraian, 
          nominalInt,
          hari 
        });
      }
    });

    // Urutkan dari tanggal terkecil ke terbesar (ASC)
    olahanData.sort((a, b) => a.hari - b.hari);

    return {
      dataTampil: olahanData,
      totalKas: total
    };
  }, [transaksiGlobal, tanggalSistem]);


  const cetakPDF = () => {
    try {
      const tglAkhirBulan = new Date(tahun, bulan, 0).getDate();
      
      const barisTabel = dataTampil.map((item, index) => `
        <tr>
          <td style="text-align: center;">${index + 1}</td>
          <td style="text-align: center;">${item.tanggal}</td>
          <td>${item.uraianBersih}</td>
          <td style="text-align: right;">${item.nominalInt.toLocaleString('id-ID')}</td>
          <td></td> <td></td> <td></td> 
        </tr>
      `).join('');

      const htmlContent = `
        <html>
          <head>
            <title>Buku Pengeluaran ${namaBulan[bulan-1]} ${tahun}</title>
            <style>
              @page { size: A4 portrait; margin: 15px 20px; }
              body { font-family: Helvetica, sans-serif; font-size: 11px; }
              table { width: 100%; border-collapse: collapse; }
              th, td { border: 1px solid #000; padding: 6px; }
              th { background-color: #f2f2f2; text-align: center; }
              .text-right { text-align: right; font-weight: bold; }
              .kop-tabel { border: none; width: auto; font-size: 12px; margin: 0 auto; text-align: left; }
              .kop-tabel td { border: none; padding: 2px 10px 2px 0; font-weight: bold; text-align: left; }
              .ttd-box { width: 100%; margin-top: 30px; border: none; }
              .ttd-box td { border: none; text-align: center; height: 80px; vertical-align: bottom; }
            </style>
          </head>
          <body>
            <table>
              <thead>
                <tr>
                  <td colspan="7" style="border: none; padding: 0 0 15px 0;">
                    <table style="width: 100%; border: none;">
                      <tr>
                        <td style="width: 25%; border: none;"></td>
                        <td style="width: 50%; border: none; text-align: center;">
                          <h2 style="margin: 0 0 10px 0;">BUKU PENGELUARAN</h2>
                          <table class="kop-tabel">
                            <tr><td>Klasis</td><td>: ${pengaturan.nama_klasis || ''}</td></tr>
                            <tr><td>Jemaat</td><td>: ${pengaturan.nama_jemaat || ''}</td></tr>
                            ${pengaturan.nama_mata_jemaat ? `<tr><td>Mata Jemaat</td><td>: ${pengaturan.nama_mata_jemaat}</td></tr>` : ''}
                            <tr><td>Bulan</td><td>: ${namaBulan[bulan-1]} ${tahun}</td></tr>
                          </table>
                        </td>
                        <td style="width: 25%; border: none; text-align: right; vertical-align: bottom; font-weight: bold; font-size: 12px;">
                          Hal : .................
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <th rowspan="2" style="width: 4%;">No</th>
                  <th rowspan="2" style="width: 12%;">Tanggal</th>
                  <th rowspan="2" style="width: 32%;">Uraian</th>
                  <th rowspan="2" style="width: 14%;">Jumlah (Rp)</th>
                  <th colspan="2" style="width: 22%;">Penerima</th>
                  <th rowspan="2" style="width: 16%;">Keterangan</th>
                </tr>
                <tr>
                  <th style="width: 11%;">Nama</th>
                  <th style="width: 11%;">Tdt</th>
                </tr>
              </thead>
              <tbody>
                ${barisTabel}
                <tr>
                  <td colspan="3" class="text-right">TOTAL PENGELUARAN</td>
                  <td class="text-right">${totalKas.toLocaleString('id-ID')}</td>
                  <td colspan="3"></td>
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
      alert('Tidak dapat mencetak PDF.'); 
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f4f6f9] max-w-2xl mx-auto shadow-md">
      
      {/* HEADER */}
      <div className="bg-[#d32f2f] flex flex-row items-center justify-between pt-6 pb-4 px-5">
        <button onClick={() => window.history.back()} className="pr-5 cursor-pointer">
          <span className="text-white text-2xl font-bold">{"<"}</span>
        </button>
        <h1 className="text-xl font-bold text-white m-0">Buku Pengeluaran</h1>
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
      
      {/* TABLE CONTAINER */}
      <div className="flex-1 overflow-y-auto bg-white m-4 rounded-lg p-3 border border-[#e0e0e0] shadow-sm">
        {dataTampil.map((item, idx) => (
          <div key={idx} className="flex flex-row border-b border-gray-200 py-3 items-center hover:bg-slate-50">
            <span className="flex-[0.6] text-[13px] text-slate-700">
              {item.tanggal.substring(0,5)}
            </span>
            <span className="flex-[2] text-[13px] text-slate-700 pr-2 line-clamp-2 leading-snug">
              {item.uraianBersih}
            </span>
            <span className="flex-[1] text-[13px] text-right font-bold text-[#d32f2f]">
              Rp {item.nominalInt.toLocaleString('id-ID')}
            </span>
          </div>
        ))}

        {dataTampil.length === 0 && (
          <div className="py-6 text-center text-gray-400 italic text-sm">
            Tidak ada pengeluaran di bulan ini.
          </div>
        )}
      </div>

      {/* TOTAL BOX */}
      <div className="bg-[#fbe5d6] p-4 mx-4 mb-3 rounded-lg flex justify-end border border-[#f5c6cb]">
        <span className="font-bold text-base text-[#d32f2f]">
          TOTAL: Rp {totalKas.toLocaleString('id-ID')}
        </span>
      </div>

      {/* PRINT BUTTON */}
      <button 
        className="bg-[#d32f2f] hover:bg-[#bd2130] p-4 mx-4 mb-10 rounded-lg flex justify-center items-center border border-[#bd2130] transition-colors cursor-pointer shadow-sm"
        onClick={cetakPDF}
      >
        <span className="text-white font-bold text-base">🖨️ Cetak PDF</span>
      </button>
      
    </div>
  );
}