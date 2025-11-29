import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ShellLayout = () => {
  const { user, logout } = useAuth();
  return (
    <div className="admin-shell">
      <aside>
        <h1>QR Dining</h1>
        <nav>
          <NavLink to="/">Orders</NavLink>
          <NavLink to="/menu">Menu</NavLink>
          <NavLink to="/tables">Tables</NavLink>
          <NavLink to="/reports">Reports</NavLink>
        </nav>
        <div className="profile">
          <p>{user?.name}</p>
          <small>{user?.role}</small>
          <button type="button" onClick={logout}>
            Logout
          </button>
        </div>
      </aside>
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default ShellLayout;

