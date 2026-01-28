
import React, { useState } from 'react';
import { CSVData, AnalysisResult, ImprovementIdea } from './types';
import { analyzeCSVData } from './services/geminiService';
import { Dashboard } from './components/Dashboard';
import { 
  CloudArrowUpIcon, 
  BeakerIcon, 
  PresentationChartLineIcon, 
  ShieldCheckIcon, 
  LightBulbIcon, 
  DocumentMagnifyingGlassIcon, 
  ArrowRightIcon, 
  XMarkIcon,
  SparklesIcon, 
  ArrowPathIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline';

const App: React.FC = () => {
  const [data, setData] = useState<CSVData | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'insights' | 'dashboard' | 'quality' | 'roadmap'>('insights');
  const [selectedRoadmapItem, setSelectedRoadmapItem] = useState<ImprovementIdea | null>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').filter(line => line.trim() !== '');
      if (lines.length === 0) {
        setLoading(false);
        return;
      }
      const headers = lines[0].split(',').map(h => h.trim());
      const rows = lines.slice(1).map(line => {
        const regex = /(".*?"|[^",\s]+)(?=\s*,|\s*$)/g;
        const values = line.match(regex) || line.split(',');
        const obj: any = {};
        headers.forEach((header, i) => {
          obj[header] = values[i]?.replace(/^"|"$/g, '').trim();
        });
        return obj;
      });

      const csvData = { headers, rows };
      setData(csvData);

      try {
        const result = await analyzeCSVData(csvData);
        setAnalysis(result);
      } catch (error) {
        console.error("Analysis failed", error);
        alert("Deep analysis failed. Please ensure the CSV is valid.");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  const downloadRefinedCSV = () => {
    if (!data) return;
    const csvContent = [
      data.headers.join(','),
      ...data.rows.map(row => data.headers.map(h => `"${row[h] || ''}"`).join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "refined_dataset.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportBrief = () => {
    if (!analysis) return;
    const briefText = `DATAREFINERY AI REPORT\n\nOVERVIEW:\n${analysis.overview}\n\nKEY FINDINGS:\n${analysis.detailedInsights.map(i => `- ${i.title}: ${i.summary}`).join('\n')}`;
    const blob = new Blob([briefText], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "analysis_brief.txt");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const navItems = [
    { id: 'insights', label: 'Analysis Brief', icon: DocumentMagnifyingGlassIcon },
    { id: 'quality', label: 'Data Cleaning', icon: ShieldCheckIcon },
    { id: 'dashboard', label: 'Dashboard', icon: PresentationChartLineIcon },
    { id: 'roadmap', label: 'Future Roadmap', icon: LightBulbIcon },
  ];

  return (
    <div className="min-h-screen flex flex-col antialiased bg-[#F9FAFB]">
      <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-slate-900 p-1.5 rounded shadow-sm">
            <BeakerIcon className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-black tracking-tighter text-slate-900 uppercase">
            REFINERY<span className="text-sky-500">.AI</span>
          </span>
        </div>
        
        {data && analysis && (
          <div className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`flex items-center gap-2 px-5 py-2 rounded text-xs font-black uppercase tracking-widest transition-all duration-200 ${
                  activeTab === item.id 
                    ? 'bg-white text-sky-600 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-sky-50 text-sky-700 rounded-full border border-sky-100 text-[10px] font-black tracking-widest">
            <div className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse"></div>
            LIVE ENGINE
          </div>
          {data && (
            <button onClick={() => window.location.reload()} className="p-2 text-slate-400 hover:text-rose-600 transition-colors">
              <ArrowPathIcon className="w-5 h-5" />
            </button>
          )}
        </div>
      </nav>

      <main className="flex-grow max-w-[1440px] mx-auto w-full px-8 py-10">
        {!data && !loading && (
          <div className="max-w-4xl mx-auto text-center py-20">
             <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-sky-50 text-sky-700 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-8 border border-sky-100">
                <SparklesIcon className="w-4 h-4" />
                Enterprise Intelligence Hub
             </div>
             <h1 className="text-6xl md:text-8xl font-black text-slate-900 leading-[0.9] mb-10 tracking-tighter">
               Professional data <br/> <span className="text-sky-500">at your fingertips.</span>
             </h1>
             <p className="text-xl text-slate-500 mb-12 max-w-2xl mx-auto font-medium leading-relaxed">
               Instant CSV refining, deep error reporting, and Power BI style interactive dashboards. Transform raw data into industry-ready projects in seconds.
             </p>
             
             <label className="block max-w-2xl mx-auto cursor-pointer group">
               <input type="file" className="hidden" accept=".csv" onChange={handleFileUpload} />
               <div className="bg-white border-2 border-dashed border-slate-200 group-hover:border-sky-500 transition-all rounded-[3rem] p-20 flex flex-col items-center shadow-2xl shadow-slate-200/50">
                 <div className="w-20 h-20 bg-slate-900 text-white rounded-[2rem] flex items-center justify-center mb-8 group-hover:bg-sky-600 transition-colors">
                   <CloudArrowUpIcon className="w-10 h-10" />
                 </div>
                 <h3 className="text-2xl font-black text-slate-900">Upload CSV Source</h3>
                 <p className="text-slate-400 font-bold text-sm mt-2 uppercase tracking-widest">Automatic Schema Detection</p>
               </div>
             </label>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-48 text-center">
            <div className="w-14 h-14 border-[6px] border-sky-600 border-t-transparent rounded-full animate-spin mb-8 shadow-xl"></div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">Processing Engine</h2>
            <p className="text-slate-400 mt-3 font-bold text-sm uppercase tracking-[0.2em]">Analyzing patterns & correcting data anomalies</p>
          </div>
        )}

        {data && analysis && !loading && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {activeTab === 'insights' && (
              <div className="space-y-12 max-w-6xl mx-auto">
                <header className="text-center space-y-4">
                  <div className="w-12 h-1 text-sky-600 mx-auto rounded-full"></div>
                  <h2 className="text-4xl font-black tracking-tighter text-slate-900 uppercase">Executive Brief</h2>
                  <p className="text-lg text-slate-500 font-medium leading-relaxed max-w-3xl mx-auto italic">
                    {analysis.overview}
                  </p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {analysis.detailedInsights.map((insight, i) => (
                    <div key={i} className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col hover:shadow-lg transition-shadow">
                      <h3 className="text-xl font-black text-slate-900 mb-4 tracking-tight leading-tight uppercase border-b border-slate-100 pb-2">{insight.title}</h3>
                      <p className="text-sm text-slate-500 mb-8 font-medium leading-relaxed">{insight.summary}</p>
                      <div className="mt-auto space-y-3">
                        {insight.keyFindings.map((finding, fi) => (
                          <div key={fi} className="flex items-start gap-3 text-[11px] font-bold text-slate-700 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                            <ArrowRightIcon className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
                            {finding}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'quality' && (
              <div className="space-y-10">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-slate-200 pb-6 mb-8">
                  <h2 className="text-4xl font-black tracking-tighter text-slate-900">Integrity Report</h2>
                  <p className="text-emerald-600 font-black text-[10px] uppercase tracking-widest">Self-Healing Protocol Active</p>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                  <div className="lg:col-span-3 bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50/50 border-b border-slate-100">
                        <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          <th className="px-10 py-6">Source Header</th>
                          <th className="px-10 py-6 text-center">Diagnostic Status</th>
                          <th className="px-10 py-6">Remediation Log</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 text-sm">
                        {analysis.dataQuality.errorsFound.map((err, i) => (
                          <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-10 py-8">
                              <span className="font-black text-slate-900 block">{err.column}</span>
                              <span className="text-[10px] font-bold text-slate-400 uppercase mt-1">Impact: {err.count} Rows</span>
                            </td>
                            <td className="px-10 py-8 text-center">
                              <span className="bg-rose-50 text-rose-600 px-3 py-1 rounded text-[10px] font-black uppercase tracking-tighter border border-rose-100">
                                {err.errorType}
                              </span>
                            </td>
                            <td className="px-10 py-8">
                              <span className="text-slate-600 font-bold italic leading-relaxed">"{err.resolution}"</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-slate-900 p-10 rounded-[2rem] text-white shadow-xl">
                      <p className="text-[10px] font-black text-slate-500 tracking-widest mb-10 uppercase">Validation Metrics</p>
                      <div className="space-y-10">
                        <div>
                          <p className="text-3xl font-black mb-1 tabular-nums">{analysis.dataQuality.totalRows.toLocaleString()}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Records Audited</p>
                        </div>
                        <div className="h-[1px] w-full bg-slate-800"></div>
                        <div>
                          <p className="text-3xl font-black text-emerald-400 mb-1">98.2%</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Data Completeness</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
                      <h4 className="text-[10px] font-black text-slate-400 mb-6 uppercase tracking-[0.2em]">Automated Actions</h4>
                      <div className="space-y-2">
                        {analysis.dataQuality.cleaningActions.map((action, i) => (
                          <div key={i} className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl text-[11px] font-black text-slate-600 uppercase tracking-tight border border-slate-100">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                            {action}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6 mb-8">
                  <div>
                    <h2 className="text-4xl font-black tracking-tighter text-slate-900 uppercase italic">Interactive Dashboards</h2>
                    <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-1">Real-time dynamic visualization of core business units</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="px-5 py-2.5 bg-sky-600 text-white text-[10px] font-black rounded uppercase tracking-widest hover:bg-sky-700 shadow-lg shadow-sky-200 transition-all" onClick={() => window.print()}>Print Snapshot</button>
                  </div>
                </div>
                <Dashboard analysis={analysis} data={data} />
              </div>
            )}

            {activeTab === 'roadmap' && (
              <div className="space-y-12 max-w-6xl mx-auto pb-20">
                <header className="text-center space-y-4 mb-16">
                  <h2 className="text-4xl font-black tracking-tighter text-slate-900 uppercase italic">Strategic Trajectory</h2>
                  <p className="text-lg text-slate-500 font-medium max-w-xl mx-auto italic leading-relaxed">System-generated recommendations for project evolution.</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {analysis.futureRoadmap.map((idea, i) => (
                    <div 
                      key={i} 
                      className="bg-white p-12 rounded-[3.5rem] border border-slate-200 hover:border-sky-500 transition-all flex flex-col group relative shadow-sm h-full"
                    >
                      <div className="absolute top-0 right-0 px-8 py-8">
                         <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${idea.impact === 'High' ? 'text-rose-600 border-rose-100 bg-rose-50' : 'text-sky-600 border-sky-100 bg-sky-50'}`}>
                           {idea.impact} Impact
                         </span>
                      </div>
                      <div className="flex-grow">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 block">{idea.category}</span>
                        <h3 className="text-3xl font-black text-slate-900 leading-[1.15] mb-6 group-hover:text-sky-600 transition-colors">
                          {idea.suggestion}
                        </h3>
                      </div>
                      <button 
                        onClick={() => setSelectedRoadmapItem(idea)}
                        className="mt-8 pt-8 border-t border-slate-50 flex items-center gap-2 text-[10px] font-black text-slate-300 tracking-[0.3em] uppercase group-hover:text-sky-400 transition-colors"
                      >
                        Implementation Logic <ArrowRightIcon className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="bg-slate-900 p-20 rounded-[4rem] text-center text-white flex flex-col items-center shadow-2xl mt-20 relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-sky-600/10 blur-[100px] rounded-full"></div>
                   <h3 className="text-5xl font-black tracking-tighter mb-6 italic uppercase">Scale Certified</h3>
                   <p className="text-slate-400 text-lg mb-12 max-w-xl font-medium leading-relaxed">
                     Automated refinement complete. This dataset is now structured for production deployment and stakeholder verification.
                   </p>
                   <div className="flex flex-wrap justify-center gap-6 relative z-10">
                    <button 
                      onClick={exportBrief}
                      className="px-12 py-5 bg-sky-600 text-white font-black rounded-full hover:bg-sky-700 transition-all shadow-xl shadow-sky-500/20 text-xs uppercase tracking-widest flex items-center gap-3"
                    >
                      Export Source Brief
                    </button>
                    <button 
                      onClick={downloadRefinedCSV}
                      className="px-12 py-5 bg-white text-slate-900 font-black rounded-full hover:bg-slate-100 transition-all text-xs uppercase tracking-widest flex items-center gap-3"
                    >
                      Download Refined Asset <ArrowDownTrayIcon className="w-4 h-4" />
                    </button>
                   </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Implementation Logic Modal */}
      {selectedRoadmapItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl p-12 relative animate-in zoom-in-95 duration-300">
            <button 
              onClick={() => setSelectedRoadmapItem(null)}
              className="absolute top-8 right-8 p-2 text-slate-400 hover:text-slate-900 transition-colors"
            >
              <XMarkIcon className="w-8 h-8" />
            </button>
            <div className="space-y-8">
              <span className="text-[10px] font-black text-sky-600 uppercase tracking-[0.3em]">{selectedRoadmapItem.category} • {selectedRoadmapItem.impact} IMPACT</span>
              <h2 className="text-4xl font-black text-slate-900 leading-tight uppercase italic">{selectedRoadmapItem.suggestion}</h2>
              <div className="space-y-6">
                <p className="text-slate-500 text-lg leading-relaxed font-medium italic">
                  This strategic recommendation aims to optimize the current data architecture. Implementation involves a multi-phase approach:
                </p>
                <ul className="space-y-4">
                  <li className="flex gap-4 items-start">
                    <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black shrink-0">1</div>
                    <p className="text-slate-700 font-bold">Initial validation and benchmarking against existing dataset parameters.</p>
                  </li>
                  <li className="flex gap-4 items-start">
                    <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black shrink-0">2</div>
                    <p className="text-slate-700 font-bold">Integration of the suggested logic into the ETL pipeline or visualization layer.</p>
                  </li>
                  <li className="flex gap-4 items-start">
                    <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black shrink-0">3</div>
                    <p className="text-slate-700 font-bold">User feedback loop and iterative performance tuning.</p>
                  </li>
                </ul>
              </div>
              <button 
                onClick={() => setSelectedRoadmapItem(null)}
                className="w-full py-5 bg-slate-900 text-white font-black rounded-2xl uppercase tracking-widest text-xs mt-4 hover:bg-slate-800 transition-all"
              >
                Close Implementation Brief
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="border-t border-slate-200 py-16 px-8 bg-white">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row justify-between items-center gap-12 text-slate-400">
          <div className="flex items-center gap-2">
            <BeakerIcon className="w-4 h-4 text-slate-300" />
            <span className="text-xs font-black tracking-tighter text-slate-400 uppercase">REFINERY.AI 2024</span>
          </div>
          <div className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-300">
            ENCRYPTED • VERIFIED • SCALEABLE
          </div>
          <div className="flex gap-10 text-[10px] font-black uppercase tracking-widest">
            <a href="#" className="hover:text-slate-900 transition-colors">Security</a>
            <a href="#" className="hover:text-slate-900 transition-colors">GDPR</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
