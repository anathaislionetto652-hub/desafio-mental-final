import { useCallback, useState } from "react";
import { useAuth } from "./useAuth";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
const LAST_RESULT_KEY = "desafio_mental_ultimo_resultado";

function leerUltimoResultado() {
  try {
    const raw = sessionStorage.getItem(LAST_RESULT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function guardarUltimoResultado(data) {
  try {
    if (data) {
      sessionStorage.setItem(LAST_RESULT_KEY, JSON.stringify(data));
    } else {
      sessionStorage.removeItem(LAST_RESULT_KEY);
    }
  } catch {
    // Ignorar errores de almacenamiento del navegador
  }
}

export function usePartida() {
  const { token } = useAuth();
  const [partida, setPartida] = useState(null);
  const [resultado, setResultado] = useState(() => leerUltimoResultado());
  const [estadisticas, setEstadisticas] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const authHeaders = useCallback(
    () => ({
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }),
    [token]
  );

  const iniciarPartida = async (config = {}) => {
    setLoading(true);
    setError(null);
    setResultado(null);
    guardarUltimoResultado(null);
    try {
      const res = await fetch(`${API_URL}/partidas/iniciar`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "No se pudo iniciar la partida");
      setPartida(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const finalizarPartida = async (partidaId, payload) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/partidas/${partidaId}/finalizar`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "No se pudo finalizar la partida");
      setResultado(data);
      guardarUltimoResultado(data);
      setPartida(null);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const abandonarPartida = async (partidaId) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/partidas/${partidaId}/abandonar`, {
        method: "POST",
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "No se pudo abandonar la partida");
      setPartida(null);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const fetchEstadisticas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/partidas/estadisticas`, {
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "No se pudieron cargar las estadísticas");
      setEstadisticas(data);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  return {
    partida,
    resultado,
    estadisticas,
    loading,
    error,
    iniciarPartida,
    finalizarPartida,
    abandonarPartida,
    fetchEstadisticas,
  };
}