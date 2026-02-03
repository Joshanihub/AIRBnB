import React from 'react';
import { clsx } from 'clsx';

interface Column<T> {
  header: string;
  accessor: keyof T | ((item: T) => React.ReactNode);
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[] | null | undefined;
  isLoading?: boolean;
}

export function DataTable<T extends { id: string | number }>({ 
  columns, 
  data, 
  isLoading 
}: DataTableProps<T>) {
  // Ensure data is always an array
  const safeData = Array.isArray(data) ? data : [];
  
  if (isLoading) {
    return (
      <div className="w-full space-y-4 animate-pulse p-8">
        <div className="h-10 bg-white/5 rounded-xl w-full"></div>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-16 bg-white/5 rounded-xl w-full"></div>
        ))}
      </div>
    );
  }

  if (safeData.length === 0) {
    return (
      <div className="glass-panel rounded-[32px] p-20 text-center border-white/5">
        <p className="text-bnb-silver/40 font-bold uppercase tracking-widest">No records found in this section</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/5 bg-white/[0.02]">
            {columns.map((column, index) => (
              <th 
                key={index} 
                className="px-8 py-5 text-[10px] font-bold uppercase text-bnb-silver/40 tracking-[0.2em]"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {safeData.map((item) => (
            <tr key={item.id} className="hover:bg-white/[0.02] transition-colors group">
              {columns.map((column, index) => (
                <td key={index} className="px-8 py-6">
                  <div className="transition-transform group-hover:translate-x-1 duration-300">
                    {typeof column.accessor === 'function' 
                      ? column.accessor(item) 
                      : (item[column.accessor] as React.ReactNode)}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
