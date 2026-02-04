import { PrintRecord, ChartData } from '../types';

// Helper to clean CSV values
const cleanValue = (val: string | undefined): string => {
  if (!val) return '';
  let cleaned = val.trim();
  if (cleaned.startsWith('"') && cleaned.endsWith('"')) {
    cleaned = cleaned.slice(1, -1);
  }
  return cleaned.trim();
};

const parseNumber = (val: string): number => {
  if (!val) return 0;
  const num = parseInt(val.replace(/,/g, ''), 10);
  return isNaN(num) ? 0 : num;
};

// Helper to extract year from date string securely
export const getYearFromDate = (dateStr: string): string => {
  const match = dateStr.match(/\b(20\d{2})\b/);
  if (match) return match[1];
  
  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) return d.getFullYear().toString();
  
  return 'Unknown';
};

// Helper to normalize date to YYYY-MM-DD
const normalizeDate = (dateStr: string): string => {
  if (!dateStr) return '';
  const isoMatch = dateStr.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
  const thMatch = dateStr.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/);
  if (thMatch) return `${thMatch[3]}-${thMatch[2].padStart(2, '0')}-${thMatch[1].padStart(2, '0')}`;
  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) return d.toISOString().split('T')[0];
  return dateStr;
};

export const parseCSV = (csvText: string): PrintRecord[] => {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];
  const splitRegex = /,(?=(?:(?:[^"]*"){2})*[^"]*$)/;

  return lines.slice(1).map(line => {
    if (!line.trim()) return null;
    const values = line.split(splitRegex).map(cleanValue);
    if (values.length < 2) return null;
    return {
      date: values[0] || '',
      user_type: values[1] || 'Unknown',
      department: values[2] || 'Unassigned',
      pages_per_sheet: parseNumber(values[3]) || 1,
      total_pages: parseNumber(values[4]),
      copies: parseNumber(values[5]),
      sheet_used: parseNumber(values[6]),
    };
  }).filter((record): record is PrintRecord => record !== null);
};

// NEW: Export to CSV Function
export const exportToCSV = (data: PrintRecord[], filename: string) => {
  if (!data || !data.length) return;

  const headers = ['Date', 'User Type', 'Department', 'Pages Per Sheet', 'Total Pages', 'Copies', 'Sheet Used'];
  const keys: (keyof PrintRecord)[] = ['date', 'user_type', 'department', 'pages_per_sheet', 'total_pages', 'copies', 'sheet_used'];

  const csvContent = [
    headers.join(','),
    ...data.map(item => 
      keys.map(key => {
        const val = item[key];
        const stringVal = String(val).replace(/"/g, '""'); // Escape quotes
        return `"${stringVal}"`;
      }).join(',')
    )
  ].join('\n');

  // Add BOM for Excel UTF-8 compatibility
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// NEW: Prepare Data for AI Summary (Lightweight)
export const prepareAiSummary = (data: PrintRecord[]) => {
  const totalSheets = data.reduce((acc, curr) => acc + curr.sheet_used, 0);
  const totalPages = data.reduce((acc, curr) => acc + curr.total_pages, 0);
  
  // Department breakdown (Top 5)
  const deptMap = new Map<string, number>();
  data.forEach(d => deptMap.set(d.department, (deptMap.get(d.department) || 0) + d.sheet_used));
  const topDepts = Array.from(deptMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, val]) => `${name}: ${val} sheets`);

  // Single vs Double sided
  let single = 0, double = 0;
  data.forEach(d => d.pages_per_sheet > 1 ? double += d.sheet_used : single += d.sheet_used);

  return JSON.stringify({
    total_sheets_used: totalSheets,
    total_impressions: totalPages,
    top_departments: topDepts,
    paper_usage_type: { single_sided_sheets: single, double_sided_sheets: double },
    record_count: data.length
  }, null, 2);
};

// --- Data Aggregation ---

export const getDepartmentData = (data: PrintRecord[]): ChartData[] => {
  const map = new Map<string, number>();
  data.forEach(item => {
    const dept = item.department ? item.department.trim() : 'Unknown';
    const current = map.get(dept) || 0;
    map.set(dept, current + item.sheet_used);
  });
  return Array.from(map.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
};

export const getUserTypeData = (data: PrintRecord[]): ChartData[] => {
  const map = new Map<string, number>();
  data.forEach(item => {
    const type = item.user_type ? item.user_type.trim() : 'Unknown';
    const current = map.get(type) || 0;
    map.set(type, current + item.sheet_used);
  });
  return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
};

export const getPagesPerSheetData = (data: PrintRecord[]): ChartData[] => {
  let single = 0;
  let double = 0;
  data.forEach(item => {
    if (item.pages_per_sheet <= 1) single++;
    else double++; 
  });
  return [
    { name: 'Standard (1 Page)', value: single, color: '#f59e0b' },
    { name: 'Eco-Friendly (2+ Pages)', value: double, color: '#10b981' },
  ];
};

// Year-over-Year Data Aggregation
export const getYoYData = (data: PrintRecord[]) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const result: any[] = months.map(m => ({ month: m }));
  const yearsSet = new Set<string>();

  data.forEach(item => {
    const dateKey = normalizeDate(item.date); // YYYY-MM-DD
    if (dateKey) {
      const dateObj = new Date(dateKey);
      if (!isNaN(dateObj.getTime())) {
        const year = dateObj.getFullYear().toString();
        const monthIndex = dateObj.getMonth(); // 0-11
        yearsSet.add(year);
        const currentVal = result[monthIndex][year] || 0;
        result[monthIndex][year] = currentVal + item.sheet_used;
      }
    }
  });

  return {
    data: result,
    years: Array.from(yearsSet).sort().reverse()
  };
};

// Day of Week Analysis (Sorted Monday -> Sunday)
export const getDayOfWeekData = (data: PrintRecord[]): ChartData[] => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const counts = new Array(7).fill(0);

  data.forEach(item => {
    const dateKey = normalizeDate(item.date);
    if (dateKey) {
      const dateObj = new Date(dateKey);
      if (!isNaN(dateObj.getDay())) {
        counts[dateObj.getDay()] += item.sheet_used;
      }
    }
  });

  // Reorder to Monday(1) ... Saturday(6), Sunday(0)
  const monFirstIndices = [1, 2, 3, 4, 5, 6, 0];
  const maxVal = Math.max(...counts);

  return monFirstIndices.map((dayIndex) => {
    const val = counts[dayIndex];
    return {
      name: days[dayIndex],
      value: val,
      color: val === maxVal && maxVal > 0 ? '#10b981' : '#d1fae5' // Highlight peak day
    };
  });
};

// Environmental & Cost Impact Calculations
export const getEnvironmentalImpact = (totalSheets: number, totalPages: number) => {
  const treesConsumed = totalSheets / 8333;
  const co2EmittedKg = (totalSheets * 0.0045); 
  const waterUsedLiters = totalSheets * 0.3; 
  const estimatedCostTHB = (totalSheets * 0.50) + (totalPages * 0.30);

  return {
    trees: treesConsumed,
    co2: co2EmittedKg,
    water: waterUsedLiters,
    cost: estimatedCostTHB
  };
};

// --- Helpers ---

export const getUniqueYears = (data: PrintRecord[]): string[] => {
  const years = new Set<string>();
  data.forEach(d => {
    const y = getYearFromDate(d.date);
    if (y !== 'Unknown') years.add(y);
  });
  return Array.from(years).sort().reverse();
};

export const getUniqueDepartments = (data: PrintRecord[]): string[] => {
  const depts = new Set<string>();
  data.forEach(d => {
    if (d.department) depts.add(d.department.trim());
  });
  return Array.from(depts).sort();
};