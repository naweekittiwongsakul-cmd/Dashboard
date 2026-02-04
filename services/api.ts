import { parseCSV } from '../utils/dataProcessing';
import { PrintRecord } from '../types';

const DATA_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQdJ38AmRNbnq90iaHloOGkjLhWvUmiTAH_RshxB0HCoZWbcLTnvg4w_BSWQlT8B-DKyP68DHmJcXzA/pub?gid=0&single=true&output=csv';

export const fetchPrintData = async (): Promise<PrintRecord[]> => {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`Failed to fetch data: ${response.statusText}`);
    }
    const text = await response.text();
    return parseCSV(text);
  } catch (error) {
    console.error("Error loading print data:", error);
    throw error;
  }
};
