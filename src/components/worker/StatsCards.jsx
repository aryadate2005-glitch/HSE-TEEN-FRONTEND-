import { FileText, Clock, CheckCircle, AlertTriangle } from 'lucide-react';

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex items-center gap-4">
    <div className={`p-3 rounded-xl ${color}`}>
      <Icon size={20} className="text-white" />
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-800">{value ?? 0}</p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
    </div>
  </div>
);

const StatsCards = ({ stats }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="Total Reports" value={stats?.total} icon={FileText} color="bg-blue-500" />
      <StatCard label="Submitted" value={stats?.submitted} icon={Clock} color="bg-yellow-500" />
      <StatCard label="Resolved" value={stats?.resolved} icon={CheckCircle} color="bg-green-500" />
      <StatCard label="Drafts" value={stats?.drafts} icon={AlertTriangle} color="bg-gray-400" />
    </div>
  );
};

export default StatsCards;