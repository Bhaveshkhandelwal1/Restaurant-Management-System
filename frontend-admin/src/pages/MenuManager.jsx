import { useEffect, useState } from 'react';
import client from '../api/client';

const blankItem = {
  name: '',
  description: '',
  priceCents: 0,
  categoryId: '',
};

const MenuManager = () => {
  const [menu, setMenu] = useState([]);
  const [form, setForm] = useState(blankItem);
  const [message, setMessage] = useState('');

  const loadMenu = () =>
    client.get('/menu').then((response) => {
      setMenu(response.data);
      if (!form.categoryId && response.data[0]) {
        setForm((prev) => ({ ...prev, categoryId: response.data[0].Id }));
      }
    });

  useEffect(() => {
    loadMenu();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await client.post('/menu/items', {
        ...form,
        priceCents: Number(form.priceCents),
        categoryId: Number(form.categoryId),
      });
      setMessage('Item saved');
      setForm(blankItem);
      loadMenu();
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div>
      <h1>Menu</h1>
      {message && <p>{message}</p>}
      <form className="panel" onSubmit={handleSubmit}>
        <label>
          Name
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label>
          Description
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>
        <label>
          Price (₹)
          <input
            type="number"
            value={form.priceCents / 100}
            onChange={(e) => setForm({ ...form, priceCents: Number(e.target.value) * 100 })}
          />
        </label>
        <label>
          Category
          <select
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
          >
            {menu.map((category) => (
              <option key={category.Id} value={category.Id}>
                {category.Name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">Save item</button>
      </form>
      <div className="menu-table">
        {menu.map((category) => (
          <section key={category.Id}>
            <h2>{category.Name}</h2>
            <ul>
              {category.items.map((item) => (
                <li key={item.Id}>
                  {item.Name} — ₹{(item.PriceCents / 100).toFixed(2)}
                  <button type="button" onClick={() => client.delete(`/menu/items/${item.Id}`).then(loadMenu)}>
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
};

export default MenuManager;

