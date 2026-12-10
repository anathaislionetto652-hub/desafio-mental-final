import PropTypes from "prop-types";

export function ConfirmModal({
  isOpen,
  title,
  description,
  warningText,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  onConfirm,
  onCancel,
  loading = false,
}) {
  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
      <div>
        <h2 id="confirm-modal-title">{title}</h2>
        {description && <p>{description}</p>}
        {warningText && <p><strong>{warningText}</strong></p>}
        <div>
          <button type="button" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </button>
          <button type="button" onClick={onConfirm} disabled={loading}>
            {loading ? "Procesando..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

ConfirmModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  warningText: PropTypes.string,
  confirmLabel: PropTypes.string,
  cancelLabel: PropTypes.string,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};