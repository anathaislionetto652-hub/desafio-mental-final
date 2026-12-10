import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PropTypes from "prop-types";
import { usePreguntas } from "../../hooks/usePreguntas";
import { QuestionFormModal } from "../ui/QuestionFormModal";
import { ConfirmModal } from "../ui/ConfirmModal";

export function AdminQuestionsView({ onNotify }) {
  const {
    preguntas,
    loading,
    error,
    fetchPreguntas,
    crearPregunta,
    actualizarPregunta,
    eliminarPregunta,
  } = usePreguntas();

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [preguntaEnEdicion, setPreguntaEnEdicion] = useState(null);
  const [preguntaAEliminar, setPreguntaAEliminar] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPreguntas().catch((err) => {
      onNotify?.(err.message || "Error al cargar preguntas", "error");
    });
  }, [fetchPreguntas, onNotify]);

  const categorias = Array.from(
    new Set(preguntas.map((p) => p.categoria).filter(Boolean))
  );

  const handleOpenCreate = () => {
    setPreguntaEnEdicion(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (pregunta) => {
    setPreguntaEnEdicion(pregunta);
    setFormModalOpen(true);
  };

  const handleSavePregunta = async (payload) => {
    setSaving(true);
    try {
      if (preguntaEnEdicion?.id) {
        await actualizarPregunta(preguntaEnEdicion.id, payload);
        onNotify?.("Pregunta actualizada correctamente", "success");
      } else {
        await crearPregunta(payload);
        onNotify?.("Pregunta creada correctamente", "success");
      }
      setFormModalOpen(false);
      setPreguntaEnEdicion(null);
    } catch (err) {
      onNotify?.(err.message || "No se pudo guardar la pregunta", "error");
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!preguntaAEliminar?.id) return;
    setSaving(true);
    try {
      await eliminarPregunta(preguntaAEliminar.id);
      onNotify?.("Pregunta eliminada", "success");
      setPreguntaAEliminar(null);
    } catch (err) {
      onNotify?.(err.message || "No se pudo eliminar la pregunta", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <header>
        <h1>Administración de preguntas</h1>
        <div>
          <Link to="/">Volver al inicio</Link>
          <button type="button" onClick={handleOpenCreate}>
            Nueva pregunta
          </button>
        </div>
      </header>

      {loading && <p>Cargando banco de preguntas...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && preguntas.length === 0 && <p>No hay preguntas cargadas.</p>}

      {!loading && preguntas.length > 0 && (
        <ul>
          {preguntas.map((preg) => (
            <li key={preg.id}>
              <div>
                <strong>[{preg.categoria}]</strong> {preg.enunciado}
              </div>
              <div>
                <button type="button" onClick={() => handleOpenEdit(preg)}>
                  Editar
                </button>
                <button type="button" onClick={() => setPreguntaAEliminar(preg)}>
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <QuestionFormModal
        isOpen={formModalOpen}
        initialData={preguntaEnEdicion}
        categorias={categorias}
        onSubmit={handleSavePregunta}
        onClose={() => {
          setFormModalOpen(false);
          setPreguntaEnEdicion(null);
        }}
        loading={saving}
      />

      <ConfirmModal
        isOpen={Boolean(preguntaAEliminar)}
        title="¿Eliminar pregunta?"
        description={preguntaAEliminar?.enunciado || ""}
        warningText="Esta acción eliminará la pregunta de forma permanente."
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPreguntaAEliminar(null)}
        loading={saving}
      />
    </section>
  );
}

AdminQuestionsView.propTypes = {
  onNotify: PropTypes.func,
};