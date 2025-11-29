import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { useCart } from '../context/CartContext';
import MenuItemCard from '../components/MenuItemCard';
import CartSummary from '../components/CartSummary';
import QRScanner from '../components/QRScanner';

const MenuPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tableCode = searchParams.get('code');
  const { cart, addItem, decrementItem, clearCart } = useCart();

  const [menu, setMenu] = useState([]);
  const [tableInfo, setTableInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [paymentPreference, setPaymentPreference] = useState('PAY_AT_COUNTER');
  const [search, setSearch] = useState('');
  const [manualCode, setManualCode] = useState('');
  const [showScanner, setShowScanner] = useState(false);

  // Handle QR code scan
  const handleQRScan = (scannedCode) => {
    setShowScanner(false);
    setError('');
    setSearchParams({ code: scannedCode });
    setLoading(true);
  };

  // Handle manual code entry
  const handleManualCodeSubmit = (e) => {
    e.preventDefault();
    if (manualCode.trim()) {
      setSearchParams({ code: manualCode.trim().toUpperCase() });
      setError('');
      setLoading(true);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      if (!tableCode) {
        setLoading(false);
        return;
      }

      setError('');
      setLoading(true);
      
      try {
        console.log(`Loading menu for table code: ${tableCode}`);
        
        // Load menu first (always needed)
        let menuResponse;
        try {
          menuResponse = await api.get('/menu');
          console.log('Menu response:', menuResponse.data);
          
          // Handle empty menu
          if (!menuResponse.data || (Array.isArray(menuResponse.data) && menuResponse.data.length === 0)) {
            console.warn('Menu is empty. Showing empty menu.');
            setMenu([]);
          } else {
            setMenu(menuResponse.data);
          }
        } catch (menuErr) {
          console.error('Menu loading error:', menuErr);
          // Check if it's a network error
          if (!menuErr.response) {
            throw new Error('Cannot connect to server. Please check if the backend is running.');
          }
          throw new Error(menuErr.response?.data?.message || menuErr.message || 'Failed to load menu');
        }

        // Try to get table info, but if not found, use default table info for testing
        try {
          const tableResponse = await api.get(`/tables/code/${tableCode}`);
          setTableInfo(tableResponse.data);
        } catch (tableErr) {
          console.log(`Table code "${tableCode}" not found. Error:`, tableErr.response?.status);
          // If table not found (404), use mock table info for testing
          if (tableErr.response?.status === 404) {
            console.log(`Table code "${tableCode}" not found in database. Using test mode.`);
            setTableInfo({
              Id: 0,
              Label: `Table ${tableCode}`,
              Location: 'Test Location',
              Code: tableCode,
            });
          } else if (!tableErr.response) {
            // Network error, but we still have menu, so continue
            console.warn('Table API error, but continuing with test table info');
            setTableInfo({
              Id: 0,
              Label: `Table ${tableCode}`,
              Location: 'Test Location',
              Code: tableCode,
            });
          } else {
            // Other error, but don't block menu loading
            console.warn('Table loading error:', tableErr);
            setTableInfo({
              Id: 0,
              Label: `Table ${tableCode}`,
              Location: 'Test Location',
              Code: tableCode,
            });
          }
        }

        setLoading(false);
      } catch (err) {
        console.error('Error loading data:', err);
        const errorMessage = err.message || err.response?.data?.message || 'Failed to load menu. Please try again.';
        setError(errorMessage);
        setLoading(false);
      }
    };
    loadData();
  }, [tableCode]);

  const filteredMenu = useMemo(() => {
    if (!search) return menu;
    const needle = search.toLowerCase();
    return menu.map((category) => ({
      ...category,
      items: category.items.filter(
        (item) =>
          item.Name.toLowerCase().includes(needle) ||
          item.Description?.toLowerCase().includes(needle) ||
          item.Tags?.toLowerCase().includes(needle)
      ),
    }));
  }, [menu, search]);

  const handleSubmit = async () => {
    if (!cart.items.length) return;

    try {
      const response = await api.post('/orders', {
        tableCode,
        paymentPreference,
        items: cart.items.map((item) => ({
          menuItemId: item.id,
          quantity: item.quantity,
        })),
      });
      clearCart();
      navigate(`/status/${response.data.id}?code=${tableCode}`, { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  // Landing page when no code is provided
  if (!tableCode && !loading) {
    return (
      <>
        {showScanner && (
          <QRScanner
            onScan={handleQRScan}
            onClose={() => setShowScanner(false)}
          />
        )}
        <div className="page-shell">
          <div style={{ maxWidth: '500px', margin: '0 auto', padding: '2rem', textAlign: 'center' }}>
            <h1>Welcome!</h1>
            <p style={{ marginBottom: '2rem', color: '#666' }}>
              Scan the QR code on your table or enter your table code below to start ordering.
            </p>
            
            {error && (
              <div style={{ 
                padding: '1rem', 
                marginBottom: '1rem', 
                backgroundColor: '#fee', 
                color: '#c33', 
                borderRadius: '8px' 
              }}>
                {error}
              </div>
            )}

            <button
              onClick={() => setShowScanner(true)}
              style={{
                width: '100%',
                padding: '1rem',
                fontSize: '1rem',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: 'bold',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem'
              }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <line x1="9" y1="3" x2="9" y2="21" />
                <line x1="15" y1="3" x2="15" y2="21" />
                <line x1="3" y1="9" x2="21" y2="9" />
                <line x1="3" y1="15" x2="21" y2="15" />
              </svg>
              Scan QR Code
            </button>

            <div style={{ margin: '1.5rem 0', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#ddd' }}></div>
              <span style={{ color: '#999', fontSize: '0.9rem' }}>OR</span>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#ddd' }}></div>
            </div>

            <form onSubmit={handleManualCodeSubmit} style={{ marginBottom: '2rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <input
                  type="text"
                  placeholder="Enter table code (e.g., TBL001)"
                  value={manualCode}
                  onChange={(e) => {
                    setManualCode(e.target.value.toUpperCase());
                    setError('');
                  }}
                  style={{
                    width: '100%',
                    padding: '1rem',
                    fontSize: '1rem',
                    border: '2px solid #ddd',
                    borderRadius: '8px',
                    textTransform: 'uppercase',
                    textAlign: 'center',
                    letterSpacing: '0.1em'
                  }}
                  autoFocus
                />
              </div>
              <button
                type="submit"
                disabled={!manualCode.trim()}
                style={{
                  width: '100%',
                  padding: '1rem',
                  fontSize: '1rem',
                  backgroundColor: manualCode.trim() ? '#007bff' : '#ccc',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: manualCode.trim() ? 'pointer' : 'not-allowed',
                  fontWeight: 'bold'
                }}
              >
                Start Ordering
              </button>
            </form>

            <p style={{ fontSize: '0.9rem', color: '#999' }}>
              Don't have a table code? Please ask your server for assistance.
            </p>
          </div>
        </div>
      </>
    );
  }

  if (loading) {
    return (
      <div className="page-shell">
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p>Loading your menu...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-shell">
        <div style={{ maxWidth: '500px', margin: '0 auto', padding: '2rem', textAlign: 'center' }}>
          <p className="error" style={{ marginBottom: '1rem', color: '#c33' }}>{error}</p>
          <div style={{ 
            marginBottom: '1.5rem', 
            padding: '1rem', 
            backgroundColor: '#f8f9fa', 
            borderRadius: '8px',
            fontSize: '0.9rem',
            color: '#666',
            textAlign: 'left'
          }}>
            <strong>Troubleshooting:</strong>
            <ul style={{ margin: '0.5rem 0', paddingLeft: '1.5rem' }}>
              <li>Make sure the backend is running on port 4000</li>
              <li>Check browser console (F12) for detailed error messages</li>
              <li>Verify the API URL is correct in your environment</li>
            </ul>
          </div>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button 
              type="button" 
              onClick={() => {
                setError('');
                setSearchParams({ code: tableCode });
                setLoading(true);
              }}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}
            >
              Retry
            </button>
            <button 
              type="button" 
              onClick={() => {
                setSearchParams({});
                setError('');
                setTableInfo(null);
                setMenu([]);
              }}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}
            >
              Enter Different Code
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {showScanner && (
        <QRScanner
          onScan={handleQRScan}
          onClose={() => setShowScanner(false)}
        />
      )}
      <div className="page-shell">
        <header className="page-header">
          <div>
            <p className="eyebrow">Table</p>
            <h1>{tableInfo?.Label}</h1>
            <p className="muted">{tableInfo?.Location}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
            <div className="table-code">#{tableInfo?.Code}</div>
            <button
              onClick={() => setShowScanner(true)}
              style={{
                padding: '0.5rem 1rem',
                fontSize: '0.85rem',
                backgroundColor: 'transparent',
                color: '#666',
                border: '1px solid #ddd',
                borderRadius: '6px',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              Change Table
            </button>
          </div>
        </header>
      <section className="search-bar">
        <input
          type="search"
          placeholder="Search dishes, ingredients, tags..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </section>
      <section className="menu-grid">
        {filteredMenu && filteredMenu.length > 0 ? (
          filteredMenu.map((category) => (
            <div key={category.Id}>
              <h2>{category.Name}</h2>
              <div className="category-grid">
                {category.items && category.items.length > 0 ? (
                  category.items.map((item) => (
                    <MenuItemCard
                      key={item.Id}
                      item={item}
                      onAdd={() =>
                        addItem({
                          id: item.Id,
                          title: item.Name,
                          priceCents: item.PriceCents,
                        })
                      }
                      onRemove={() => decrementItem(item.Id)}
                      quantity={cart.items.find((cartItem) => cartItem.id === item.Id)?.quantity || 0}
                    />
                  ))
                ) : (
                  <p className="muted">No items in this category.</p>
                )}
              </div>
            </div>
          ))
        ) : (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ marginBottom: '1rem' }}>No menu items available.</p>
            <p className="muted" style={{ fontSize: '0.9rem' }}>
              Please contact the restaurant or check back later.
            </p>
          </div>
        )}
      </section>
      <CartSummary
        cart={cart}
        onSubmit={handleSubmit}
        paymentPreference={paymentPreference}
        onPaymentChange={setPaymentPreference}
      />
      </div>
    </>
  );
};

export default MenuPage;

