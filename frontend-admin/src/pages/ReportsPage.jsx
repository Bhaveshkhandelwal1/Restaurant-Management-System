import { useEffect, useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import client from '../api/client';

const ReportsPage = () => {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    client
      .get('/reports/summary')
      .then((response) => setSummary(response.data))
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return <p className="error">{error}</p>;
  }
  if (!summary) {
    return <p>Loading reports...</p>;
  }

  return (
    <div>
      <h1>Reports</h1>
      <div className="metrics-grid">
        <article>
          <p className="eyebrow">Orders</p>
          <h2>{summary.totals.TotalOrders}</h2>
        </article>
        <article>
          <p className="eyebrow">Revenue</p>
          <h2>₹{((summary.totals.GrossSalesCents ?? 0) / 100).toFixed(2)}</h2>
        </article>
        <article>
          <p className="eyebrow">Avg fulfillment (min)</p>
          <h2>{Math.round(summary.totals.AvgMinutesToUpdate ?? 0)}</h2>
        </article>
      </div>
      <div className="panel">
        <h2>Top Items</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={summary.topItems}>
            <XAxis dataKey="Name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="TotalSold" fill="#1f7cff" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ReportsPage;

