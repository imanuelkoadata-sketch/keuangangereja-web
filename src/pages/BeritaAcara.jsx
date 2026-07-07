import React, { useState, useEffect, useMemo } from 'react';

// Komponen InputLembar tetap di luar untuk optimasi RAM
const InputLembar = ({ pecahan, valState, setValState }) => (
  <div className="flex items-center mb-2 px-2">
    <span className="w-20 text-sm font-bold text-gray-800">{pecahan}</span>
    <input 
      type="number"
      className="flex-1 bg-gray-50 border border-gray-300 py-1.5 px-3 rounded-md text-center text-base font-bold outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
      placeholder="0" 
      value={valState} 
      onChange={(e) => setValState(e.target.value)} 
    />
    <span className="w-16 text-right text-sm text-gray-500">
      {parseInt(pecahan.replace('.','')) >= 1000 && pecahan !== '1.000' ? 'lembar' : 'keping'}
    </span>
  </div>
);

export default function BeritaAcaraScreen({ 
  pengaturan = {}, 
  transaksiGlobal = [], // Disesuaikan menggunakan 1 pintu data Firebase
  onBack 
}) {
  const [tanggalSistem, setTanggalSistem] = useState(new Date());

  const [namaJemaat, setNamaJemaat] = useState(pengaturan.nama_jemaat || '...');
  const [namaKetuaMajelis, setNamaKetuaMajelis] = useState(pengaturan.nama_ketua_majelis || '...');
  const [namaBendahara, setNamaBendahara] = useState(pengaturan.nama_bendahara || '...');

  const [k100, setK100] = useState('');
  const [k50, setK50] = useState('');
  const [k20, setK20] = useState('');
  const [k10, setK10] = useState('');
  const [k5, setK5] = useState('');
  const [k2, setK2] = useState('');
  const [k1, setK1] = useState('');

  const [l1000, setL1000] = useState('');
  const [l500, setL500] = useState('');
  const [l200, setL200] = useState('');
  const [l100, setL100] = useState('');

  const namaBulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const namaHari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  useEffect(() => {
    if (pengaturan.nama_jemaat) setNamaJemaat(pengaturan.nama_jemaat);
    if (pengaturan.nama_ketua_majelis) setNamaKetuaMajelis(pengaturan.nama_ketua_majelis);
    if (pengaturan.nama_bendahara) setNamaBendahara(pengaturan.nama_bendahara);
  }, [pengaturan]);

  const ubahBulan = (arah) => {
    const baru = new Date(tanggalSistem);
    baru.setMonth(baru.getMonth() + (arah === 'maju' ? 1 : -1));
    setTanggalSistem(baru);
  };

  // ----------------------------------------------------------------------
  // PUSAT LOGIKA: Membaca transaksiGlobal Firebase untuk Kalkulasi Buku BAP
  // ----------------------------------------------------------------------
  const dataBuku = useMemo(() => {
    let sAwal = 0; 
    let tPem = 0; 
    let tPeng = 0;

    const awalBulanIni = new Date(tanggalSistem.getFullYear(), tanggalSistem.getMonth(), 1).getTime();
    const akhirBulanIni = new Date(tanggalSistem.getFullYear(), tanggalSistem.getMonth() + 1, 0, 23, 59, 59).getTime();

    (transaksiGlobal || []).forEach(item => {
      if (!item.tanggal) return;

      // Parsing "DD/MM/YYYY"
      const [d, m, y] = item.tanggal.split('/');
      const waktuTrx = new Date(y, m - 1, d).getTime();
      
      const jenis = item.jenis || item.type;
      const nom = parseInt(item.nominal) || 0;
      const isPem = jenis === 'Penerimaan';

      // Jika transaksi terjadi SEBELUM bulan yang dipilih -> Masuk ke Saldo Awal (Bulan Lalu)
      if (waktuTrx < awalBulanIni) {
        if (isPem) sAwal += nom;
        else sAwal -= nom;
      } 
      // Jika transaksi terjadi PADA bulan yang dipilih -> Masuk Mutasi Bulan Ini
      else if (waktuTrx >= awalBulanIni && waktuTrx <= akhirBulanIni) {
        if (isPem) tPem += nom;
        else tPeng += nom;
      }
    });

    return {
      saldoAwal: sAwal,
      totalPenerimaan: tPem,
      totalPengeluaran: tPeng,
      saldoBuku: sAwal + tPem - tPeng
    };
  }, [transaksiGlobal, tanggalSistem]);


  const val = (v) => parseInt(v) || 0;

  const totalKertas = (val(k100)*100000) + (val(k50)*50000) + (val(k20)*20000) + (val(k10)*10000) + (val(k5)*5000) + (val(k2)*2000) + (val(k1)*1000);
  const totalLogam = (val(l1000)*1000) + (val(l500)*500) + (val(l200)*200) + (val(l100)*100);
  const totalFisik = totalKertas + totalLogam;
  
  const selisih = totalFisik - dataBuku.saldoBuku;

  const cetakPDF = () => {
    const tglTerakhir = new Date(tanggalSistem.getFullYear(), tanggalSistem.getMonth() + 1, 0);
    const strHariTerakhir = namaHari[tglTerakhir.getDay()];
    const strTanggalTerakhir = tglTerakhir.getDate();
    const strBulan = namaBulan[tglTerakhir.getMonth()];
    const strTahun = tglTerakhir.getFullYear();
    
    const formatBlnSblm = new Date(tanggalSistem.getFullYear(), tanggalSistem.getMonth() - 1, 1);
    const namaBulanSebelumnya = namaBulan[formatBlnSblm.getMonth()];

    const htmlContent = `
      <html>
        <head>
          <title>BAP ${strBulan} ${strTahun}</title>
          <style>
            @page { margin: 30px; }
            body { font-family: Helvetica, sans-serif; font-size: 13px; color: #000; line-height: 1.5; }
            h2 { text-align: center; font-size: 18px; text-decoration: underline; margin-bottom: 30px; }
            .content-text { margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
            td { padding: 4px; vertical-align: top; border: none; }
            .td-label { width: 25%; }
            .td-colon { width: 2%; }
            .td-value { width: 43%; }
            .td-nominal { width: 30%; text-align: right; }
            .bold { font-weight: bold; }
            .box-fisik { border: 1px solid #000; padding: 10px; margin-bottom: 20px; }
            .table-fisik { width: 80%; margin-left: 10%; }
            .table-fisik td { padding: 3px; }
            .border-bottom { border-bottom: 1px solid #000 !important; }
            .text-right { text-align: right; }
            .ttd-box { width: 100%; margin-top: 50px; }
            .ttd-box td { text-align: center; vertical-align: bottom; height: 100px; font-size: 13px; }
          </style>
        </head>
        <body>
          <h2>BERITA ACARA PERHITUNGAN UANG KAS</h2>
          <div class="content-text">
            Pada hari ini, <b>${strHariTerakhir}</b> Tanggal <b>${strTanggalTerakhir}</b> Bulan <b>${strBulan}</b> Tahun <b>${strTahun}</b>, 
            buku kas ini ditutup dan terdapat keadaan sebagai berikut:
          </div>
          <div class="bold" style="margin-bottom: 5px;">1. Menurut Buku:</div>
          <table>
            <tr><td class="td-label">a. Saldo ${namaBulanSebelumnya} ${strTahun}</td><td class="td-colon"></td><td class="td-value"></td><td class="td-nominal">= Rp. ${dataBuku.saldoAwal.toLocaleString('id-ID')}</td></tr>
            <tr><td class="td-label">b. Jumlah Penerimaan</td><td class="td-colon"></td><td class="td-value">01 s/d ${strTanggalTerakhir} ${strBulan}</td><td class="td-nominal">= Rp. ${dataBuku.totalPenerimaan.toLocaleString('id-ID')}</td></tr>
            <tr><td class="td-label">c. Jumlah Pengeluaran</td><td class="td-colon"></td><td class="td-value">01 s/d ${strTanggalTerakhir} ${strBulan}</td><td class="td-nominal border-bottom">= Rp. ${dataBuku.totalPengeluaran.toLocaleString('id-ID')}</td></tr>
            <tr><td class="td-label bold">d. Saldo ${strBulan} ${strTahun}</td><td class="td-colon"></td><td class="td-value">Menurut Buku</td><td class="td-nominal bold">= Rp. ${dataBuku.saldoBuku.toLocaleString('id-ID')}</td></tr>
          </table>
          
          <div class="bold" style="margin-top: 20px; margin-bottom: 5px;">2. Uang Kas Fisik:</div>
          <div class="box-fisik">
            <div class="bold">a. Uang Kertas</div>
            <table class="table-fisik">
              <tr><td>Pecahan</td><td>100.000</td><td>:</td><td style="text-align:center">${val(k100)}</td><td>lembar</td><td class="text-right">= Rp. ${(val(k100)*100000).toLocaleString('id-ID')}</td></tr>
              <tr><td>Pecahan</td><td>50.000</td><td>:</td><td style="text-align:center">${val(k50)}</td><td>lembar</td><td class="text-right">= Rp. ${(val(k50)*50000).toLocaleString('id-ID')}</td></tr>
              <tr><td>Pecahan</td><td>20.000</td><td>:</td><td style="text-align:center">${val(k20)}</td><td>lembar</td><td class="text-right">= Rp. ${(val(k20)*20000).toLocaleString('id-ID')}</td></tr>
              <tr><td>Pecahan</td><td>10.000</td><td>:</td><td style="text-align:center">${val(k10)}</td><td>lembar</td><td class="text-right">= Rp. ${(val(k10)*10000).toLocaleString('id-ID')}</td></tr>
              <tr><td>Pecahan</td><td>5.000</td><td>:</td><td style="text-align:center">${val(k5)}</td><td>lembar</td><td class="text-right">= Rp. ${(val(k5)*5000).toLocaleString('id-ID')}</td></tr>
              <tr><td>Pecahan</td><td>2.000</td><td>:</td><td style="text-align:center">${val(k2)}</td><td>lembar</td><td class="text-right">= Rp. ${(val(k2)*2000).toLocaleString('id-ID')}</td></tr>
              <tr><td>Pecahan</td><td>1.000</td><td>:</td><td style="text-align:center">${val(k1)}</td><td>lembar</td><td class="text-right border-bottom">= Rp. ${(val(k1)*1000).toLocaleString('id-ID')}</td></tr>
              <tr><td colspan="5" class="text-right bold">Sub Total Kertas</td><td class="text-right bold">= Rp. ${totalKertas.toLocaleString('id-ID')}</td></tr>
            </table>
            
            <div class="bold" style="margin-top: 15px;">b. Uang Logam</div>
            <table class="table-fisik">
              <tr><td>Pecahan</td><td>1.000</td><td>:</td><td style="text-align:center">${val(l1000)}</td><td>keping</td><td class="text-right">= Rp. ${(val(l1000)*1000).toLocaleString('id-ID')}</td></tr>
              <tr><td>Pecahan</td><td>500</td><td>:</td><td style="text-align:center">${val(l500)}</td><td>keping</td><td class="text-right">= Rp. ${(val(l500)*500).toLocaleString('id-ID')}</td></tr>
              <tr><td>Pecahan</td><td>200</td><td>:</td><td style="text-align:center">${val(l200)}</td><td>keping</td><td class="text-right">= Rp. ${(val(l200)*200).toLocaleString('id-ID')}</td></tr>
              <tr><td>Pecahan</td><td>100</td><td>:</td><td style="text-align:center">${val(l100)}</td><td>keping</td><td class="text-right border-bottom">= Rp. ${(val(l100)*100).toLocaleString('id-ID')}</td></tr>
              <tr><td colspan="5" class="text-right bold">Sub Total Logam</td><td class="text-right bold">= Rp. ${totalLogam.toLocaleString('id-ID')}</td></tr>
            </table>
            
            <table style="margin-top: 15px; margin-bottom: 0;">
              <tr><td class="td-label bold" style="font-size: 14px;">Total Uang Kas Fisik</td><td class="td-colon"></td><td class="td-value"></td><td class="td-nominal bold" style="font-size: 14px;">= Rp. ${totalFisik.toLocaleString('id-ID')}</td></tr>
            </table>
          </div>
          
          <table>
            <tr><td class="td-label bold">3. Selisih Kas</td><td class="td-colon">:</td><td class="td-value bold">(Fisik - Buku)</td><td class="td-nominal bold">= Rp. ${selisih.toLocaleString('id-ID')}</td></tr>
          </table>
          <div style="font-style: italic; margin-left: 27%; font-size: 11px;">* Jika selisih Rp 0, berarti pembukuan dan fisik uang TEPAT.</div>
          
          <table class="ttd-box">
            <tr>
              <td width="50%">Mengetahui,<br>Ketua Majelis Jemaat<br><br><br><br><b><u>${namaKetuaMajelis}</u></b></td>
              <td width="50%">........................., ${strTanggalTerakhir} ${strBulan} ${strTahun}<br>Bendahara Jemaat<br><br><br><br><b><u>${namaBendahara}</u></b></td>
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
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-100 max-w-2xl mx-auto shadow-md">
      
      {/* HEADER */}
      <div className="bg-[#d32f2f] flex flex-row items-center justify-between pt-6 pb-4 px-5">
        <button onClick={onBack} className="pr-5 cursor-pointer">
          <span className="text-white text-2xl font-bold">{"<"}</span>
        </button>
        <h1 className="text-xl font-bold text-white m-0">Berita Acara (BAP)</h1>
        <button onClick={cetakPDF} className="pl-5 cursor-pointer">
          <span className="text-2xl">🖨️</span>
        </button>
      </div>

      {/* MONTH BAR */}
      <div className="flex flex-row bg-[#b71c1c] items-center justify-between py-2.5 px-8">
        <button className="p-1.5 cursor-pointer" onClick={() => ubahBulan('mundur')}>
          <span className="text-white text-base font-bold">{"<<"}</span>
        </button>
        <span className="text-white text-base font-bold">
          {namaBulan[tanggalSistem.getMonth()]} {tanggalSistem.getFullYear()}
        </span>
        <button className="p-1.5 cursor-pointer" onClick={() => ubahBulan('maju')}>
          <span className="text-white text-base font-bold">{">>"}</span>
        </button>
      </div>

      {/* CONTENT AREA */}
      <div className="flex-1 overflow-y-auto p-4">
        
        {/* KARTU 1: DATA SISTEM */}
        <div className="bg-white p-5 rounded-lg mb-4 border border-gray-200 shadow-sm">
          <h2 className="text-base font-bold text-slate-800 mb-3.5 border-b border-gray-200 pb-1.5">
            1. Menurut Buku Sistem
          </h2>
          <div className="flex justify-between my-1.5">
            <span className="text-sm text-gray-600">Saldo Bulan Lalu</span>
            <span className="text-sm font-bold">Rp {dataBuku.saldoAwal.toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between my-1.5">
            <span className="text-sm text-gray-600">Penerimaan Bulan Ini</span>
            <span className="text-sm font-bold text-blue-600">+ Rp {dataBuku.totalPenerimaan.toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between my-1.5">
            <span className="text-sm text-gray-600">Pengeluaran Bulan Ini</span>
            <span className="text-sm font-bold text-red-600">- Rp {dataBuku.totalPengeluaran.toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between border-t border-gray-200 pt-2.5 mt-1.5">
            <span className="text-sm font-bold">SALDO BUKU SAAT INI</span>
            <span className="text-base font-bold text-slate-800">Rp {dataBuku.saldoBuku.toLocaleString('id-ID')}</span>
          </div>
        </div>

        {/* KARTU 2: INPUT FISIK UANG */}
        <div className="bg-white p-5 rounded-lg mb-4 border border-gray-200 shadow-sm">
          <h2 className="text-base font-bold text-slate-800 mb-3.5 border-b border-gray-200 pb-1.5">
            2. Hitung Fisik Uang Kas
          </h2>
          
          <h3 className="text-sm font-bold text-gray-600 mb-2.5">a. Uang Kertas</h3>
          <InputLembar pecahan="100.000" valState={k100} setValState={setK100} />
          <InputLembar pecahan="50.000" valState={k50} setValState={setK50} />
          <InputLembar pecahan="20.000" valState={k20} setValState={setK20} />
          <InputLembar pecahan="10.000" valState={k10} setValState={setK10} />
          <InputLembar pecahan="5.000" valState={k5} setValState={setK5} />
          <InputLembar pecahan="2.000" valState={k2} setValState={setK2} />
          <InputLembar pecahan="1.000" valState={k1} setValState={setK1} />
          <p className="text-right text-sm font-bold text-blue-600 mt-1.5 pr-2.5">
            Sub Total Kertas: Rp {totalKertas.toLocaleString('id-ID')}
          </p>

          <h3 className="text-sm font-bold text-gray-600 mb-2.5 mt-4">b. Uang Logam</h3>
          <InputLembar pecahan="1.000" valState={l1000} setValState={setL1000} />
          <InputLembar pecahan="500" valState={l500} setValState={setL500} />
          <InputLembar pecahan="200" valState={l200} setValState={setL200} />
          <InputLembar pecahan="100" valState={l100} setValState={setL100} />
          <p className="text-right text-sm font-bold text-blue-600 mt-1.5 pr-2.5">
            Sub Total Logam: Rp {totalLogam.toLocaleString('id-ID')}
          </p>
        </div>

        {/* KARTU 3: KESIMPULAN SELISIH */}
        <div className={`p-5 rounded-lg mb-4 border-2 ${selisih === 0 ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
          <div className="flex justify-between my-1.5">
            <span className="text-sm font-bold">TOTAL FISIK UANG</span>
            <span className="text-base font-bold">Rp {totalFisik.toLocaleString('id-ID')}</span>
          </div>
          <div className="flex justify-between border-t border-gray-300 pt-2.5 mt-1.5">
            <span className={`text-sm font-bold ${selisih === 0 ? 'text-green-600' : 'text-red-600'}`}>
              SELISIH (Fisik - Buku)
            </span>
            <span className={`text-lg font-bold ${selisih === 0 ? 'text-green-600' : 'text-red-600'}`}>
              Rp {selisih.toLocaleString('id-ID')}
            </span>
          </div>
          <p className="text-center text-xs italic text-gray-600 mt-2.5">
            {selisih === 0 
              ? 'Luar biasa! Pembukuan Anda Sempurna.' 
              : selisih > 0 
                ? 'Perhatian: Ada uang fisik berlebih (belum tercatat).' 
                : 'Perhatian: Uang fisik kurang dari catatan buku!'}
          </p>
        </div>

        <button 
          onClick={cetakPDF}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-base py-3.5 px-4 rounded-lg border border-blue-700 mt-2.5 mb-10 transition-colors cursor-pointer shadow-sm"
        >
          Cetak Berita Acara (PDF)
        </button>
      </div>
    </div>
  );
}