import { useEffect } from "react";
import PropTypes from "prop-types";

export function Toast({ message, type = "info", onClose, duration = 3500 }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div role="status" aria-live="polite" data-toast-type={type}>
      <span>{message}</span>
      <button type="button" onClick={onClose} aria-label="Cerrar notificación">
        ✕
      </button>
    </div>
  );
}

Toast.propTypes = {
  message: PropTypes.string,
  type: PropTypes.oneOf(["success", "error", "warning", "info"]),
  onClose: PropTypes.func,
  duration: PropTypes.number,
};