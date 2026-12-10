import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import { useAuth } from "../../hooks/useAuth";

export function RegisterView({ onNotify }) {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombre.trim() || !email.trim() || password.length < 6) {
      setFormError("Completa nombre, correo y una contraseña de al menos 6 caracteres.");
      return;
    }
    setFormError("");
    try {
      await register({
        nombre: nombre.trim(),
        email: email.trim(),
        password,
      });
      onNotify?.("Registro completado con éxito", "success");
      navigate("/");
    } catch (err) {
      const msg = err.message || "No se pudo completar el registro";
      setFormError(msg);
      onNotify?.(msg, "error");
    }
  };

  return (
    <section>
      <h1>Crear cuenta</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Nombre
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Tu nombre"
          />
        </label>

        <label>
          Correo electrónico
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="jugador@ejemplo.com"
            autoComplete="email"
          />
        </label>

        <label>
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            autoComplete="new-password"
          />
        </label>

        {formError && <p role="alert">{formError}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Registrando..." : "Registrarse"}
        </button>
      </form>

      <p>
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </section>
  );
}

RegisterView.propTypes = {
  onNotify: PropTypes.func,
};