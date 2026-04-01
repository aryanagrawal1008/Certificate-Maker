import Papa from 'papaparse';
import * as XLSX from 'xlsx';

export async function parseNamesFromFile(file: File): Promise<string[]> {
  const extension = file.name.split('.').pop()?.toLowerCase();

  return new Promise((resolve, reject) => {
    if (extension === 'csv') {
      Papa.parse(file, {
        header: false,
        complete: (results) => {
          const names = results.data
            .flat()
            .map((name) => String(name).trim())
            .filter((name) => name.length > 0);
          resolve(names);
        },
        error: (error) => reject(error),
      });
    } else if (extension === 'xlsx' || extension === 'xls') {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const json = XLSX.utils.sheet_to_json<string[]>(worksheet, { header: 1 });
          
          const names = json
            .flat()
            .map((name) => String(name).trim())
            .filter((name) => name !== 'undefined' && name.length > 0);
          resolve(names);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsArrayBuffer(file);
    } else {
      reject(new Error('Unsupported file type. Please upload a CSV or Excel file.'));
    }
  });
}
