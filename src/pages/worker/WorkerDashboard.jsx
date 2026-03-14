import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import WelcomeCard from '../../components/worker/WelcomeCard';
import StatsCards from '../../components/worker/StatsCards';
import SafetyTipsCard from '../../components/worker/SafetyTipsCard';
import ReportDetailsModal from '../../components/worker/ReportDetailsModal';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { STATUS_COLORS, STATUS_LABELS, SEVERITY_COLORS, SEVERITY_LABELS } from '../../utils/constants';
import { formatTimeAgo } from '../../utils/formatters';
import incidentService from '../../services/incidentService';
import { Eye } from 'lucide-react';

const WorkerDashboard = () => {
  const navigate = useNavigate();
  const [dashboard, setDashboard]         = useState(null);
  const [loading, setLoading]             = useState(true);
  const [selectedIncident, setSelected]   = useState(null);
  const [error, setError]                 = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await incidentService.getDashboard();
        setDashboard(res.data);
      } catch (err) {
        setError('Failed to load dashboard');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">

      <WelcomeCard onReportClick={() => navigate('/worker/report')} />

      <StatsCards stats={dashboard?.stats} />

      <SafetyTipsCard />

      {/* Recent Reports */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold text-gray-800">Recent Reports</h3>
          <button onClick={() => navigate('/worker/reports')} className="text-sm text-blue-600 hover:underline">
            View All
          </button>
        </div>

        {error && (
          <div className="p-6 text-center text-red-500 text-sm">{error}</div>
        )}

        {!error && (!dashboard?.recentReports || dashboard.recentReports.length === 0) && (
          <div className="p-8 text-center">
            <p className="text-gray-400 text-sm">No reports yet.</p>
            <button
              onClick={() => navigate('/worker/report')}
              className="mt-2 text-sm text-blue-600 hover:underline"
            >
              Create your first report
            </button>
          </div>
        )}

        {!error && dashboard?.recentReports?.length > 0 && (
          <div className="divide-y divide-gray-50">
            {dashboard.recentReports.map((report) => (
              <div key={report._id} className="flex items-center justify-between p-4 hover:bg-gray-50">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-gray-800">{report.incidentId}</span>
                    <Badge label={SEVERITY_LABELS[report.severity]} colorClass={SEVERITY_COLORS[report.severity]} />
                    <Badge label={STATUS_LABELS[report.status]} colorClass={STATUS_COLORS[report.status]} />
                  </div>
                  <span className="text-xs text-gray-400">{formatTimeAgo(report.createdAt)}</span>
                </div>
                <button
                  onClick={() => setSelected(report)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Eye size={16} className="text-gray-500" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <ReportDetailsModal
        isOpen={!!selectedIncident}
        onClose={() => setSelected(null)}
        incident={selectedIncident}
      />
    </div>
  );
};

export default WorkerDashboard;