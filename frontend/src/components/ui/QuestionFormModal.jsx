import { useEffect, useState } from "react";
import PropTypes from "prop-types";

const INITIAL_FORM = {
  categoria: "",
  enunciado: "",
  opciones: ["", "", "", ""],
  respuestaCorrecta: 0,
};

export function QuestionFormModal({
  isOpen,
  initialData = null,
  categorias = [],
  onSubmit,
  onClose,
  loading = false,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (initialData) {
      const opcionesBase = Array.isArray(initialData.opciones)
        ? [...initialData.opciones]
        : ["", "", "", ""];
      while (opcionesBase.length < 4) opcionesBase.push("");
      setForm({
        categoria: initialData.categoria || "",
        enunciado: initialData.enunciado || "",
        opciones: opcionesBase.slice(0, 4),
        respuestaCorrecta:
          typeof initialData.respuestaCorrecta === "number"
            ? initialData.respuestaCorrecta
            : 0,
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setFormError("");
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleOptionChange = (index, value) => {
    setForm((prev) => {
      const nextOpciones = [...prev.opciones];
      nextOpciones[index] = value;
      return { ...prev, opciones: nextOpciones };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const categoriaLimpia = form.categoria.trim();
    const enunciadoLimpio = form.enunciado.trim();
    const opcionesLimpias = form.opciones.map((op) => op.trim());

    if (!categoriaLimpia || !enunciadoLimpio || opcionesLimpias.some((op) => !op)) {
      setFormError("Completa la categoría, el enunciado y las 4 opciones.");
      return;
    }

    setFormError("");
    try {
      await onSubmit({
        categoria: categoriaLimpia,
        enunciado: enunciadoLimpio,
        opciones: opcionesLimpias,
        respuestaCorrecta: Number(form.respuestaCorrecta),
      });
    } catch (err) {
      setFormError(err.message || "No se pudo guardar la pregunta.");
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="question-modal-title">
      <div>
        <h2 id="question-modal-title">
          {initialData ? "Editar pregunta" : "Nueva pregunta"}
        </h2>
        <form onSubmit={handleSubmit}>
          <label>
            Categoría
            <input
              type="text"
              list="categorias-sugeridas"
              value={form.categoria}
              onChange={(e) => setForm((prev) => ({ ...prev, categoria: e.target.value }))}
              placeholder="Ej: Historia, Ciencia, Geografía"
            />
            {categorias.length > 0 && (
              <datalist id="categorias-sugeridas">
                {categorias.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            )}
          </label>

          <label>
            Enunciado
            <textarea
              rows={3}
              value={form.enunciado}
              onChange={(e) => setForm((prev) => ({ ...prev, enunciado: e.target.value }))}
              placeholder="Escribe la pregunta..."
            />
          </label>

          {form.opciones.map((opcion, idx) => (
            <div key={idx}>
              <label>
                Opción {idx + 1}
                <input
                  type="text"
                  value={opcion}
                  onChange={(e) => handleOptionChange(idx, e.target.value)}
                  placeholder={`Opción ${idx + 1}`}
                />
              </label>
              <label>
                <input
                  type="radio"
                  name="respuestaCorrecta"
                  checked={Number(form.respuestaCorrecta) === idx}
                  onChange={() => setForm((prev) => ({ ...prev, respuestaCorrecta: idx }))}
                />
                Correcta
              </label>
            </div>
          ))}

          {formError && <p role="alert">{formError}</p>}

          <div>
            <button type="button" onClick={onClose} disabled={loading}>
              Cancelar
            </button>
            <button type="submit" disabled={loading}>
              {loading ? "Guardando..." : "Guardar pregunta"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

QuestionFormModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  initialData: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    categoria: PropTypes.string,
    enunciado: PropTypes.string,
    opciones: PropTypes.arrayOf(PropTypes.string),
    respuestaCorrecta: PropTypes.number,
  }),
  categorias: PropTypes.arrayOf(PropTypes.string),
  onSubmit: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};