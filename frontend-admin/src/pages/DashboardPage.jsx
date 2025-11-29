import { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import client from '../api/client';

const statuses = ['PENDING', 'PREPARING', 'READY', 'DELIVERED'];

const DashboardPage = () => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    client
      .get('/orders')
      .then((response) => setOrders(response.data))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    const socket = io(import.meta.env.VITE_API_BASE_URL?.replace('/api', '') ?? 'http://localhost:4000');
    socket.on('admin_order_update', (order) => {
      setOrders((prev) => {
        const others = prev.filter((item) => item.Id !== order.id);
        return [{ ...order, Id: order.id }, ...others];
      });
    });
    return () => {
      socket.disconnect();
    };
  }, []);

  const grouped = useMemo(
    () =>
      statuses.reduce(
        (acc, status) => ({
          ...acc,
          [status]: orders.filter((order) => (order.Status || order.status) === status),
        }),
        {}
      ),
    [orders]
  );

  if (error) {
    return <p className="error">{error}</p>;
  }

  return (
    <div>
      <h1>Live Orders</h1>
      <div className="board">
        {statuses.map((status) => (
          <section key={status}>
            <h2>{status}</h2>
            {grouped[status]?.map((order) => (
              <article key={order.Id || order.id} className="order-card">
                <header>
                  <strong>#{order.OrderCode || order.orderCode}</strong>
                  <span>{order.TableLabel || order.tableLabel}</span>
                </header>
                <p>Total ₹{((order.TotalCents || order.totalCents) / 100).toFixed(2)}</p>
                <small>{new Date(order.CreatedAt || order.createdAt).toLocaleTimeString()}</small>
                <button
                  type="button"
                  onClick={async () => {
                    const nextIndex = statuses.indexOf(order.Status || order.status) + 1;
                    if (nextIndex >= statuses.length) return;
                    await client.patch(`/orders/${order.Id || order.id}/status`, {
                      status: statuses[nextIndex],
                    });
                  }}
                >
                  Advance
                </button>
              </article>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;

