import React from 'react';
import { Link } from 'react-router-dom';

export default function MenuLaporanTahunan({ pengaturanGlobal = {} }) {
  const tahunSekarang = new Date().getFullYear().toString();
  const tahunTampil = pengaturanGlobal.tahun_aktif || tahunSekarang;

  return (
    <div className="max-w-4xl mx-auto font-sans">
      
      {/* Header Halaman */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-[#e0e0e0] mb-6">
        <div className="flex items-center gap-4 mb-2">
          <button onClick={() => window.history.back()} className="text-[#e74c3c] font-bold text-xl cursor-pointer">
            {"<"}
          </button>
          <h2 className="text-2xl font-bold text-[#2c3e50]">Laporan Tahunan</h2>
        </div>
        <p className="text-[#7f8c8d] italic text-[15px] ml-8">Pilih jenis rekapitulasi tahunan yang ingin dilihat atau dicetak:</p>
      </div>

      {/* Info Box Tahun Aktif */}
      <div className="bg-[#e2f0d9] p-6 rounded-lg mb-6 border border-[#c3e6cb] flex flex-col items-center shadow-sm">
        <span className="text-sm font-bold text-[#2c3e50] mb-1">Tahun Anggaran Berjalan:</span>
        <span className="text-4xl font-black text-[#28a745] tracking-wider">{tahunTampil}</span>
      </div>

      {/* Grid Menu Navigasi Laporan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {/* Tautan diubah ke /laporantahunan/rekap-tahunan */}
        <Link
          to="/laporantahunan/rekap-tahunan"
          className="bg-white p-8 rounded-xl flex flex-col items-center justify-center border border-[#e0e0e0] hover:bg-blue-50 hover:border-[#0d47a1] hover:shadow-md transition-all group"
        >
          <span className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-200">📈</span>
          <span className="text-[16px] font-bold text-[#2c3e50] text-center">
            Rekap Akumulasi Tahunan
          </span>
        </Link>

        {/* Tautan diubah ke /laporantahunan/realisasi-tahunan */}
        <Link
          to="/laporantahunan/realisasi-tahunan"
          className="bg-white p-8 rounded-xl flex flex-col items-center justify-center border border-[#e0e0e0] hover:bg-blue-50 hover:border-[#0d47a1] hover:shadow-md transition-all group"
        >
          <span className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-200">📄</span>
          <span className="text-[16px] font-bold text-[#2c3e50] text-center">
            Rincian Realisasi Tahunan
          </span>
        </Link>
      </div>

      {/* Banner Penjelasan Tutup Buku */}
      <div className="mt-8 bg-amber-50 border border-amber-200 p-5 rounded-lg flex items-start gap-3 shadow-sm">
        <span className="text-2xl">⚠️</span>
        <div>
          <h3 className="text-sm font-bold text-amber-800 mb-1">Fitur Tutup Buku Dinonaktifkan di Web</h3>
          <p className="text-xs text-amber-700 leading-relaxed">
            Untuk menjaga integritas database dan mencegah kehilangan data, proses <b>Tutup Buku Tahunan</b> (pengosongan anggaran & set saldo awal) hanya dapat dilakukan melalui Aplikasi Offline (HP Bendahara). Portal web ini hanya berfungsi untuk melihat dan mencetak hasil laporannya saja.
          </p>
        </div>
      </div>

    </div>
  );
}