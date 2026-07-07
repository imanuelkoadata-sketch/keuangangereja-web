import * as htmlToImage from 'html-to-image';
import JSZip from 'jszip';
import React, { useMemo, useState } from 'react';

export default function WartaKeuangan({ transaksiGlobal = [], pengaturanGlobal = {} }) {
  const todayStr = new Date().toISOString().split('T')[0];
  const [dateMulai, setDateMulai] = useState(todayStr);
  const [dateAkhir, setDateAkhir] = useState(todayStr);
  const [isProcessing, setIsProcessing] = useState(false);

  const formatDateStr = (dateString) => {
    if (!dateString) return '';
    const [y, m, d] = dateString.split('-');
    return `${d}/${m}/${y}`;
  };

  // --- LOGIKA PERHITUNGAN TRANSAKSI ---
  const { dataTampil } = useMemo(() => {
    const parseDBDate = (tglStr) => { 
      const [d, m, y] = tglStr.split('/');
      return new Date(y, m - 1, d); 
    };

    const [yM, mM, dM] = dateMulai.split('-');
    const dMulaiObj = new Date(yM, mM - 1, dM, 0, 0, 0);
    
    const [yA, mA, dA] = dateAkhir.split('-');
    const dAkhirObj = new Date(yA, mA - 1, dA, 23, 59, 59);

    let sSblm = 0;
    let tPem = 0; 
    let tPeng = 0;
    
    const dataPem = [];
    const dataPeng = [];

    (transaksiGlobal || []).forEach(item => {
      if (!item.tanggal) return;
      const d = parseDBDate(item.tanggal);
      const jenis = item.jenis || item.type;
      const nominal = parseInt(item.nominal) || 0;

      if (d < dMulaiObj) {
        if (jenis === 'Penerimaan') sSblm += nominal;
        else if (jenis === 'Pengeluaran') sSblm -= nominal;
      }
      else if (d >= dMulaiObj && d <= dAkhirObj) {
        let namaTampil = item.kategori && item.kategori.includes(' - ') ? item.kategori.split(' - ').slice(1).join(' - ').substring(3).trim() : item.kategori;
        
        if (jenis === 'Penerimaan') {
          tPem += nominal;
          dataPem.push({ ...item, namaTampil });
        } else if (jenis === 'Pengeluaran') {
          tPeng += nominal;
          dataPeng.push({ ...item, namaTampil });
        }
      }
    });

    const urutkanAkeZ = (a, b) => {
      const getKode = (kat) => kat && kat.includes(' - ') ? kat.split(' - ')[1].trim().substring(0,3) : 'ZZZ';
      return getKode(a.kategori).localeCompare(getKode(b.kategori));
    };

    dataPem.sort(urutkanAkeZ);
    dataPeng.sort(urutkanAkeZ);

    return { dataTampil: { pem: dataPem, peng: dataPeng, saldoSblm: sSblm, totalPem: tPem, totalPeng: tPeng } };
  }, [transaksiGlobal, dateMulai, dateAkhir]);


  // --- LOGIKA PENYUSUNAN SLIDE (PPT) ---
  const susunDataUI = () => {
    const susunan = [];
    susunan.push({ type: 'header_judul' });
    susunan.push({ type: 'saldo_awal', val: dataTampil.saldoSblm });

    if (dataTampil.pem.length > 0) {
      susunan.push({ type: 'judul_section', text: `A. Pemasukan (${dataTampil.pem.length} item)`, color: '#28a745', borderColor: '#c3e6cb' });
      dataTampil.pem.forEach((item, index) => {
        susunan.push({ type: 'transaksi', noUrut: index + 1, nama: item.namaTampil, keterangan: item.keterangan, nominal: item.nominal, sign: '+', color: '#28a745' });
      });
      susunan.push({ type: 'total_section', text: 'TOTAL PEMASUKAN:', val: dataTampil.totalPem, color: '#155724', bgColor: '#d4edda' });
    }
    
    if (dataTampil.peng.length > 0) {
      susunan.push({ type: 'judul_section', text: `B. Pengeluaran (${dataTampil.peng.length} item)`, color: '#d32f2f', borderColor: '#f5c6cb' });
      dataTampil.peng.forEach((item, index) => {
        susunan.push({ type: 'transaksi', noUrut: index + 1, nama: item.namaTampil, keterangan: item.keterangan, nominal: item.nominal, sign: '-', color: '#d32f2f' });
      });
      susunan.push({ type: 'total_section', text: 'TOTAL PENGELUARAN:', val: dataTampil.totalPeng, color: '#721c24', bgColor: '#f8d7da' });
    }
    
    susunan.push({ type: 'saldo_akhir', val: dataTampil.saldoSblm + dataTampil.totalPem - dataTampil.totalPeng });
    return susunan;
  };

  const chunkArray = (array, size) => {
    const chunked = [];
    for (let i = 0; i < array.length; i += size) {
      chunked.push(array.slice(i, i + size));
    }
    return chunked;
  };

  // DIPERBAIKI: Maksimal 7 baris per slide agar tidak menabrak batas bawah
  const barisUI = susunDataUI();
  const dataPaginasiPPT = chunkArray(barisUI, 7); 

  // --- AKSI TOMBOL CETAK ---
  const cetakWartaPDF = () => {
    window.print();
  };

  const cetakWartaJPG = async () => {
    setIsProcessing(true);
    try {
      const zip = new JSZip();
      
      for (let i = 0; i < dataPaginasiPPT.length; i++) {
        const slideElement = document.getElementById(`slide-ppt-${i}`);
        if (slideElement) {
          const dataUrl = await htmlToImage.toJpeg(slideElement, { 
            quality: 1.0,
            pixelRatio: 2
          });
          
          const imgData = dataUrl.split(',')[1];
          zip.file(`Slide_Warta_${i + 1}.jpg`, imgData, { base64: true });
        }
      }

      const zipContent = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipContent);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Warta_Keuangan_${formatDateStr(dateMulai).replace(/\//g, '')}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
    } catch (error) {
      alert("Gagal memproses gambar JPG: " + error.message);
    } finally {
      setIsProcessing(false);
    }
  };


  return (
    <div className="flex flex-col min-h-screen font-sans">
      
      {/* ======================================================== */}
      {/* TAMPILAN LAYAR UTAMA (UI WEB) */}
      {/* ======================================================== */}
      <div className="print:hidden max-w-4xl mx-auto w-full">
        {/* Header */}
        <div className="bg-[#d32f2f] flex flex-row items-center justify-between pt-6 pb-4 px-6 rounded-t-lg shadow-sm">
          <button onClick={() => window.history.back()} className="text-white text-2xl font-bold cursor-pointer">
            {"<"}
          </button>
          <h1 className="text-xl font-bold text-white m-0">Warta Keuangan</h1>
          <div style={{width: 30}} />
        </div>

        {/* Panel Tanggal */}
        <div className="bg-white p-5 border border-[#e0e0e0] shadow-sm flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex-1">
            <label className="block text-sm font-bold text-[#555] mb-2">Dari Tanggal:</label>
            <input 
              type="date" 
              value={dateMulai} 
              onChange={(e) => setDateMulai(e.target.value)}
              className="w-full bg-[#f8f9fa] border border-[#ced4da] p-3 rounded-lg text-[15px] font-bold text-[#2c3e50] outline-none"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-bold text-[#555] mb-2">Sampai Tanggal:</label>
            <input 
              type="date" 
              value={dateAkhir} 
              onChange={(e) => setDateAkhir(e.target.value)}
              className="w-full bg-[#f8f9fa] border border-[#ced4da] p-3 rounded-lg text-[15px] font-bold text-[#2c3e50] outline-none"
            />
          </div>
        </div>

        {/* Preview Data */}
        <div className="bg-[#f4f6f9] p-5 rounded-lg border border-[#e0e0e0] mb-6">
          <div className="bg-[#e2f0d9] p-4 rounded-lg flex justify-between items-center mb-5 border border-[#c3e6cb]">
            <span className="text-sm font-bold text-[#2c3e50]">Saldo Sebelumnya:</span>
            <span className="text-lg font-black text-[#28a745]">Rp {dataTampil.saldoSblm.toLocaleString('id-ID')}</span>
          </div>

          <h3 className="text-[15px] font-bold text-[#28a745] mb-3 border-b border-[#ccc] pb-2">
            A. Pemasukan ({dataTampil.pem.length} item)
          </h3>
          {dataTampil.pem.map((item, idx) => (
            <div key={`ui-pem-${idx}`} className="flex justify-between items-center bg-white p-3 rounded-md mb-2 border border-[#eee]">
              <div className="flex flex-col">
                <span className="text-[13px] font-bold text-[#333]">{item.namaTampil}</span>
                <span className="text-[11px] text-[#777]">{item.keterangan}</span>
              </div>
              <span className="text-[14px] font-bold text-[#28a745]">+{item.nominal.toLocaleString('id-ID')}</span>
            </div>
          ))}

          <h3 className="text-[15px] font-bold text-[#d32f2f] mb-3 border-b border-[#ccc] pb-2 mt-6">
            B. Pengeluaran ({dataTampil.peng.length} item)
          </h3>
          {dataTampil.peng.map((item, idx) => (
            <div key={`ui-peng-${idx}`} className="flex justify-between items-center bg-white p-3 rounded-md mb-2 border border-[#eee]">
              <div className="flex flex-col">
                <span className="text-[13px] font-bold text-[#333]">{item.namaTampil}</span>
                <span className="text-[11px] text-[#777]">{item.keterangan}</span>
              </div>
              <span className="text-[14px] font-bold text-[#d32f2f]">-{item.nominal.toLocaleString('id-ID')}</span>
            </div>
          ))}

          <div className="bg-[#fff2cc] p-4 rounded-lg flex justify-between items-center mt-6 border border-[#ffe699]">
            <span className="text-[15px] font-bold text-[#856404]">Sisa Saldo Kas:</span>
            <span className="text-xl font-black text-[#856404]">
              Rp {(dataTampil.saldoSblm + dataTampil.totalPem - dataTampil.totalPeng).toLocaleString('id-ID')}
            </span>
          </div>
        </div>

        {/* 2 Tombol Cetak */}
        <div className="flex gap-4">
          <button 
            onClick={cetakWartaPDF} 
            className="flex-1 bg-[#dc3545] text-white p-4 rounded-lg font-bold text-base hover:bg-[#c82333] transition-colors"
          >
            📄 PDF Resmi
          </button>
          
          <button 
            onClick={cetakWartaJPG} 
            disabled={isProcessing}
            className={`flex-1 text-white p-4 rounded-lg font-bold text-base transition-colors ${isProcessing ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#007bff] hover:bg-[#0056b3]'}`}
          >
            {isProcessing ? 'Memproses ZIP...' : '📸 JPG (PPT)'}
          </button>
        </div>
      </div>


      {/* ======================================================== */}
      {/* TAMPILAN CETAK PDF (PRINT ONLY) - UNTUK KERTAS A4/PDF */}
      {/* ======================================================== */}
      <div className="hidden print:block w-full text-black bg-white">
        <h2 className="text-center font-bold text-xl mb-1 uppercase">
          WARTA KEUANGAN MATA JEMAAT {pengaturanGlobal?.nama_mata_jemaat || pengaturanGlobal?.nama_jemaat || ''}
        </h2>
        <p className="text-center text-sm mb-6">Periode Laporan: {formatDateStr(dateMulai)} s/d {formatDateStr(dateAkhir)}</p>
        <p className="font-bold mb-2">Saldo Kas Sebelumnya: Rp {dataTampil.saldoSblm.toLocaleString('id-ID')}</p>
        
        <table className="w-full border-collapse mb-6 text-sm border border-black">
          <thead>
            <tr className="bg-gray-200">
              <th className="border border-black p-2 text-center" style={{width: '40%'}}>Mata Anggaran</th>
              <th className="border border-black p-2 text-center" style={{width: '35%'}}>Keterangan Tambahan</th>
              <th className="border border-black p-2 text-center" style={{width: '25%'}}>Nominal</th>
            </tr>
          </thead>
          <tbody>
            <tr className="bg-[#d1ecf1] font-bold text-center"><td colSpan="3" className="border border-black p-2">A. PEMASUKAN PERIODE INI</td></tr>
            {dataTampil.pem.map((item, idx) => (
              <tr key={`print-pem-${idx}`}>
                <td className="border border-black p-2">{item.namaTampil}</td>
                <td className="border border-black p-2">{item.keterangan || '-'}</td>
                <td className="border border-black p-2 text-right">Rp {item.nominal.toLocaleString('id-ID')}</td>
              </tr>
            ))}
            <tr className="bg-[#e2f0d9] font-bold">
              <td colSpan="2" className="border border-black p-2 text-right">TOTAL PEMASUKAN MINGGU INI:</td>
              <td className="border border-black p-2 text-right">Rp {dataTampil.totalPem.toLocaleString('id-ID')}</td>
            </tr>

            <tr className="bg-[#f8d7da] font-bold text-center"><td colSpan="3" className="border border-black p-2">B. PENGELUARAN PERIODE INI</td></tr>
            {dataTampil.peng.map((item, idx) => (
              <tr key={`print-peng-${idx}`}>
                <td className="border border-black p-2">{item.namaTampil}</td>
                <td className="border border-black p-2">{item.keterangan || '-'}</td>
                <td className="border border-black p-2 text-right">Rp {item.nominal.toLocaleString('id-ID')}</td>
              </tr>
            ))}
            <tr className="bg-[#fbe5d6] font-bold">
              <td colSpan="2" className="border border-black p-2 text-right">TOTAL PENGELUARAN MINGGU INI:</td>
              <td className="border border-black p-2 text-right">Rp {dataTampil.totalPeng.toLocaleString('id-ID')}</td>
            </tr>

            <tr className="bg-[#fff2cc] font-bold text-lg">
              <td colSpan="2" className="border border-black p-3 text-right">SISA SALDO KAS SAAT INI:</td>
              <td className="border border-black p-3 text-right">Rp {(dataTampil.saldoSblm + dataTampil.totalPem - dataTampil.totalPeng).toLocaleString('id-ID')}</td>
            </tr>
          </tbody>
        </table>

        {/* DIPERBAIKI: Nama Bendahara Lebih Kebal Error */}
        <div className="flex justify-end mt-12 text-center">
          <div className="w-64">
            <p>........................, {formatDateStr(dateAkhir)}</p>
            <p className="mb-20">Bendahara Jemaat</p>
            <p className="font-bold underline">{pengaturanGlobal?.nama_bendahara ? pengaturanGlobal.nama_bendahara : '.......................'}</p>
          </div>
        </div>
      </div>


      {/* ======================================================== */}
      {/* CANVAS TERSEMBUNYI UNTUK SLIDE JPG (PPT) */}
      {/* ======================================================== */}
      {/* DIPERBAIKI: Resolusi Kanvas Diperbesar menjadi 1024x768 (Standar PPT 4:3) */}
      <div className="absolute -left-[9999px] top-0 opacity-0 pointer-events-none print:hidden flex flex-col gap-10">
        {dataPaginasiPPT.map((chunk, slideIndex) => (
          <div 
            key={`slide-${slideIndex}`} 
            id={`slide-ppt-${slideIndex}`} 
            className="w-[1024px] h-[768px] bg-[#fcfcfc] p-12 relative flex flex-col box-border shadow-lg"
          >
            <div className="absolute top-8 right-10 text-base font-bold text-gray-400">
              Slide {slideIndex + 1} / {dataPaginasiPPT.length}
            </div>
            
            {chunk.map((baris, rowIdx) => {
              if (baris.type === 'header_judul') {
                return (
                  <div key={`s-hdr-${rowIdx}`} className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-black uppercase mb-2">
                      WARTA KEUANGAN MATA JEMAAT {pengaturanGlobal?.nama_mata_jemaat || pengaturanGlobal?.nama_jemaat || ''}
                    </h1>
                    <p className="text-xl text-gray-600 font-medium">Periode: {formatDateStr(dateMulai)} - {formatDateStr(dateAkhir)}</p>
                  </div>
                );
              }
              if (baris.type === 'saldo_awal') {
                return (
                  <div key={`s-awal-${rowIdx}`} className="bg-[#e2f0d9] p-5 rounded-lg flex justify-between items-center mb-6 border border-[#c3e6cb]">
                    <span className="text-xl font-bold text-[#2c3e50]">Saldo Sebelumnya:</span>
                    <span className="text-2xl font-bold text-[#28a745]">Rp {baris.val.toLocaleString('id-ID')}</span>
                  </div>
                );
              }
              if (baris.type === 'judul_section') {
                return (
                  <div key={`s-sec-${rowIdx}`} className="border-b-2 mt-5 mb-4 pb-3" style={{ borderColor: baris.borderColor }}>
                    <span className="text-xl font-bold" style={{ color: baris.color }}>{baris.text}</span>
                  </div>
                );
              }
              if (baris.type === 'transaksi') {
                return (
                  <div key={`s-trx-${rowIdx}`} className="flex justify-between items-start mb-4 pl-3">
                    <div className="flex gap-3 text-[19px] font-bold text-gray-800">
                      <span className="w-8">{baris.noUrut}.</span>
                      <div className="flex flex-col">
                        <span>{baris.nama}</span>
                        {baris.keterangan && <span className="text-[16px] text-gray-500 font-normal italic">{baris.keterangan}</span>}
                      </div>
                    </div>
                    <span className="text-[20px] font-bold" style={{ color: baris.color }}>
                      {baris.sign} Rp {baris.nominal.toLocaleString('id-ID')}
                    </span>
                  </div>
                );
              }
              if (baris.type === 'total_section') {
                return (
                  <div key={`s-tot-${rowIdx}`} className="p-4 rounded-lg flex justify-between items-center mt-3 mb-5" style={{ backgroundColor: baris.bgColor }}>
                    <span className="text-xl font-bold" style={{ color: baris.color }}>{baris.text}</span>
                    <span className="text-2xl font-bold" style={{ color: baris.color }}>Rp {baris.val.toLocaleString('id-ID')}</span>
                  </div>
                );
              }
              if (baris.type === 'saldo_akhir') {
                return (
                  <div key={`s-akhir-${rowIdx}`} className="bg-[#fff2cc] p-5 rounded-lg flex justify-between items-center mt-6 border border-[#ffe699]">
                    <span className="text-2xl font-bold text-[#856404]">Sisa Saldo Kas:</span>
                    <span className="text-3xl font-black text-[#856404]">Rp {baris.val.toLocaleString('id-ID')}</span>
                  </div>
                );
              }
              return null;
            })}
          </div>
        ))}
      </div>

    </div>
  );
}