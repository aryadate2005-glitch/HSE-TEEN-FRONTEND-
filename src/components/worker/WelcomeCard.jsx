import { useAuth } from '../../context/AuthContext';
import { ShieldCheck } from 'lucide-react';
import { formatRole } from '../../utils/formatters';

const WelcomeCard = ({ onReportClick }) => {
  const { user } = useAuth();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-blue-100 text-sm">{getGreeting()},</p>
          <h2 className="text-2xl font-bold mt-1">{user?.name}</h2>
          <p className="text-blue-200 text-sm mt-1">
            {formatRole(user?.role)} • {user?.department || 'HSE System'}
          </p>
        </div>
        <div className="bg-white/20 p-4 rounded-xl">
          <ShieldCheck size={36} className="text-white" />
        </div>
      </div>

      <button
        onClick={onReportClick}
        className="mt-6 bg-white text-blue-600 font-semibold px-6 py-2.5 rounded-lg hover:bg-blue-50 transition-colors text-sm"
      >
        + Report Incident
      </button>
    </div>
  );
};

export default WelcomeCard;