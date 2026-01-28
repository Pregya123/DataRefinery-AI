
import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell, ComposedChart, Line, ScatterChart, Scatter,
  Rectangle
} from 'recharts';
import { AnalysisResult, CSVData } from '../types';

const THEME_COLORS = ['#0EA5E9', '#A855F7', '#38BDF8', '#C084FC', '#7DD3FC', '#D8B4FE', '#0284C7'];

interface DashboardProps {
  analysis: AnalysisResult;
  data: CSVData;
}

const KPICard = ({ title, value, subtext, color }: { title: string, value: string | number, subtext: string, color: string }) => (
  <div className="bg-white border-l-4 p-5 rounded-lg shadow-sm flex flex-col justify-between h-32 hover:shadow-md transition-shadow" style={{ borderLeftColor: color }}>
    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest" style={{ fontFamily: "'Times New Roman', Times, serif" }}>{title}</p>
    <p className="text-3xl font-extrabold text-slate-800 tabular-nums" style={{ fontFamily: "'Times New Roman', Times, serif" }}>{value}</p>
    <p className="text-[10px] text-slate-500 font-medium" style={{ fontFamily: "'Times New Roman', Times, serif" }}>{subtext}</p>
  </div>
);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 shadow-2xl p-3 rounded-md text-xs" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
        <p className="font-black text-slate-800 border-b border-slate-100 pb-2 mb-2">{label || 'Data Point'}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center justify-between gap-4 py-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }}></span>
              <span className="text-slate-500 font-bold">{entry.name}</span>
            </div>
            <span className="text-slate-900 font-black">{entry.value?.toLocaleString()}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export const Dashboard: React.FC<DashboardProps> = ({ analysis, data }) => {
  const getProcessedData = useMemo(() => (xAxis: string, yAxis: string, type: string) => {
    if (type === 'scatter') {
      return data.rows.slice(0, 50).map((row, i) => ({
        x: parseFloat(String(row[xAxis] || '').replace(/[$,]/g, '')) || i,
        y: parseFloat(String(row[yAxis] || '').replace(/[$,]/g, '')) || 0,
        name: row[xAxis] || `Point ${i}`
      }));
    }

    if (type === 'heatmap') {
      const matrix: Record<string, Record<string, number>> = {};
      const xSet = new Set<string>();
      const ySet = new Set<string>();

      data.rows.slice(0, 100).forEach(row => {
        const x = String(row[xAxis] || 'N/A').substring(0, 10);
        const y = String(row[yAxis] || 'N/A').substring(0, 10);
        xSet.add(x);
        ySet.add(y);
        if (!matrix[x]) matrix[x] = {};
        matrix[x][y] = (matrix[x][y] || 0) + 1;
      });

      const xKeys = Array.from(xSet).slice(0, 8);
      const yKeys = Array.from(ySet).slice(0, 8);
      
      const heatmapData: any[] = [];
      xKeys.forEach(x => {
        yKeys.forEach(y => {
          heatmapData.push({ x, y, value: matrix[x]?.[y] || 0 });
        });
      });
      return { heatmapData, xKeys, yKeys };
    }

    const map: Record<string, { name: string, value: number, count: number }> = {};
    data.rows.forEach(row => {
      const xRaw = row[xAxis] || 'Blank';
      const xKey = String(xRaw).length > 18 ? String(xRaw).substring(0, 15) + '...' : String(xRaw);
      const yVal = parseFloat(String(row[yAxis] || '').replace(/[$,]/g, ''));
      if (!map[xKey]) map[xKey] = { name: xKey, value: 0, count: 0 };
      if (!isNaN(yVal)) map[xKey].value += yVal;
      map[xKey].count += 1;
    });

    const result = Object.values(map).map(item => ({
      ...item,
      displayValue: item.value > 0 ? parseFloat(item.value.toFixed(2)) : item.count
    }));

    return result.sort((a, b) => b.displayValue - a.displayValue).slice(0, 10);
  }, [data]);

  const chartTickStyle = {
    fontSize: 10,
    fontFamily: "'Times New Roman', Times, serif"
  };

  const renderChart = (config: any) => {
    const chartType = String(config.type).toLowerCase();
    const chartData: any = getProcessedData(config.xAxis, config.yAxis, chartType);

    if (!chartData || (Array.isArray(chartData) && !chartData.length)) 
      return <div className="h-full flex items-center justify-center text-slate-400 text-[10px] font-black uppercase" style={{ fontFamily: "'Times New Roman', Times, serif" }}>No valid data</div>;

    switch (chartType) {
      case 'heatmap':
        const { heatmapData } = chartData;
        const maxValue = Math.max(...heatmapData.map((d: any) => d.value), 1);
        return (
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 30, left: 40, bottom: 20 }}>
              <XAxis type="category" dataKey="x" allowDuplicatedCategory={false} axisLine={false} tickLine={false} tick={chartTickStyle} />
              <YAxis type="category" dataKey="y" allowDuplicatedCategory={false} axisLine={false} tickLine={false} tick={chartTickStyle} />
              <Tooltip content={<CustomTooltip />} />
              <Scatter data={heatmapData} shape={(props: any) => {
                const { cx, cy, payload } = props;
                const opacity = payload.value / maxValue;
                return <Rectangle x={cx - 15} y={cy - 15} width={30} height={30} fill={THEME_COLORS[0]} fillOpacity={0.1 + opacity * 0.9} />;
              }} />
            </ScatterChart>
          </ResponsiveContainer>
        );
      case 'area':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={chartTickStyle} />
              <YAxis axisLine={false} tickLine={false} tick={chartTickStyle} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="displayValue" stroke={THEME_COLORS[1]} fill={THEME_COLORS[1]} fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        );
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={chartTickStyle} width={80} />
              <Tooltip content={<CustomTooltip />} cursor={{fill: '#f8fafc'}} />
              <Bar dataKey="displayValue" fill={THEME_COLORS[0]} radius={[0, 4, 4, 0]} barSize={18} />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'line':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={chartTickStyle} />
              <YAxis axisLine={false} tickLine={false} tick={chartTickStyle} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="displayValue" stroke={THEME_COLORS[1]} strokeWidth={3} dot={{ r: 4 }} />
            </ComposedChart>
          </ResponsiveContainer>
        );
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={chartData} innerRadius="50%" outerRadius="75%" paddingAngle={2} dataKey="displayValue" nameKey="name">
                {chartData.map((_: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={THEME_COLORS[index % THEME_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="bottom" align="center" iconType="circle" wrapperStyle={{fontSize: '9px', fontFamily: "'Times New Roman', Times, serif"}} />
            </PieChart>
          </ResponsiveContainer>
        );
      case 'scatter':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" dataKey="x" name={config.xAxis} tick={chartTickStyle} />
              <YAxis type="number" dataKey="y" name={config.yAxis} tick={chartTickStyle} />
              <Tooltip content={<CustomTooltip />} />
              <Scatter data={chartData} fill={THEME_COLORS[4]} />
            </ScatterChart>
          </ResponsiveContainer>
        );
      default:
        return <div className="h-full flex items-center justify-center text-slate-400" style={{ fontFamily: "'Times New Roman', Times, serif" }}>Chart not implemented</div>;
    }
  };

  return (
    <div className="space-y-6" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total Records" value={data.rows.length.toLocaleString()} subtext="Processed successfully" color={THEME_COLORS[0]} />
        <KPICard title="Data Columns" value={data.headers.length} subtext="Detected from source" color={THEME_COLORS[1]} />
        <KPICard title="Visual Units" value={analysis.visualizations.length} subtext="Automated BI modules" color={THEME_COLORS[2]} />
        <KPICard title="Engine Status" value="Optimized" subtext="Scale: Corporate v3" color={THEME_COLORS[3]} />
      </div>

      <div className="bg-[#F3F4F6] p-4 rounded-xl shadow-inner border border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {analysis.visualizations.map((viz, idx) => (
            <div key={idx} className="bg-white border border-slate-200 p-6 rounded-lg shadow-sm flex flex-col h-[400px]">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h3 className="text-sm font-black text-slate-700 tracking-tight uppercase border-b-2 border-slate-100 pb-1 inline-block" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
                    {viz.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[9px] font-black text-sky-600 bg-sky-50 px-1.5 py-0.5 rounded uppercase" style={{ fontFamily: "'Times New Roman', Times, serif" }}>{viz.type}</span>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight" style={{ fontFamily: "'Times New Roman', Times, serif" }}>By {viz.xAxis}</p>
                  </div>
                </div>
              </div>
              <div className="flex-grow min-h-0 w-full">
                {renderChart(viz)}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="flex justify-center text-[10px] font-black text-slate-400 gap-6 uppercase tracking-widest bg-white p-3 rounded-lg border border-slate-100">
        <span className="flex items-center gap-1" style={{ fontFamily: "'Times New Roman', Times, serif" }}><span className="w-2 h-2 rounded-full bg-sky-500"></span> Metric 1</span>
        <span className="flex items-center gap-1" style={{ fontFamily: "'Times New Roman', Times, serif" }}><span className="w-2 h-2 rounded-full bg-purple-500"></span> Metric 2</span>
        <span className="flex items-center gap-1" style={{ fontFamily: "'Times New Roman', Times, serif" }}><span className="w-2 h-2 rounded-full bg-sky-300"></span> Trend</span>
      </div>
    </div>
  );
};
