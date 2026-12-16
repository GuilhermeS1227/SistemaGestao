import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Layout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  function sair() {
    logout();
    navigate("/login");
  }

  return (
    <>
      <nav className="navbar">
        <span className="navbar-marca">Sistema de Gestão</span>

        <div className="navbar-links">
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/clientes">Clientes</NavLink>
          <NavLink to="/produtos">Produtos</NavLink>
          <NavLink to="/vendas">Vendas</NavLink>
        </div>

        <div className="navbar-usuario">
          <span>{usuario?.nome}</span>
          <button onClick={sair}>Sair</button>
        </div>
      </nav>

      <main className="conteudo">
        <Outlet />
      </main>
    </>
  );
}