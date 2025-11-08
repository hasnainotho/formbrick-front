import { useEffect, useState } from 'react';
import { BarChart3, PieChart, Download, TrendingUp } from 'lucide-react';
import { analyticsService, type FormAnalytics } from '../../services/analyticsService';

interface FormAnalyticsProps {
  formId: string;
  formTitle: string;
}

export function FormAnalyticsDashboard({ formId, formTitle }: FormAnalyticsProps) {
  const [analytics, setAnalytics] = useState<FormAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [formId]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await analyticsService.getFormAnalytics(formId);
      setAnalytics(data);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const csv = await analyticsService.exportResponsesToCSV(formId);
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${formTitle.replace(/\s+/g, '_')}_responses.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">No analytics data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">{formTitle} - Analytics</h2>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <Download size={18} />
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Total Responses"
          value={analytics.totalResponses}
          icon={<TrendingUp size={24} />}
          color="blue"
        />
        <StatCard
          title="Submitted"
          value={analytics.responsesByStatus.submitted || 0}
          icon={<BarChart3 size={24} />}
          color="green"
        />
        <StatCard
          title="Under Review"
          value={analytics.responsesByStatus.reviewed || 0}
          icon={<PieChart size={24} />}
          color="yellow"
        />
      </div>

      <div className="space-y-6">
        {analytics.questionAnalytics.map(qa => (
          <QuestionAnalyticsCard key={qa.questionId} data={qa} />
        ))}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'yellow';
}) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    yellow: 'bg-yellow-100 text-yellow-600',
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>{icon}</div>
      </div>
    </div>
  );
}

function QuestionAnalyticsCard({ data }: { data: typeof FormAnalytics.prototype.questionAnalytics[0] }) {
  const renderStats = () => {
    if (!data.statistics) return null;

    if (data.questionType === 'number' || data.questionType === 'rating') {
      return (
        <div className="grid grid-cols-3 gap-4 mt-4">
          <div className="bg-gray-50 rounded p-3">
            <p className="text-xs text-gray-600">Average</p>
            <p className="text-lg font-semibold text-gray-900">
              {data.statistics.numericAverage?.toFixed(2)}
            </p>
          </div>
          <div className="bg-gray-50 rounded p-3">
            <p className="text-xs text-gray-600">Minimum</p>
            <p className="text-lg font-semibold text-gray-900">{data.statistics.numericMin}</p>
          </div>
          <div className="bg-gray-50 rounded p-3">
            <p className="text-xs text-gray-600">Maximum</p>
            <p className="text-lg font-semibold text-gray-900">{data.statistics.numericMax}</p>
          </div>
        </div>
      );
    }

    if (data.statistics.distribution) {
      const entries = Object.entries(data.statistics.distribution).sort((a, b) => b[1] - a[1]);
      const total = entries.reduce((sum, [, count]) => sum + count, 0);

      return (
        <div className="mt-4 space-y-2">
          {entries.map(([option, count]) => {
            const percentage = total > 0 ? (count / total) * 100 : 0;
            return (
              <div key={option} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-700">{option}</span>
                  <span className="text-gray-600">
                    {count} ({percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold text-gray-900">{data.questionText}</h3>
          <p className="text-sm text-gray-600 mt-1">
            Type: {data.questionType.replace('_', ' ')} | {data.totalAnswers} responses
          </p>
        </div>
      </div>
      {renderStats()}
    </div>
  );
}
