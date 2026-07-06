export default function Dashboard() {
  return (
    <div className="bg-white p-8 rounded-xl shadow-sm border border-[#e0e0e0]">
      <h2 className="text-2xl font-bold text-[#2c3e50] mb-2">Selamat Datang, Sekretaris! 👋</h2>
      <p className="text-[#34495e] mb-6">
        Ini adalah portal administrasi pusat. Di sini Anda bisa memantau dan menarik data warta keuangan yang dikirimkan oleh bendahara secara real-time.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#f8f9fa] p-5 rounded-lg border border-[#e0e0e0]">
          <h3 className="font-bold text-[#2c3e50] mb-1">Status Sistem</h3>
          <p className="text-sm text-[#28a745] font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#28a745]"></span> Database Online
          </p>
        </div>
        <div className="bg-[#f8f9fa] p-5 rounded-lg border border-[#e0e0e0]">
          <h3 className="font-bold text-[#2c3e50] mb-1">Langkah Selanjutnya</h3>
          <p className="text-sm text-[#7f8c8d]">
            Silakan klik menu <b className="text-[#007bff]">Warta Keuangan</b> di bilah kiri untuk menarik laporan mingguan terbaru.
          </p>
        </div>
      </div>
    </div>
  );
}