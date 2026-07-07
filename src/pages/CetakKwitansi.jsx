import React, { useState, useMemo } from 'react';

export default function CetakKwitansi({ 
  pengaturan = {}, 
  transaksiGlobal = [] 
}) {
  const [tanggalSistem, setTanggalSistem] = useState(new Date());
  const [terpilih, setTerpilih] = useState([]);
  
  // State Dialog Keterangan
  const [modalTujuanVisible, setModalTujuanVisible] = useState(false);
  const [tujuanPembayaran, setTujuanPembayaran] = useState('');

  const namaBulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const bulan = tanggalSistem.getMonth() + 1;
  const tahun = tanggalSistem.getFullYear();

  const ubahBulan = (arah) => {
    const baru = new Date(tanggalSistem);
    baru.setMonth(baru.getMonth() + (arah === 'maju' ? 1 : -1));
    setTanggalSistem(baru);
    setTerpilih([]); // Reset pilihan jika pindah bulan
  };

  // ----------------------------------------------------------------------
  // PUSAT LOGIKA: Filter khusus Pengeluaran untuk bulan yang dipilih
  // ----------------------------------------------------------------------
  const dataTransaksi = useMemo(() => {
    const blnStr = bulan.toString().padStart(2, '0');
    const targetBulan = `/${blnStr}/${tahun}`;

    const hasil = [];
    (transaksiGlobal || []).forEach(item => {
      const jenis = item.jenis || item.type;
      
      // Ambil transaksi Pengeluaran saja di bulan berjalan
      if (jenis === 'Pengeluaran' && item.tanggal && item.tanggal.includes(targetBulan)) {
        hasil.push({ 
          ...item, 
          nominalInt: parseInt(item.nominal) || 0 
        });
      }
    });

    // Urutkan dari yang terbaru dimasukkan (menyerupai ORDER BY id DESC)
    return hasil.sort((a, b) => b.waktu_input - a.waktu_input);
  }, [transaksiGlobal, tanggalSistem]);

  const togglePilih = (item) => {
    if (terpilih.includes(item.id)) {
      setTerpilih(terpilih.filter(id => id !== item.id));
    } else {
      setTerpilih([...terpilih, item.id]);
    }
  };

  // Fungsi pengubah angka menjadi huruf (DNA asli)
  const terbilang = (angka) => {
    const h = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas"];
    if (angka < 12) return h[angka];
    if (angka < 20) return terbilang(angka - 10) + " Belas";
    if (angka < 100) return terbilang(Math.floor(angka / 10)) + " Puluh " + terbilang(angka % 10);
    if (angka < 200) return "Seratus " + terbilang(angka - 100);
    if (angka < 1000) return terbilang(Math.floor(angka / 100)) + " Ratus " + terbilang(angka % 100);
    if (angka < 2000) return "Seribu " + terbilang(angka - 1000);
    if (angka < 1000000) return terbilang(Math.floor(angka / 1000)) + " Ribu " + terbilang(angka % 1000);
    if (angka < 1000000000) return terbilang(Math.floor(angka / 1000000)) + " Juta " + terbilang(angka % 1000000);
    return "";
  };

  const bukaDialogTujuan = () => {
    if (terpilih.length === 0) {
      alert('Pilih minimal 1 transaksi untuk dicetak.');
      return;
    }

    if (terpilih.length === 1) {
      const item = dataTransaksi.find(i => i.id === terpilih[0]);
      let defaultNama = item.kategori || '';
      if (defaultNama.includes(' - ')) {
        defaultNama = defaultNama.split(' - ').slice(1).join(' - ').trim();
      }
      setTujuanPembayaran(defaultNama);
    } else {
      setTujuanPembayaran('');
    }
    setModalTujuanVisible(true);
  };

  const cetakKwitansiMassa = () => {
    if (!tujuanPembayaran.trim()) {
      alert('Harap isi deskripsi Untuk Pembayaran Apa terlebih dahulu.');
      return;
    }

    try {
      const dataPrint = dataTransaksi.filter(item => terpilih.includes(item.id));
      let totalNominal = 0;

      const barisHtml = dataPrint.map((item, index) => {
        totalNominal += item.nominalInt;
        let namaAnggaran = item.kategori || '';
        if (namaAnggaran.includes(' - ')) {
           namaAnggaran = namaAnggaran.split(' - ').slice(1).join(' - ').trim();
        }
        return `<tr><td style="padding: 5px 0;">${index + 1}. ${namaAnggaran}</td><td class="text-right" style="padding: 5px 0;">Rp ${item.nominalInt.toLocaleString('id-ID')}</td></tr>`;
      }).join('');

      const tglItem = dataPrint[0].tanggal;

      const htmlContent = `
        <html>
          <head>
            <title>Cetak Kwitansi</title>
            <style>
              body { font-family: Helvetica, sans-serif; padding: 30px; font-size: 14px; }
              .kwitansi-box { border: 2px solid #000; padding: 25px; border-radius: 10px; }
              h1 { text-align: center; text-decoration: underline; margin-bottom: 30px; font-size: 22px; }
              .row { margin-bottom: 15px; font-size: 15px; }
              .label { display: inline-block; width: 180px; font-weight: bold; }
              .terbilang-box { background-color: #f2f2f2; padding: 10px; font-style: italic; font-weight: bold; border: 1px dashed #000; margin: 20px 0; }
              .footer { width: 100%; margin-top: 40px; border: none; }
              .footer td { text-align: center; width: 50%; vertical-align: top; border: none; }
              .text-right { text-align: right; }
              .bold { font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="kwitansi-box">
              <h1>KWITANSI PEMBAYARAN</h1>
              <div class="row"><span class="label">Telah Terima Dari</span>: Bendahara Mata Jemaat ${pengaturan.nama_mata_jemaat || pengaturan.nama_jemaat || ''}</div>
              <div class="row"><span class="label">Untuk Pembayaran</span>: <span style="font-weight: bold;">${tujuanPembayaran}</span></div>
              
              <table style="width: 100%; margin-top: 15px; border-top: 1px solid #000; padding-top: 10px;">
                ${barisHtml}
              </table>
              
              <div class="terbilang-box">Terbilang: # ${terbilang(totalNominal)} Rupiah #</div>
              
              <table class="footer">
                <tr>
                  <td>
                    <span style="font-size: 18px; font-weight: bold;">Rp ${totalNominal.toLocaleString('id-ID')}</span>
                    <br><br><br>
                    Yang Menerima,<br><br><br><br>
                    <b><u>( ........................................ )</u></b>
                  </td>
                  <td>
                    Tanggal: ${tglItem}<br><br><br>
                    Bendahara Jemaat,<br><br><br><br>
                    <b><u>${pengaturan.nama_bendahara || '.............................'}</u></b>
                  </td>
                </tr>
              </table>
            </div>
          </body>
        </html>
      `;

      setModalTujuanVisible(false);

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
      alert('Terjadi kesalahan cetak.'); 
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f4f6f9] max-w-2xl mx-auto shadow-md relative">
      
      {/* HEADER */}
      <div className="bg-[#d32f2f] flex flex-row items-center justify-between pt-6 pb-4 px-5">
        <button onClick={() => window.history.back()} className="pr-5 cursor-pointer">
          <span className="text-white text-2xl font-bold">{"<"}</span>
        </button>
        <h1 className="text-xl font-bold text-white m-0">Cetak Kwitansi</h1>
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
      
      {/* LIST KARTU TRANSAKSI */}
      <div className="flex-1 overflow-y-auto pb-6">
        {dataTransaksi.map((item) => {
          let namaAnggaran = item.kategori || '';
          if (namaAnggaran.includes(' - ')) {
             namaAnggaran = namaAnggaran.split(' - ').slice(1).join(' - ').trim();
          }
          const isSelected = terpilih.includes(item.id);

          return (
            <div 
              key={item.id} 
              onClick={() => togglePilih(item)}
              className={`flex flex-row p-4 mx-4 mt-2.5 rounded-lg items-center border cursor-pointer transition-colors ${isSelected ? 'border-[#28a745] bg-[#eaffea]' : 'bg-white border-[#e0e0e0] hover:bg-slate-50'}`}
            >
              {/* Checkbox Lingkaran */}
              <div className={`w-6 h-6 rounded-full border-2 mr-4 flex justify-center items-center shrink-0 transition-colors ${isSelected ? 'border-[#28a745]' : 'border-[#ccc]'}`}>
                {isSelected && <div className="w-3.5 h-3.5 rounded-full bg-[#28a745]" />}
              </div>
              
              <div className="flex-1 min-w-0 pr-2">
                <p className="text-[11px] text-[#7f8c8d] mb-0.5 truncate">
                  {item.tanggal} - {item.keterangan !== '-' ? item.keterangan : ''}
                </p>
                <h3 className="text-sm font-bold text-[#34495e] truncate">{namaAnggaran}</h3>
                <p className="text-[13px] text-[#d32f2f] font-bold mt-1">
                  Rp {item.nominalInt.toLocaleString('id-ID')}
                </p>
              </div>
            </div>
          );
        })}

        {dataTransaksi.length === 0 && (
          <div className="py-10 text-center text-gray-400 italic text-sm">
            Tidak ada data pengeluaran di bulan ini.
          </div>
        )}
      </div>

      {/* FAB / TOMBOL CETAK BAWAH */}
      <button 
        className="bg-[#28a745] hover:bg-[#218838] p-4 mx-4 mb-10 rounded-lg flex justify-center items-center border border-[#218838] transition-colors cursor-pointer shadow-sm disabled:opacity-50"
        onClick={bukaDialogTujuan}
      >
        <span className="text-white font-bold text-base">
          🖨️ Cetak Kwitansi Terpilih ({terpilih.length})
        </span>
      </button>

      {/* MODAL / DIALOG KETERANGAN */}
      {modalTujuanVisible && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-sm bg-white p-5 rounded-lg border border-[#ccc] shadow-lg flex flex-col">
            <h2 className="text-lg font-bold text-[#2c3e50] mb-1 text-center">Deskripsi Pembayaran</h2>
            <p className="text-xs text-gray-600 mb-4 text-center">Untuk keperluan pembayaran apa?</p>
            
            <textarea 
              className="bg-[#f8f9fa] border border-[#ccc] rounded-md p-2.5 h-20 resize-none mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Contoh: Pembelian ATK Gereja / Biaya Komuni / dll..."
              value={tujuanPembayaran}
              onChange={(e) => setTujuanPembayaran(e.target.value)}
            />

            <div className="flex flex-row gap-2.5">
              <button 
                className="flex-1 bg-[#e74c3c] hover:bg-red-600 text-white text-sm p-3 rounded-md transition-colors"
                onClick={() => setModalTujuanVisible(false)}
              >
                Batal
              </button>
              <button 
                className="flex-1 bg-[#28a745] hover:bg-green-600 text-white font-bold text-sm p-3 rounded-md transition-colors"
                onClick={cetakKwitansiMassa}
              >
                Cetak
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}