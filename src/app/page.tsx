import PatientDashboard from '../components/PatientDashboard';
import RecordViewer from '../components/RecordViewer';

export default function Page() {
  return (
    <div className="flex min-h-screen bg-[#0f172a] text-slate-200 font-sans">
      {/* Sidebar Simulation */}
      <aside className="w-64 border-r border-slate-800 bg-[#1e293b] p-6 hidden md:block">
        <div className="flex items-center gap-2 mb-10">
          <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white">H</div>
          <span className="text-xl font-bold tracking-tight text-white">MediVault<span className="text-indigo-500">.</span></span>
        </div>
        <nav className="space-y-4">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Management</div>
          <div className="px-3 py-2 bg-indigo-600/10 text-indigo-400 rounded-md text-sm font-medium">Dashboard</div>
          <div className="px-3 py-2 hover:bg-slate-800 text-slate-400 rounded-md text-sm font-medium cursor-not-allowed">Patient Records</div>
          <div className="px-3 py-2 hover:bg-slate-800 text-slate-400 rounded-md text-sm font-medium cursor-not-allowed">Analytics</div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-10 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Hospital Administration Node</h1>
            <p className="text-slate-500 text-sm">Secure Solana-IPFS Gateway Interface</p>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
                <span className="h-2 w-2 bg-green-500 rounded-full"></span>
                <span className="text-xs font-mono text-slate-300">Localnet Active</span>
             </div>
          </div>
        </header>
        
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          <div className="xl:col-span-4">
            <PatientDashboard />
          </div>
          <div className="xl:col-span-8">
            <RecordViewer /> 
          </div>
        </div>
      </main>
    </div>
  );
}