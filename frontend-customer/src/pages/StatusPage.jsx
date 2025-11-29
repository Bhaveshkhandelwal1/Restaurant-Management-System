import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { api } from '../api/client';

const statusSteps = ['PENDING', 'PREPARING', 'READY', 'DELIVERED'];

const StatusPage = () => {
  const { orderId } = useParams();
  const [searchParams] = useSearchParams();
  const tableCode = searchParams.get('code');

  const [order, setOrder] = useState(null);
  const [tableInfo, setTableInfo] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [orderResponse, tableResponse] = await Promise.all([
          api.get(`/orders/${orderId}`),
          tableCode ? api.get(`/tables/code/${tableCode}`) : Promise.resolve({ data: null }),
        ]);
        setOrder(orderResponse.data);
        setTableInfo(tableResponse.data);
      } catch (err) {
        setError(err.message);
      }
    };
    fetchData();
  }, [orderId, tableCode]);

  useEffect(() => {
    if (!orderId) return undefined;
    const socket = io(import.meta.env.VITE_API_BASE_URL?.replace('/api', '') ?? 'http://localhost:4000');
    socket.emit('join_order_room', orderId);
    socket.on('order_status_update', (payload) => {
      if (payload.id?.toString() === orderId) {
        setOrder(payload);
      }
    });
    return () => {
      socket.disconnect();
    };
  }, [orderId]);

  if (error) {
    return (
      <div className="page-shell">
        <p className="error">{error}</p>
        <Link to={`/?code=${tableCode}`}>Return to menu</Link>
      </div>
    );
  }

  if (!order) {
    return <div className="page-shell">Loading order...</div>;
  }

  return (
    <div className="page-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">Order ID</p>
          <h1>#{order.orderCode}</h1>
          <p className="muted">Status updates happen in real-time.</p>
        </div>
        <div className="table-code">Table {tableInfo?.Label}</div>
      </header>
      <section className="status-steps">
        {statusSteps.map((step) => {
          const reached =
            statusSteps.indexOf(step) <= statusSteps.indexOf(order.status ?? 'PENDING');
          return (
            <div key={step} className={`status-step ${reached ? 'active' : ''}`}>
              <span>{step}</span>
            </div>
          );
        })}
      </section>
      <section className="order-items">
        <h2>Items</h2>
        <ul>
          {order.items.map((item) => (
            <li key={item.id}>
              <span>
                {item.quantity} × {item.name}
              </span>
              <span>₹{((item.priceCents * item.quantity) / 100).toFixed(2)}</span>
            </li>
          ))}
        </ul>
      </section>
      <Link className="button-link" to={`/?code=${tableCode}`}>
        Place another order
      </Link>
    </div>
  );
};

export default StatusPage;

