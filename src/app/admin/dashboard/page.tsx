import { TrendingUp, Users, DollarSign, CreditCard } from 'lucide-react';

export default function AdminDashboard() {
  const kpis = [
    { name: 'Total Revenue', value: '$12,450', icon: <DollarSign className="w-6 h-6" />, color: 'bg-green-500' },
    { name: 'Total Expenses', value: '$3,200', icon: <TrendingUp className="w-6 h-6" />, color: 'bg-red-500' },
    { name: 'Net Profit', value: '$9,250', icon: <CreditCard className="w-6 h-6" />, color: 'bg-blue-500' },
    { name: 'Total Clients', value: '148', icon: <Users className="w-6 h-6" />, color: 'bg-purple-500' },
  ];

  return (
    <div className="container py-12">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {kpis.map((kpi) => (
          <div key={kpi.name} className="bg-white p-6 rounded-2xl border shadow-sm flex items-center gap-4">
            <div className={`${kpi.color} p-3 rounded-xl text-white`}>
              {kpi.icon}
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{kpi.name}</p>
              <p className="text-2xl font-bold">{kpi.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Placeholder for Revenue Chart */}
        <div className="bg-white p-8 rounded-2xl border shadow-sm">
          <h3 className="text-lg font-bold mb-6">Revenue Overview</h3>
          <div className="h-64 bg-gray-50 rounded-xl flex items-end justify-between p-4 gap-2">
            {[40, 70, 45, 90, 65, 80, 50, 60, 85, 40, 75, 95].map((h, i) => (
              <div 
                key={i} 
                style={{ height: `${h}%` }} 
                className="w-full bg-primary/20 hover:bg-primary transition-colors rounded-t-sm"
              ></div>
            ))}
          </div>
          <div className="flex justify-between mt-4 text-xs text-gray-400 font-medium">
            <span>Jan</span><span>Mar</span><span>Jun</span><span>Sep</span><span>Dec</span>
          </div>
        </div>

        {/* Placeholder for Occupancy Chart */}
        <div className="bg-white p-8 rounded-2xl border shadow-sm">
          <h3 className="text-lg font-bold mb-6">Occupancy Rate</h3>
          <div className="h-64 flex items-center justify-center">
            <div className="relative w-48 h-48 rounded-full border-[16px] border-gray-100 flex items-center justify-center">
              <div 
                className="absolute inset-0 rounded-full border-[16px] border-primary border-t-transparent border-l-transparent rotate-45"
              ></div>
              <div className="text-center">
                <p className="text-3xl font-bold">78%</p>
                <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Booked</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
