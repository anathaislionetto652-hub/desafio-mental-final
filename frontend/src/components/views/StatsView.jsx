import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PropTypes from "prop-types";
import { usePartida } from "../../hooks/usePartida";

function formatearFechaCorta(fecha) {
  if (!fecha) return "Sin fecha";
  const parsed = new Date(fecha);
  if (Number.isNaN(parsed.getTime())) return String(fecha);
  return parsed.toLocaleString("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function normalizarEstado(estado) {
  const valor = String(estado || "completada").toLowerCase();
  if (valor === "finalizada" || valor === "completada") return "completada";
  if (valor === "abandonada") return "abandonada";
  return valor;
}

export function StatsView({ onNotify }) {
  const { estadisticas, loading, error, fetchEstadisticas } = usePartida();
  const [filtroCategoria, setFiltroCategoria] = useState("todas");
  const [filtroEstado, setFiltroEstado] = useState("todos");

  useEffect(() => {
    fetchEstadisticas().catch((err) => {
      onNotify?.(err.message || "No se pudieron cargar las estadísticas", "error");
    });
  }, [fetchEstadisticas, onNotify]);

  const resumen = estadisticas?.resumen || estadisticas || {};
  const historialRaw = Array.isArray(estadisticas?.historial)
    ? estadisticas.historial
    : [];
  const rankingRaw = Array.isArray(estadisticas?.ranking)
    ? estadisticas.ranking
    : [];

  const categoriasDisponibles = useMemo(() => {
    const setCats = new Set();
    for (const item of historialRaw) {
      if (item?.categoria && item.categoria !== "Todas las categorías") {
        setCats.add(item.categoria);
      }
    }
    return Array.from(setCats);
  }, [historialRaw]);

  const historialOrdenadoYFiltrado = useMemo(() => {
    const ordenadas = [...historialRaw].sort((a, b) => {
      const fechaA = new Date(a?.fechaFin || a?.finalizadaEn || a?.createdAt || 0).getTime();
      const fechaB = new Date(b?.fechaFin || b?.finalizadaEn || b?.createdAt || 0).getTime();
      return fechaB - fechaA;
    });

    return ordenadas.filter((item) => {
      const catItem = item?.categoria || "General";
      const estItem = normalizarEstado(item?.estado);
      const coincideCat =
        filtroCategoria === "todas" || catItem === filtroCategoria;
      const coincideEstado =
        filtroEstado === "todos" || estItem === filtroEstado;
      return coincideCat && coincideEstado;
    });
  }, [historialRaw, filtroCategoria, filtroEstado]);

  const rankingOrdenado = useMemo(() => {
    return [...rankingRaw]
      .sort((a, b) => {
        const ptsA = a?.puntajeTotal ?? a?.puntaje ?? 0;
        const ptsB = b?.puntajeTotal ?? b?.puntaje ?? 0;
        if (ptsB !== ptsA) return ptsB - ptsA;

        const durA =
          typeof a?.duracionSegundos === "number"
            ? a.duracionSegundos
            : Number.MAX_SAFE_INTEGER;
        const durB =
          typeof b?.duracionSegundos === "number"
            ? b.duracionSegundos
            : Number.MAX_SAFE_INTEGER;
        if (durA !== durB) return durA - durB;

        const fechaA = new Date(a?.fechaFin || a?.createdAt || 0).getTime();
        const fechaB = new Date(b?.fechaFin || b?.createdAt || 0).getTime();
        return fechaA - fechaB;
      })
      .slice(0, 10);
  }, [rankingRaw]);

  return (
    <section>
      <header>
        <h1>Estadísticas, historial y ranking</h1>
        <Link className="btn-link" to="/">
          Volver al inicio
        </Link>
      </header>

      {loading && <p>Cargando estadísticas...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <section aria-label="Resumen personal">
            <h2>Tu resumen</h2>
            <div className="stats-grid">
              <div className="stat-box">
                <span>Partidas completadas</span>
                <strong>{resumen.partidasCompletadas ?? resumen.partidasJugadas ?? 0}</strong>
              </div>
              <div className="stat-box">
                <span>Puntaje acumulado</span>
                <strong>{resumen.puntajeTotal ?? 0}</strong>
              </div>
              <div className="stat-box">
                <span>Precisión global</span>
                <strong>{resumen.precision ?? 0}%</strong>
              </div>
            </div>
          </section>

          <section aria-label="Ranking general">
            <h2>Ranking (Top 10)</h2>
            {rankingOrdenado.length === 0 ? (
              <p>Aún no hay registros en el ranking.</p>
            ) : (
              <ol className="ranking-list">
                {rankingOrdenado.map((entry, idx) => (
                  <li key={entry.usuarioId ?? entry.id ?? idx}>
                    <div className="item-main">
                      <span className="rank-pos">#{idx + 1}</span>
                      <strong>{entry.nombre || entry.email || `Jugador ${idx + 1}`}</strong>
                      {entry.categoria && (
                        <span className="badge badge-info">{entry.categoria}</span>
                      )}
                    </div>
                    <div className="item-meta">
                      <span>{formatearFechaCorta(entry.fechaFin || entry.createdAt)}</span>
                      <strong>{entry.puntajeTotal ?? entry.puntaje ?? 0} pts</strong>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section aria-label="Historial de partidas">
            <div className="history-header">
              <h2>Historial de partidas</h2>
              <div className="filters-row">
                <label className="filter-control">
                  <span>Categoría</span>
                  <select
                    value={filtroCategoria}
                    onChange={(e) => setFiltroCategoria(e.target.value)}
                  >
                    <option value="todas">Todas</option>
                    {categoriasDisponibles.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="filter-control">
                  <span>Estado</span>
                  <select
                    value={filtroEstado}
                    onChange={(e) => setFiltroEstado(e.target.value)}
                  >
                    <option value="todos">Todos</option>
                    <option value="completada">Completada</option>
                    <option value="abandonada">Abandonada</option>
                  </select>
                </label>
              </div>
            </div>

            {historialOrdenadoYFiltrado.length === 0 ? (
              <p>Todavía no hay resultados disponibles para el filtro seleccionado.</p>
            ) : (
              <ul>
                {historialOrdenadoYFiltrado.map((item, idx) => {
                  const estadoNormal = normalizarEstado(item.estado);
                  const esCompletada = estadoNormal === "completada";
                  return (
                    <li key={item.id ?? idx}>
                      <div className="item-main">
                        <strong>{item.categoria || "General"}</strong>
                        <span
                          className={`badge ${
                            esCompletada ? "badge-success" : "badge-danger"
                          }`}
                        >
                          {estadoNormal}
                        </span>
                        <span>
                          Correctas: {item.aciertos ?? item.correctas ?? 0}
                          {item.totalPreguntas ? ` / ${item.totalPreguntas}` : ""}
                        </span>
                      </div>
                      <div className="item-meta">
                        <span>
                          {formatearFechaCorta(
                            item.fechaFin || item.finalizadaEn || item.createdAt
                          )}
                        </span>
                        <strong>{item.puntaje ?? 0} pts</strong>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </section>
  );
}

StatsView.propTypes = {
  onNotify: PropTypes.func,
};