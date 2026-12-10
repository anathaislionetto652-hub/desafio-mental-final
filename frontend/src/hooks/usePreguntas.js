import { useCallback, useState } from "react";
import { useAuth } from "./useAuth";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export function usePreguntas() {
  const { token } = useAuth();
  const [preguntas, setPreguntas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const authHeaders = useCallback(
    () => ({
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }),
    [token]
  );

  const fetchPreguntas = useCallback(async (filtros = {}) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams(filtros).toString();
      const url = params ? `${API_URL}/preguntas?${params}` : `${API_URL}/preguntas`;
      const res = await fetch(url, { headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "No se pudieron cargar las preguntas");
      setPreguntas(Array.isArray(data) ? data : data.preguntas || []);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  const crearPregunta = async (payload) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/preguntas`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error al crear la pregunta");
      await fetchPreguntas();
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const actualizarPregunta = async (id, payload) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/preguntas/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error al actualizar la pregunta");
      await fetchPreguntas();
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const eliminarPregunta = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/preguntas/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error al eliminar la pregunta");
      setPreguntas((prev) => prev.filter((item) => item.id !== id));
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    preguntas,
    loading,
    error,
    fetchPreguntas,
    crearPregunta,
    actualizarPregunta,
    eliminarPregunta,
  };
}