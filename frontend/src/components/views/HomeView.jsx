import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { useAuth } from "../../hooks/useAuth";
import { usePreguntas } from "../../hooks/usePreguntas";
import { usePartida } from "../../hooks/usePartida";

export function HomeView({ onNotify }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { preguntas, fetchPreguntas } = usePreguntas();
  const { iniciarPartida, loading } = usePartida();
  const navigate = useNavigate();
  const [categoria, setCategoria] = useState("todas");

  useEffect(() => {
    if (isAuthenticated) {
      fetchPreguntas().catch(() => {});
    }
  }, [isAuthenticated, fetchPreguntas]);

  const categoriasDisponibles = Array.from(
    new Set(preguntas.map((p) => p.categoria).filter(Boolean))
  );

  const handleStartGame = async () => {
    try {
      const payload = categoria === "todas" ? {} : { categoria };
      const nuevaPartida = await iniciarPartida(payload);
      navigate("/game", { state: { partida: nuevaPartida } });
    } catch (err) {
      onNotify?.(
        err.message || "No hay preguntas suficientes para iniciar la partida",
        "warning"
      );
    }
  };

  const handleLogout = () => {
    logout();
    onNotify?.("Sesión cerrada", "info");
    navigate("/login");
  };

  if (!isAuthenticated) {
    return (
      <section>
        <h1>Desafío Mental</h1>
        <p>Pon a prueba tus conocimientos en partidas por categorías.</p>
        <div>
          <Link to="/login">Iniciar sesión</Link>
          <Link to="/register">Registrarse</Link>
        </div>
      </section>
    );
  }

  return (
    <section>
      <header>
        <h1>Desafío Mental</h1>
        <p>
          Hola, <strong>{user?.nombre || user?.email}</strong>
        </p>
        <button type="button" onClick={handleLogout}>
          Cerrar sesión
        </button>
      </header>

      <div>
        <label>
          Categoría
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="todas">Todas las categorías</option>
            {categoriasDisponibles.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        <button type="button" onClick={handleStartGame} disabled={loading}>
          {loading ? "Preparando partida..." : "Jugar ahora"}
        </button>
      </div>

      <nav aria-label="Secciones del juego">
        <Link to="/stats">Estadísticas, historial y ranking</Link>
        <Link to="/results">Últimos resultados</Link>
        {isAdmin && <Link to="/admin/preguntas">Administrar preguntas</Link>}
      </nav>
    </section>
  );
}

HomeView.propTypes = {
  onNotify: PropTypes.func,
};