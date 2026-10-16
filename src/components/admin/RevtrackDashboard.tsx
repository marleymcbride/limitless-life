'use client';

import { useState, useEffect, useMemo } from 'react';

export type SortColumn =
  | 'category'
  | 'publishedAt'
  | 'firstEventAt'
  | 'name'
  | 'views'
  | 'clicks'
  | 'cvr'
  | 'emails'
  | 'sales'
  | 'revenue'
  | 'revenuePerView';

export type SortDirection = 'asc' | 'desc';

interface CampaignData {
  id: string;
  name: string;
  category: 'comm' | 'video' | 'web';
  utmCampaign: string;
  sourceUrl?: string;
  publishedAt?: string;
  firstEventAt?: string;
  views: number;
  clicks: number;
  emails: number;
  sales: number;
  revenue: number;
  revenuePerView: number;
  cvr?: number | null;
}

interface RevtrackResponse {
  campaigns: CampaignData[];
  total: number;
}

/**
 * Format number with thousands separator
 */
function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

/**
 * Format number as currency
 */
function formatCurrency(num: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

/**
 * Format date in en-GB locale (DD/MM/YYYY)
 */
function formatDate(dateString?: string): string {
  if (!dateString) return '-';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(dateString));
}

/**
 * Format CVR as integer percentage or '-' if blank/no views
 * Matches Airtable formula: IF({Views}, ROUND(({Clicks} / {Views}) * 100, 0) & "%", BLANK())
 */
function formatCvr(cvr?: number | null, views?: number, clicks?: number): string {
  if (cvr !== null && cvr !== undefined) {
    return `${cvr}%`;
  }
  if (views && views > 0 && clicks !== undefined) {
    return `${Math.round((clicks / views) * 100)}%`;
  }
  return '-';
}

/**
 * Extract numerical CVR for comparison/sorting (-1 for null/no views)
 */
function getCvrValue(camp: CampaignData): number {
  if (camp.cvr !== null && camp.cvr !== undefined) return camp.cvr;
  if (camp.views && camp.views > 0 && camp.clicks !== undefined) {
    return Math.round((camp.clicks / camp.views) * 100);
  }
  return -1;
}

/**
 * Get category badge color
 */
