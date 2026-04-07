import { useEffect, useMemo, useState } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";

import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import CatalogPage from "./pages/CatalogPage";
import HomePage from "./pages/HomePage";
import ProductDetailPage from "./pages/ProductDetailPage";
import { setStoredToken } from "./lib/session";


function Layout({ children, token, onLogout }) {
  const location = useLocation();
  const isAdminArea = location.pathname.startsWith("/admin");

  return (
    <div className="shell">
      <header className="site-header">
        <Link className="brand-mark" to="/">
          <span className="brand-mark__eyebrow">Bazar da Mari</span>
          <strong>Curadoria afetiva para descobrir peças únicas.</strong>
        </Link>

        <nav className="site-nav">
          <Link to="/catalogo">Catálogo</Link>
          <a href="#como-funciona">Como funciona</a>
          {token ? <Link to="/admin">Painel</Link> : <Link to="/admin/login">Admin</Link>}
          {isAdminArea && token ? (
            <button className="ghost-button" onClick={onLogout} type="button">
              Sair
            </button>
          ) : null}
        </nav>
      </header>

      <main>{children}</main>

      <footer className="site-footer">
        <div>
          <p className="site-footer__title">Bazar da Mari</p>
          <p>Peças selecionadas com cuidado, atendimento próximo e reserva pelo WhatsApp.</p>
        </div>
        <div id="como-funciona">
          <p className="site-footer__title">Como funciona</p>
          <p>Você escolhe a peça, vê os detalhes e fala com a Mari para reservar.</p>
        </div>
      </footer>
    </div>
  );
}


function RequireAdmin({ token, children }) {
  if (!token) {
    return <Navigate replace to="/admin/login" />;
  }

  return children;
}


function LegacyCategoryRedirect() {
  const navigate = useNavigate();
  const { category } = useParams();

  useEffect(() => {
    if (category) {
      navigate(`/catalogo?category=${category}`, { replace: true });
    }
  }, [category, navigate]);

  return null;
}


export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("bazar_token") ?? "");

  const handleLogin = (accessToken) => {
    setStoredToken(accessToken);
    setToken(accessToken);
  };

  const handleLogout = () => {
    setStoredToken("");
    setToken("");
  };

  const layoutProps = useMemo(() => ({ token, onLogout: handleLogout }), [token]);

  return (
    <BrowserRouter>
      <Layout {...layoutProps}>
        <Routes>
          <Route element={<HomePage />} path="/" />
          <Route element={<CatalogPage />} path="/catalogo" />
          <Route element={<LegacyCategoryRedirect />} path="/produtos/:category" />
          <Route element={<ProductDetailPage />} path="/produto/:id" />
          <Route element={<AdminLoginPage onLogin={handleLogin} />} path="/admin/login" />
          <Route
            element={(
              <RequireAdmin token={token}>
                <AdminDashboardPage token={token} />
              </RequireAdmin>
            )}
            path="/admin"
          />
          <Route element={<Navigate replace to="/" />} path="*" />
        </Routes>
      </Layout>
      <ToastContainer autoClose={3000} position="bottom-right" />
    </BrowserRouter>
  );
}
