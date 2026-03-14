import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ReportDetailsModal from '../../components/worker/ReportDetailsModal';
import { STATUS_COLORS, STATUS_LABELS, SEVERITY_COLORS, SEVERITY_LABELS } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';
import incidentService from '../../services/incidentService';
import useDebounce from '../../hooks/useDebounce';
import { Search, Filter, Eye, ChevronLeft, ChevronRight } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'draft', label: 'Draft' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
];

const SEVERITY_OPTIONS = [
  { value: '', label: 'All Severity' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

const MyReports = () => {
  const navigate = useNavigate();
  const [reports, setReports]             = useState([]);
  const [pagination, setPagination]       = useState({ total: 0, pages: 1 });
  const [loading, setLoading]             = useState(true);
  const [search, setSearch]               = useState('');
  const [statusFilter, setStatusFilter]   = useState('');
  const [severityFilter, setSeverity]     = useState('');
  const [selectedIncident, setSelected]   = useState(null);
  const [page, setPage]                   = useState(1);
  const [error, setError]                 = useState('');

  const debouncedSearch = useDebounce(search, 400);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (statusFilter)  params.status   = statusFilter;
      if (severityFilter) params.severity = severityFilter;
      const res = await incidentService.getMyReports(params);
      setReports(res.data.incidents || []);
      setPagination(res.data.pagination || { total: 0, pages: 1 });
    } catch (err) {
      setError('Failed to load reports');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, severityFilter]);

  useEffect(() => { fetchReports(); }, [fetchReports]);

  // Client-side search
  const filtered = reports.filter((r) =>
    r.incidentId?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
    r.description?.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" text="Loading reports..." />
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 flex flex-col gap-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-800">My Reports</h1>
        <button
          onClick={() => navigate('/worker/report')}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          + New Report
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by ID or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-blue-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-blue-500 bg-white"
        >
          {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select
          value={severityFilter}
          onChange={(e) => { setSeverity(e.target.value); setPage(1); }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:border-blue-500 bg-white"
        >
          {SEVERITY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {error && <p className="text-sm text-red-500 text-center">{error}</p>}

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Filter size={36} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">No reports found</p>
            <button
              onClick={() => navigate('/worker/report')}
              className="mt-3 text-sm text-blue-600 hover:underline"
            >
              Create your first report
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-4 py-3 text-gray-500 font-medium">Incident ID</th>
                    <th className="text-left px-4 py-3 text-gray-500 font-medium">Type</th>
                    <th className="text-left px-4 py-3 text-gray-500 font-medium">Severity</th>
                    <th className="text-left px-4 py-3 text-gray-500 font-medium">Status</th>
                    <th className="text-left px-4 py-3 text-gray-500 font-medium">Date</th>
                    <th className="text-left px-4 py-3 text-gray-500 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map((r) => (
                    <tr key={r._id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-800">{r.incidentId}</td>
                      <td className="px-4 py-3 text-gray-600 capitalize">{r.incidentType?.replace('_', ' ')}</td>
                      <td className="px-4 py-3">
                        <Badge label={SEVERITY_LABELS[r.severity]} colorClass={SEVERITY_COLORS[r.severity]} />
                      </td>
                      <td className="px-4 py-3">
                        <Badge label={STATUS_LABELS[r.status]} colorClass={STATUS_COLORS[r.status]} />
                      </td>
                      <td className="px-4 py-3 text-gray-500">{formatDate(r.createdAt)}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => setSelected(r)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                          <Eye size={16} className="text-gray-500" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-gray-50">
              {filtered.map((r) => (
                <div key={r._id} className="p-4 flex items-center justify-between">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-sm font-medium text-gray-800">{r.incidentId}</span>
                    <div className="flex gap-2 flex-wrap">
                      <Badge label={SEVERITY_LABELS[r.severity]} colorClass={SEVERITY_COLORS[r.severity]} />
                      <Badge label={STATUS_LABELS[r.status]} colorClass={STATUS_COLORS[r.status]} />
                    </div>
                    <span className="text-xs text-gray-400">{formatDate(r.createdAt)}</span>
                  </div>
                  <button onClick={() => setSelected(r)} className="p-2 hover:bg-gray-100 rounded-lg">
                    <Eye size={16} className="text-gray-500" />
                  </button>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                <p className="text-xs text-gray-400">
                  Page {page} of {pagination.pages} • {pagination.total} total
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                    className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={() => setPage(page + 1)}
                    disabled={page === pagination.pages}
                    className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-40"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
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

export default MyReports;