function getCategoryColor(category: string): string {
  switch (category) {
    case 'video':
      return 'bg-blue-100 text-blue-800';
    case 'comm':
      return 'bg-green-100 text-green-800';
    case 'web':
      return 'bg-purple-100 text-purple-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

/**
 * RevtrackDashboard - Campaign revenue and performance tracking
 * Displays campaign metrics with revenue per view and CVR calculations
 * Shows color-coded categories, summary statistics, and interactive sorting
 */
export function RevtrackDashboard() {
  const [data, setData] = useState<CampaignData[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sorting state (default: newest published first)
  const [sortColumn, setSortColumn] = useState<SortColumn>('publishedAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/revtrack');

      if (!response.ok) {
        throw new Error(`Failed to fetch campaign data: ${response.statusText}`);
      }

      const result: RevtrackResponse = await response.json();
      setData(result.campaigns);
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch campaign data');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSort = (col: SortColumn) => {
    if (sortColumn === col) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(col);
      // Alphabetical columns start ascending; metric/number/date columns start descending (best/newest first)
      if (col === 'name' || col === 'category') {
        setSortDirection('asc');
      } else {
        setSortDirection('desc');
      }
    }
  };

  const toggleSortDirection = () => {
    setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
  };

  // Sort campaigns according to selected column and direction
  const sortedCampaigns = useMemo(() => {
    if (!data) return [];

    return [...data].sort((a, b) => {
      let valA: any;
      let valB: any;

      if (sortColumn === 'cvr') {
        valA = getCvrValue(a);
        valB = getCvrValue(b);
        // Put campaigns with no views (-1) at the bottom in both directions
        if (valA === -1 && valB === -1) return 0;
        if (valA === -1) return 1;
        if (valB === -1) return -1;
      } else if (sortColumn === 'publishedAt' || sortColumn === 'firstEventAt') {
        valA = a[sortColumn] ? new Date(a[sortColumn]!).getTime() : null;
        valB = b[sortColumn] ? new Date(b[sortColumn]!).getTime() : null;
        if (valA === null && valB === null) return 0;
        if (valA === null) return 1;
        if (valB === null) return -1;
      } else {
        valA = a[sortColumn];
        valB = b[sortColumn];
        if (valA === undefined || valA === null) return 1;
        if (valB === undefined || valB === null) return -1;
      }

      if (typeof valA === 'string' && typeof valB === 'string') {
        const cmp = valA.localeCompare(valB);
        return sortDirection === 'asc' ? cmp : -cmp;
      }

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, sortColumn, sortDirection]);

  // Calculate summary stats (over all campaigns)
  const totalViews = data?.reduce((sum, camp) => sum + camp.views, 0) || 0;
  const totalClicks = data?.reduce((sum, camp) => sum + camp.clicks, 0) || 0;
  const totalRevenue = data?.reduce((sum, camp) => sum + camp.revenue, 0) || 0;
  const totalSales = data?.reduce((sum, camp) => sum + camp.sales, 0) || 0;
  const avgRevenuePerView = totalViews > 0 ? totalRevenue / totalViews : 0;
  const overallCvr = totalViews > 0 ? Math.round((totalClicks / totalViews) * 100) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Revtrack Dashboard</h1>
          <p className="text-sm text-gray-600 mt-1">Campaign revenue and performance tracking</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors duration-200"
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Refresh Data'}
          </button>
          <button
            onClick={toggleSortDirection}
            title={`Current order: ${sortDirection === 'asc' ? 'Ascending (A → Z)' : 'Descending (Z → A)'}. Click to reverse.`}
            className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors duration-200 text-sm font-medium flex items-center gap-1"
          >
            <span>{sortDirection === 'asc' ? 'A → Z' : 'Z → A'}</span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading campaign data...</div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-bold">Error</p>
          <p className="text-red-600">{error}</p>
        </div>
      ) : !data || data.length === 0 ? (
        <div className="text-gray-500">No campaign data available</div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            <div className="bg-white border rounded-lg p-6 shadow-sm">
              <div className="text-sm text-gray-500 mb-1">Total Views</div>
              <div className="text-3xl font-bold text-gray-900">{formatNumber(totalViews)}</div>
            </div>

            <div className="bg-white border rounded-lg p-6 shadow-sm">
              <div className="text-sm text-gray-500 mb-1">Overall CVR</div>
              <div className="text-3xl font-bold text-gray-900">{overallCvr !== null ? `${overallCvr}%` : '-'}</div>
            </div>

            <div className="bg-white border rounded-lg p-6 shadow-sm">
              <div className="text-sm text-gray-500 mb-1">Total Revenue</div>
              <div className="text-3xl font-bold text-green-600">{formatCurrency(totalRevenue)}</div>
            </div>

            <div className="bg-white border rounded-lg p-6 shadow-sm">
              <div className="text-sm text-gray-500 mb-1">Total Sales</div>
              <div className="text-3xl font-bold text-gray-900">{formatNumber(totalSales)}</div>
            </div>

            <div className="bg-white border rounded-lg p-6 shadow-sm">
              <div className="text-sm text-gray-500 mb-1">Avg Rev/View</div>
              <div className="text-3xl font-bold text-gray-900">{formatCurrency(avgRevenuePerView)}</div>
            </div>
          </div>

          {/* Campaigns Table */}
          <div className="bg-white border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-900">
                  <tr>
                    <th
                      onClick={() => handleSort('category')}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-300 hover:text-white uppercase tracking-wider cursor-pointer select-none group"
                    >
                      <div className="flex items-center gap-1">
                        <span>CAT</span>
                        {sortColumn === 'category' ? (
                          <span className="text-blue-400 font-bold">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                        ) : (
                          <span className="text-gray-500 opacity-0 group-hover:opacity-60 text-[10px]">↕</span>
                        )}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('publishedAt')}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-300 hover:text-white uppercase tracking-wider cursor-pointer select-none group"
                    >
                      <div className="flex items-center gap-1">
                        <span>PUBLISHED</span>
                        {sortColumn === 'publishedAt' ? (
                          <span className="text-blue-400 font-bold">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                        ) : (
                          <span className="text-gray-500 opacity-0 group-hover:opacity-60 text-[10px]">↕</span>
                        )}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('firstEventAt')}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-300 hover:text-white uppercase tracking-wider cursor-pointer select-none group"
                    >
                      <div className="flex items-center gap-1">
                        <span>FIRST EVENT</span>
                        {sortColumn === 'firstEventAt' ? (
                          <span className="text-blue-400 font-bold">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                        ) : (
                          <span className="text-gray-500 opacity-0 group-hover:opacity-60 text-[10px]">↕</span>
                        )}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('name')}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-300 hover:text-white uppercase tracking-wider cursor-pointer select-none group"
                    >
                      <div className="flex items-center gap-1">
                        <span>SOURCE</span>
                        {sortColumn === 'name' ? (
                          <span className="text-blue-400 font-bold">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                        ) : (
                          <span className="text-gray-500 opacity-0 group-hover:opacity-60 text-[10px]">↕</span>
                        )}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('views')}
                      className="px-4 py-3 text-right text-xs font-medium text-gray-300 hover:text-white uppercase tracking-wider cursor-pointer select-none group"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>VIEWS</span>
                        {sortColumn === 'views' ? (
                          <span className="text-blue-400 font-bold">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                        ) : (
                          <span className="text-gray-500 opacity-0 group-hover:opacity-60 text-[10px]">↕</span>
                        )}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('clicks')}
                      className="px-4 py-3 text-right text-xs font-medium text-gray-300 hover:text-white uppercase tracking-wider cursor-pointer select-none group"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>CLICKS</span>
                        {sortColumn === 'clicks' ? (
                          <span className="text-blue-400 font-bold">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                        ) : (
                          <span className="text-gray-500 opacity-0 group-hover:opacity-60 text-[10px]">↕</span>
                        )}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('cvr')}
                      className="px-4 py-3 text-right text-xs font-medium text-gray-300 hover:text-white uppercase tracking-wider cursor-pointer select-none group"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>CVR</span>
                        {sortColumn === 'cvr' ? (
                          <span className="text-blue-400 font-bold">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                        ) : (
                          <span className="text-gray-500 opacity-0 group-hover:opacity-60 text-[10px]">↕</span>
                        )}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('emails')}
                      className="px-4 py-3 text-right text-xs font-medium text-gray-300 hover:text-white uppercase tracking-wider cursor-pointer select-none group"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>EMAILS</span>
                        {sortColumn === 'emails' ? (
                          <span className="text-blue-400 font-bold">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                        ) : (
                          <span className="text-gray-500 opacity-0 group-hover:opacity-60 text-[10px]">↕</span>
                        )}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('sales')}
                      className="px-4 py-3 text-right text-xs font-medium text-gray-300 hover:text-white uppercase tracking-wider cursor-pointer select-none group"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>SALES</span>
                        {sortColumn === 'sales' ? (
                          <span className="text-blue-400 font-bold">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                        ) : (
                          <span className="text-gray-500 opacity-0 group-hover:opacity-60 text-[10px]">↕</span>
                        )}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('revenue')}
                      className="px-4 py-3 text-right text-xs font-medium text-gray-300 hover:text-white uppercase tracking-wider cursor-pointer select-none group"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>($)</span>
                        {sortColumn === 'revenue' ? (
                          <span className="text-blue-400 font-bold">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                        ) : (
                          <span className="text-gray-500 opacity-0 group-hover:opacity-60 text-[10px]">↕</span>
                        )}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort('revenuePerView')}
                      className="px-4 py-3 text-right text-xs font-medium text-gray-300 hover:text-white uppercase tracking-wider cursor-pointer select-none group"
                    >
                      <div className="flex items-center justify-end gap-1">
                        <span>$/VIEW</span>
                        {sortColumn === 'revenuePerView' ? (
                          <span className="text-blue-400 font-bold">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                        ) : (
                          <span className="text-gray-500 opacity-0 group-hover:opacity-60 text-[10px]">↕</span>
                        )}
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {sortedCampaigns.map((campaign) => (
                    <tr key={campaign.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(
                            campaign.category
                          )}`}
                        >
                          {campaign.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(campaign.publishedAt)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(campaign.firstEventAt)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 max-w-xs truncate">
                        {campaign.sourceUrl ? (
                          <a
                            href={campaign.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            {campaign.name}
                          </a>
                        ) : (
                          <span>{campaign.name}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                        {formatNumber(campaign.views)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                        {formatNumber(campaign.clicks)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right font-medium">
                        {formatCvr(campaign.cvr, campaign.views, campaign.clicks)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                        {formatNumber(campaign.emails)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                        {formatNumber(campaign.sales)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-green-600 font-medium text-right">
                        {formatCurrency(campaign.revenue)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right">
                        {formatCurrency(campaign.revenuePerView)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
