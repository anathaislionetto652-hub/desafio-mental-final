import { Link, useLocation } from "react-router-dom";
import PropTypes from "prop-types";
import { usePartida } from "../../hooks/usePartida";

function obtenerMensajeDesempeno(porcentaje) {
  if (porcentaje >= 100) return "¡Partida perfecta!";
  if (porcentaje >= 70) return "¡Excelente desempeño!";
  if (porcentaje >= 40) return "Vas por buen camino";
  return "Necesitás seguir practicando";
}

function formatearDuracion(segundos) {
  if (typeof segundos !== "number" || Number.isNaN(segundos) || segundos <= 0) {
    return "0 s";
  }
  const mins = Math.floor(segundos / 60);
  const segs = Math.floor(segundos % 60);
  return mins > 0 ? `${mins} min ${segs} s` : `${segs} s`;
}

function formatearFecha(fecha) {
  if (!fecha) {
    return new Date().toLocaleString("es-AR", {
      dateStyle: "short",
      timeStyle: "short",
    });
  }
  const parsed = new Date(fecha);
  if (Number.isNaN(parsed.getTime())) return String(fecha);
  return parsed.toLocaleString("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export function ResultsView({ onNotify }) {
  const location = useLocation();
  const { resultado: hookResultado } = usePartida();
  const data = location.state?.resultado || hookResultado;

  if (!data) {
    return (
      <section className="results-card">
        <header>
          <h1>Resultados</h1>
        </header>
        <p>No hay una partida finalizada reciente para mostrar.</p>
        <div className="results-actions">
          <Link className="btn-link btn-primary" to="/">
            Volver al menú principal
          </Link>
        </div>
      </section>
    );
  }

  const puntaje = data.puntaje ?? data.score ?? 0;
  const aciertos = data.aciertos ?? data.correctas ?? 0;
  const detalle = Array.isArray(data.detalle) ? data.detalle : [];
  const total = data.totalPreguntas ?? data.total ?? detalle.length ?? 0;
  const incorrectas =
    data.incorrectas ?? (total > 0 ? Math.max(0, total - aciertos) : 0);
  const porcentaje =
    typeof data.porcentaje === "number"
      ? Math.round(data.porcentaje)
      : total > 0
      ? Math.round((aciertos / total) * 100)
      : 0;

  const mejorRacha = data.mejorRacha ?? data.rachaMaxima ?? 0;
  const duracionSeg =
    data.duracionSegundos ??
    (typeof data.duracionMs === "number" ? Math.round(data.duracionMs / 1000) : null) ??
    location.state?.duracionSegundos ??
    0;
  const categoria =
    data.categoria || location.state?.categoria || "General";
  const fechaFinalizacion = formatearFecha(
    data.fechaFin || data.finalizadaEn || data.createdAt || data.fecha
  );
  const mensajeDesempeno = obtenerMensajeDesempeno(porcentaje);

  return (
    <section className="results-card">
      <header>
        <h1>Resultado de la partida</h1>
        <span className="badge badge-info">{categoria}</span>
      </header>

      <div className="result-banner">
        <p className="result-message">{mensajeDesempeno}</p>
        <p className="result-percent">{porcentaje}% de aciertos</p>
      </div>

      <div className="stats-grid">
        <div className="stat-box">
          <span>Puntaje obtenido</span>
          <strong>{puntaje}</strong>
        </div>
        <div className="stat-box">
          <span>Respuestas correctas</span>
          <strong>
            {aciertos}
            {total ? ` / ${total}` : ""}
          </strong>
        </div>
        <div className="stat-box">
          <span>Incorrectas</span>
          <strong>{incorrectas}</strong>
        </div>
        <div className="stat-box">
          <span>Mejor racha</span>
          <strong>{mejorRacha}</strong>
        </div>
        <div className="stat-box">
          <span>Duración total</span>
          <strong>{formatearDuracion(duracionSeg)}</strong>
        </div>
        <div className="stat-box">
          <span>Finalización</span>
          <strong>{fechaFinalizacion}</strong>
        </div>
      </div>

      {detalle.length > 0 && (
        <div className="result-breakdown">
          <h2>Detalle de preguntas</h2>
          <ul>
            {detalle.map((item, idx) => (
              <li
                key={item.preguntaId ?? idx}
                className={item.esCorrecta ? "item-correct" : "item-incorrect"}
              >
                <span>{item.enunciado || `Pregunta ${idx + 1}`}</span>
                <span
                  className={`badge ${
                    item.esCorrecta ? "badge-success" : "badge-danger"
                  }`}
                >
                  {item.esCorrecta ? "Correcta" : "Incorrecta"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="results-actions">
        <Link className="btn-link btn-primary" to="/">
          Jugar otra partida
        </Link>
        <Link className="btn-link" to="/">
          Volver al menú principal
        </Link>
        <Link
          className="btn-link"
          to="/stats"
          onClick={() => onNotify?.("Consultando estadísticas y ranking", "info")}
        >
          Ver estadísticas y ranking
        </Link>
      </div>
    </section>
  );
}

ResultsView.propTypes = {
  onNotify: PropTypes.func,
};