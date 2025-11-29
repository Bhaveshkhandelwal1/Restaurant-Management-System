import { useEffect, useState } from 'react';
import client from '../api/client';

const TablesPage = () => {
  const [tables, setTables] = useState([]);
  const [form, setForm] = useState({ label: '', location: '' });

  const loadTables = () => client.get('/tables').then((res) => setTables(res.data));

  useEffect(() => {
    loadTables();
  }, []);

  const handleCreate = async (event) => {
    event.preventDefault();
    await client.post('/tables', form);
    setForm({ label: '', location: '' });
    loadTables();
  };

  return (
    <div>
      <h1>Tables & QR</h1>
      <form className="panel" onSubmit={handleCreate}>
        <label>
          Label
          <input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
        </label>
        <label>
          Location
          <input
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
          />
        </label>
        <button type="submit">Create table</button>
      </form>
      <table>
        <thead>
          <tr>
            <th>Label</th>
            <th>Location</th>
            <th>QR Code</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tables.map((table) => (
            <tr key={table.Id}>
              <td>{table.Label}</td>
              <td>{table.Location}</td>
              <td>
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
                    `${import.meta.env.VITE_CUSTOMER_APP_URL || 'http://localhost:5173'}?code=${table.Code}`
                  )}`}
                >
                  Download QR
                </a>
                <br />
                <small style={{ color: '#666', fontSize: '0.85rem' }}>
                  Code: {table.Code}
                </small>
              </td>
              <td>
                <button
                  type="button"
                  onClick={() => client.post(`/tables/${table.Id}/refresh-code`).then(loadTables)}
                >
                  Refresh code
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TablesPage;

