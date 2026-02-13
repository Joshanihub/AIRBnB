import React from 'react';

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
}

export const ChartCard = ({ title, children }: ChartCardProps) => {
  return (
    <div className="bg-white p-8 rounded-2xl border shadow-sm">
      <h3 className="text-lg font-bold mb-8 text-gray-900">{title}</h3>
      <div className="h-80 w-full">
        {children}
      </div>
    </div>
  );
};
