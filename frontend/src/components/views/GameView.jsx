import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { usePartida } from "../../hooks/usePartida";
import { ConfirmModal } from "../ui/ConfirmModal";

const TIEMPO_POR_PREGUNTA = 15;

function obtenerIndiceCorrecto(pregunta, opciones) {
  const candidatos = [
    pregunta?.respuestaCorrecta,
    pregunta?.indiceCorrecto,
    pregunta?.correcta,
    pregunta?.opcionCorrecta,
  ];
  for (const val of candidatos) {
    if (typeof val === "number" && val >= 0 && val < opciones.length) {
      return val;
    }
  }
  const idxPorPropiedad = opciones.findIndex(
    (op) => typeof op === "object" && op !== null && (op.esCorrecta || op.correcta)
  );
  return idxPorPropiedad >= 0 ? idxPorPropiedad : null;
}

export function GameView({ onNotify }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { partida: hookPartida, finalizarPartida, abandonarPartida, loading } = usePartida();

  const partidaActual = location.state?.partida || hookPartida;
  const partidaId =
    partidaActual?.id || partidaActual?.partidaId || partidaActual?.partida?.id;
  const preguntas = Array.isArray(partidaActual?.preguntas)
    ? partidaActual.preguntas
    : Array.isArray(partidaActual?.partida?.preguntas)
    ? partidaActual.partida.preguntas
    : [];

  const [indiceActual, setIndiceActual] = useState(0);
  const [respuestas, setRespuestas] = useState({});
  const [respondidas, setRespondidas] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [tiempoRestante, setTiempoRestante] = useState(TIEMPO_POR_PREGUNTA);
  const [puntajeActual, setPuntajeActual] = useState(0);
  const [rachaActual, setRachaActual] = useState(0);
  const [mejorRacha, setMejorRacha] = useState(0);
  const [showAbandonModal, setShowAbandonModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const inicioPartidaRef = useRef(Date.now());
  const avanceTimerRef = useRef(null);

  useEffect(() => {
    if (!partidaActual || preguntas.length === 0) {
      navigate("/", { replace: true });
    }
  }, [partidaActual, preguntas.length, navigate]);

  useEffect(() => {
    inicioPartidaRef.current = Date.now();
  }, [partidaId]);

  const preguntaActual = preguntas[indiceActual];
  const preguntaKey = preguntaActual?.id ?? indiceActual;
  const opciones = Array.isArray(preguntaActual?.opciones) ? preguntaActual.opciones : [];
  const indiceCorrecto = preguntaActual
    ? obtenerIndiceCorrecto(preguntaActual, opciones)
    : null;
  const puntosPregunta =
    typeof preguntaActual?.puntaje === "number" ? preguntaActual.puntaje : 100;

  const yaRespondida = Boolean(respondidas[preguntaKey]);
  const seleccionActual = respuestas[preguntaKey] ?? null;
  const esUltima = indiceActual === preguntas.length - 1;

  const avanzarOFinalizar = async (respuestasActualizadas) => {
    if (avanceTimerRef.current) {
      clearTimeout(avanceTimerRef.current);
      avanceTimerRef.current = null;
    }

    if (indiceActual < preguntas.length - 1) {
      setFeedback(null);
      setTiempoRestante(TIEMPO_POR_PREGUNTA);
      setIndiceActual((prev) => prev + 1);
      return;
    }

    setSubmitting(true);
    const duracionSegundos = Math.max(
      1,
      Math.round((Date.now() - inicioPartidaRef.current) / 1000)
    );
    try {
      const payload = {
        respuestas: preguntas.map((preg, idx) => ({
          preguntaId: preg.id,
          respuestaSeleccionada: respuestasActualizadas[preg.id ?? idx] ?? null,
        })),
        duracionSegundos,
        mejorRacha,
      };
      const data = await finalizarPartida(partidaId, payload);
      onNotify?.("Partida finalizada", "success");
      navigate("/results", {
        state: {
          resultado: {
            duracionSegundos,
            mejorRacha,
            categoria: partidaActual?.categoria || preguntaActual?.categoria || "General",
            ...data,
          },
        },
      });
    } catch (err) {
      onNotify?.(err.message || "Error al finalizar la partida", "error");
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!preguntaActual || yaRespondida || showAbandonModal || submitting) {
      return undefined;
    }

    const intervalo = setInterval(() => {
      setTiempoRestante((prev) => {
        if (prev <= 1) {
          clearInterval(intervalo);
          setRespondidas((prevResp) => ({ ...prevResp, [preguntaKey]: "timeout" }));
          setRachaActual(0);
          const textoCorrecta =
            indiceCorrecto !== null
              ? typeof opciones[indiceCorrecto] === "string"
                ? opciones[indiceCorrecto]
                : opciones[indiceCorrecto]?.texto || opciones[indiceCorrecto]?.label
              : null;
          setFeedback({
            tipo: "timeout",
            texto: textoCorrecta
              ? `Tiempo agotado. Respuesta correcta: ${textoCorrecta}`
              : "Tiempo agotado. La respuesta se registró como incorrecta.",
          });
          avanceTimerRef.current = setTimeout(() => {
            avanzarOFinalizar(respuestas);
          }, 2000);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalo);
  });

  useEffect(() => {
    return () => {
      if (avanceTimerRef.current) {
        clearTimeout(avanceTimerRef.current);
      }
    };
  }, []);

  if (!partidaActual || preguntas.length === 0) {
    return null;
  }

  const handleSelectOption = (opcionIdx) => {
    if (yaRespondida || submitting) return;

    const nuevasRespuestas = {
      ...respuestas,
      [preguntaKey]: opcionIdx,
    };
    setRespuestas(nuevasRespuestas);
    setRespondidas((prev) => ({ ...prev, [preguntaKey]: opcionIdx }));

    const textoCorrecta =
      indiceCorrecto !== null
        ? typeof opciones[indiceCorrecto] === "string"
          ? opciones[indiceCorrecto]
          : opciones[indiceCorrecto]?.texto || opciones[indiceCorrecto]?.label
        : null;

    const esCorrecta = indiceCorrecto !== null ? opcionIdx === indiceCorrecto : true;

    if (esCorrecta) {
      const nuevaRacha = rachaActual + 1;
      setRachaActual(nuevaRacha);
      setMejorRacha((prev) => Math.max(prev, nuevaRacha));
      setPuntajeActual((prev) => prev + puntosPregunta);
      setFeedback({
        tipo: "correct",
        texto: `¡Respuesta correcta! +${puntosPregunta} pts`,
      });
    } else {
      setRachaActual(0);
      setFeedback({
        tipo: "wrong",
        texto: textoCorrecta
          ? `Respuesta incorrecta. Correcta: ${textoCorrecta}`
          : "Respuesta incorrecta. 0 pts",
      });
    }

    avanceTimerRef.current = setTimeout(() => {
      avanzarOFinalizar(nuevasRespuestas);
    }, 2000);
  };

  const handleConfirmAbandon = async () => {
    if (avanceTimerRef.current) {
      clearTimeout(avanceTimerRef.current);
    }
    setSubmitting(true);
    try {
      if (partidaId) {
        await abandonarPartida(partidaId);
      }
      setShowAbandonModal(false);
      onNotify?.("Partida abandonada; no sumará al ranking", "warning");
      navigate("/");
    } catch (err) {
      onNotify?.(err.message || "No se pudo abandonar la partida", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="game-card">
      <header className="game-header">
        <div>
          <p className="game-step">
            Pregunta {indiceActual + 1} de {preguntas.length}
          </p>
          {preguntaActual.categoria && (
            <span className="badge badge-info">{preguntaActual.categoria}</span>
          )}
        </div>

        <div className="game-hud">
          <span className="hud-chip">Puntaje: {puntajeActual}</span>
          <span className="hud-chip">Racha: {rachaActual}</span>
          <span
            className={`hud-chip timer-chip ${
              tiempoRestante <= 5 ? "timer-danger" : ""
            }`}
          >
            Tiempo: {tiempoRestante}s
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowAbandonModal(true)}
          disabled={loading || submitting}
        >
          Abandonar partida
        </button>
      </header>

      <div>
        <h2>{preguntaActual.enunciado}</h2>
        <div className="options-grid">
          {opciones.map((op, idx) => {
            const textoOpcion =
              typeof op === "string" ? op : op?.texto || op?.label || "";
            const marcada = seleccionActual === idx;
            const esEstaCorrecta = yaRespondida && indiceCorrecto === idx;
            const esEstaIncorrecta =
              yaRespondida && marcada && indiceCorrecto !== null && idx !== indiceCorrecto;

            return (
              <button
                key={idx}
                type="button"
                aria-pressed={marcada}
                disabled={yaRespondida || submitting}
                onClick={() => handleSelectOption(idx)}
                className={[
                  esEstaCorrecta ? "option-correct" : "",
                  esEstaIncorrecta ? "option-wrong" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {textoOpcion}
              </button>
            );
          })}
        </div>

        {feedback && (
          <div
            className={`feedback-banner feedback-${feedback.tipo}`}
            role="status"
          >
            <span>{feedback.texto}</span>
            <span>
              {esUltima ? "Calculando resultados..." : "Siguiente pregunta en 2s..."}
            </span>
          </div>
        )}
      </div>

      <div className="game-footer">
        <button
          type="button"
          onClick={() => {
            if (avanceTimerRef.current) clearTimeout(avanceTimerRef.current);
            setFeedback(null);
            setTiempoRestante(TIEMPO_POR_PREGUNTA);
            setIndiceActual((prev) => Math.max(0, prev - 1));
          }}
          disabled={indiceActual === 0 || submitting}
        >
          Anterior
        </button>

        {!esUltima ? (
          <button
            type="button"
            onClick={() => avanzarOFinalizar(respuestas)}
            disabled={submitting}
          >
            Siguiente
          </button>
        ) : (
          <button
            type="button"
            onClick={() => avanzarOFinalizar(respuestas)}
            disabled={loading || submitting}
          >
            {submitting ? "Enviando..." : "Finalizar partida"}
          </button>
        )}
      </div>

      <ConfirmModal
        isOpen={showAbandonModal}
        title="¿Abandonar la partida?"
        description="Si sales ahora, se cerrará la ronda actual."
        warningText="La partida quedará registrada como abandonada y no sumará puntos al ranking."
        confirmLabel="Sí, abandonar"
        cancelLabel="Seguir jugando"
        onConfirm={handleConfirmAbandon}
        onCancel={() => setShowAbandonModal(false)}
        loading={submitting}
      />
    </section>
  );
}

GameView.propTypes = {
  onNotify: PropTypes.func,
};