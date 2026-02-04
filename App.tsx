import React, { useEffect, useState, useMemo } from 'react';
import { fetchPrintData } from './services/api';
import { PrintRecord } from './types';
import { GoogleGenAI } from "@google/genai";
import { 
  getDepartmentData, 
  getPagesPerSheetData, 
  getYoYData, 
  getDayOfWeekData,
  getEnvironmentalImpact,
  getUniqueYears, 
  getUniqueDepartments,
  getYearFromDate,
  exportToCSV,
  prepareAiSummary
} from './utils/dataProcessing';
import { Leaf, FileText, Copy, BarChart3, Printer } from 'lucide-react';
import StatsCard from './components/StatsCard';
import DepartmentBarChart from './components/charts/DepartmentBarChart';
import EcoPieChart from './components/charts/EcoPieChart';
import TrendLineChart from './components/charts/TrendLineChart';
import DayOfWeekChart from './components/charts/DayOfWeekChart';
import ImpactMetrics from './components/ImpactMetrics';
import FilterBar from './components/FilterBar';
import InsightModal from './components/InsightModal';

const App: React.FC = () => {
  const [data, setData] = useState<PrintRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filter State
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [selectedDept, setSelectedDept] = useState<string>('');

  // AI Modal State
  const [isInsightModalOpen, setInsightModalOpen] = useState(false);
  const [isGeneratingInsight, setGeneratingInsight] = useState(false);
  const [insightContent, setInsightContent] = useState<string | null>(null);
  const [insightError, setInsightError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const rawData = await fetchPrintData();
        setData(rawData);
      } catch (err) {
        setError("Failed to load dashboard data. Please check your connection.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Compute Filter Options
  const availableYears = useMemo(() => getUniqueYears(data), [data]);
  const availableDepts = useMemo(() => getUniqueDepartments(data), [data]);

  // Compute Filtered Data for stats and basic charts
  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchYear = selectedYear ? getYearFromDate(item.date) === selectedYear : true;
      const matchDept = selectedDept ? item.department.trim() === selectedDept : true;
      return matchYear && matchDept;
    });
  }, [data, selectedYear, selectedDept]);

  // Special data handling for Trend Chart (Supports YoY comparison if All Years selected)
  const trendChartData = useMemo(() => {
    const baseData = selectedDept 
      ? data.filter(item => item.department.trim() === selectedDept)
      : data;
      
    const dataForTrend = selectedYear 
      ? baseData.filter(item => getYearFromDate(item.date) === selectedYear)
      : baseData;

    return getYoYData(dataForTrend);
  }, [data, selectedYear, selectedDept]);

  // Calculate Aggregates based on strictly filteredData
  const stats = useMemo(() => {
    if (filteredData.length === 0) return { totalSheets: 0, totalRequests: 0, totalPages: 0, paperSaved: 0 };
    
    const totalSheets = filteredData.reduce((sum, item) => sum + item.sheet_used, 0);
    const totalRequests = filteredData.length;
    const totalPages = filteredData.reduce((sum, item) => sum + item.total_pages, 0);
    
    // Paper Saved Logic
    const paperSaved = filteredData.reduce((sum, item) => {
      const factor = Math.max(1, item.pages_per_sheet);
      const theoreticalSheets = item.sheet_used * factor;
      return sum + (theoreticalSheets - item.sheet_used);
    }, 0);

    return { totalSheets, totalRequests, totalPages, paperSaved };
  }, [filteredData]);

  // Derived Data Sets
  const departmentData = useMemo(() => getDepartmentData(filteredData), [filteredData]);
  const pieData = useMemo(() => getPagesPerSheetData(filteredData), [filteredData]);
  const dayOfWeekData = useMemo(() => getDayOfWeekData(filteredData), [filteredData]);
  const impactData = useMemo(() => getEnvironmentalImpact(stats.totalSheets, stats.totalPages), [stats]);

  const handleResetFilters = () => {
    setSelectedYear('');
    setSelectedDept('');
  };

  const handleExport = () => {
    const dateStr = new Date().toISOString().split('T')[0];
    exportToCSV(filteredData, `ecoprint-data-${dateStr}.csv`);
  };

  const handleGenerateInsight = async () => {
    setInsightModalOpen(true);
    setInsightContent(null);
    setInsightError(null);
    
    // Check if we have data to analyze
    if (filteredData.length === 0) {
        setInsightContent("No data available to analyze. Please adjust your filters.");
        return;
    }

    setGeneratingInsight(true);

    try {
        const apiKey = process.env.API_KEY;
        if (!apiKey) {
            throw new Error("API Key not found");
        }

        const ai = new GoogleGenAI({ apiKey });
        const summary = prepareAiSummary(filteredData);
        
        const prompt = `You are a professional Environmental Analyst for an organization. 
        Analyze the following print usage statistics (JSON format):
        ${summary}

        Please provide a concise report in the following structure:
        1. **Executive Summary**: A 1-sentence overview of the current status.
        2. **Key Trends**: Identify 2 significant patterns (e.g., high usage departments, duplex printing ratio).
        3. **Environmental Impact**: Briefly mention the trees/water impact based on the sheet count.
        4. **Actionable Recommendations**: List 3 specific, numbered actions to reduce paper usage and costs.

        Tone: Professional, encouraging, and eco-conscious. Use emojis sparingly to highlight key points. Keep it under 250 words.`;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
        });

        setInsightContent(response.text || "No insight generated.");
    } catch (err: any) {
        console.error("AI Generation Error:", err);
        setInsightError("Unable to generate insights at this time. Please ensure the API Key is configured correctly.");
    } finally {
        setGeneratingInsight(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-eco-50 flex items-center justify-center flex-col">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-eco-600 mb-4 opacity-20"></div>
          <div className="absolute top-0 left-0 animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-eco-600 mb-4 animation-delay-150"></div>
        </div>
        <p className="text-eco-800 font-medium animate-pulse mt-4">Loading EcoPrint Analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-eco-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-red-100 text-center max-w-md">
          <div className="bg-red-50 p-4 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
             <Leaf className="w-10 h-10 text-red-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Something went wrong</h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-eco-600 text-white font-medium rounded-xl hover:bg-eco-700 transition-all shadow-lg hover:shadow-eco-200"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12 font-sans">
      
      {/* Decorative Background Elements */}
      <div className="fixed top-0 left-0 w-full h-96 bg-gradient-to-b from-eco-50/80 to-transparent -z-10" />

      <InsightModal 
        isOpen={isInsightModalOpen}
        onClose={() => setInsightModalOpen(false)}
        isLoading={isGeneratingInsight}
        content={insightContent}
        error={insightError}
      />

      {/* Modern Navbar */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-eco-500 to-eco-600 p-2.5 rounded-xl shadow-lg shadow-eco-200">
              <Leaf className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800 tracking-tight leading-none">EcoPrint</h1>
              <span className="text-xs font-semibold text-eco-600 uppercase tracking-widest">Analytics Dashboard</span>
            </div>
          </div>
          <div className="hidden sm:block text-sm text-gray-400 font-medium">
            Live Data • {new Date().toLocaleDateString()}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header Section */}
        <div className="mb-10 text-center sm:text-left">
          <h2 className="text-3xl font-extrabold text-gray-800 mb-3">Environmental Impact Overview</h2>
          <p className="text-gray-500 max-w-2xl">Track paper consumption, analyze trends, and monitor your organization's ecological footprint in real-time.</p>
        </div>

        {/* Filter Bar */}
        <FilterBar 
          years={availableYears}
          departments={availableDepts}
          selectedYear={selectedYear}
          selectedDept={selectedDept}
          onYearChange={setSelectedYear}
          onDeptChange={setSelectedDept}
          onReset={handleResetFilters}
          onExport={handleExport}
          onAiAnalyze={handleGenerateInsight}
        />

        {/* Impact Metrics (New Section) */}
        <div className="mb-10">
          <ImpactMetrics data={impactData} />
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatsCard 
            title="Total Sheets Used" 
            value={stats.totalSheets.toLocaleString()} 
            icon={FileText} 
            trend="Physical paper count"
          />
          <StatsCard 
            title="Print Requests" 
            value={stats.totalRequests.toLocaleString()} 
            icon={Printer} 
            trend="Individual jobs"
          />
          <StatsCard 
            title="Total Impressions" 
            value={stats.totalPages.toLocaleString()} 
            icon={Copy} 
            trend="Digital pages processed"
          />
          <StatsCard 
            title="Paper Saved" 
            value={stats.paperSaved > 0 ? stats.paperSaved.toLocaleString() : 0} 
            icon={Leaf} 
            trend={stats.paperSaved > 0 ? "Through duplex/N-up" : "No savings detected"}
          />
        </div>

        {/* Main Charts Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <TrendLineChart data={trendChartData.data} years={trendChartData.years} />
          </div>
          <div className="lg:col-span-1 flex flex-col gap-8">
             {/* Stacked smaller charts */}
            <EcoPieChart data={pieData} />
            <DayOfWeekChart data={dayOfWeekData} />
          </div>
        </div>

        {/* Bottom Charts */}
        <div className="grid grid-cols-1 gap-8">
           <DepartmentBarChart data={departmentData} />
        </div>
        
        {/* Footer info */}
        <div className="mt-16 text-center text-sm text-gray-400 flex flex-col items-center gap-2">
          <div className="w-12 h-1 bg-eco-200 rounded-full mb-2" />
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            <span>EcoPrint Analytics System v1.0</span>
          </div>
          <p>Designed for sustainable office management</p>
        </div>
      </main>
    </div>
  );
};

export default App;