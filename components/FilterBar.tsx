import React from 'react';
import { Filter, X, Download, Sparkles } from 'lucide-react';

interface Props {
  years: string[];
  departments: string[];
  selectedYear: string;
  selectedDept: string;
  onYearChange: (year: string) => void;
  onDeptChange: (dept: string) => void;
  onReset: () => void;
  onExport: () => void;
  onAiAnalyze: () => void;
}

const FilterBar: React.FC<Props> = ({
  years,
  departments,
  selectedYear,
  selectedDept,
  onYearChange,
  onDeptChange,
  onReset,
  onExport,
  onAiAnalyze
}) => {
  const hasFilter = selectedYear !== '' || selectedDept !== '';

  return (
    <div className="bg-white/80 backdrop-blur-md border border-eco-200 p-4 rounded-2xl shadow-sm mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
      <div className="flex items-center gap-2 text-eco-800 font-medium">
        <div className="bg-eco-100 p-2 rounded-lg">
          <Filter className="w-5 h-5 text-eco-600" />
        </div>
        <span>Filter Data</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
        {/* Year Filter */}
        <div className="relative">
          <select
            value={selectedYear}
            onChange={(e) => onYearChange(e.target.value)}
            className="w-full sm:w-40 appearance-none bg-white border border-eco-200 text-gray-700 py-2.5 px-4 pr-8 rounded-xl focus:outline-none focus:ring-2 focus:ring-eco-500 focus:border-transparent transition-all cursor-pointer hover:border-eco-400"
          >
            <option value="">All Years</option>
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
          </div>
        </div>

        {/* Department Filter */}
        <div className="relative">
          <select
            value={selectedDept}
            onChange={(e) => onDeptChange(e.target.value)}
            className="w-full sm:w-48 appearance-none bg-white border border-eco-200 text-gray-700 py-2.5 px-4 pr-8 rounded-xl focus:outline-none focus:ring-2 focus:ring-eco-500 focus:border-transparent transition-all cursor-pointer hover:border-eco-400"
          >
            <option value="">All Departments</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
          </div>
        </div>
        
        {/* Export Button */}
        <button
          onClick={onExport}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium text-sm"
          title="Download CSV"
        >
          <Download className="w-4 h-4" />
          <span className="hidden sm:inline">Export</span>
        </button>

         {/* AI Insight Button */}
         <button
          onClick={onAiAnalyze}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all font-medium text-sm"
          title="Get AI Insights"
        >
          <Sparkles className="w-4 h-4 text-yellow-200" />
          <span>AI Insight</span>
        </button>

        {/* Reset Button */}
        {hasFilter && (
          <button
            onClick={onReset}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors font-medium text-sm"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default FilterBar;