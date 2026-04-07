import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { loginAdmin } from "../lib/api";


export default function AdminLoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      const payload = await loginAdmin(form);
      onLogin(payload.access_token);
      toast.success("Login realizado com sucesso.");
      navigate("/admin");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="login-shell">
      <form className="login-card" onSubmit={handleSubmit}>
        <span className="section-kicker">Painel administrativo</span>
        <h1>Entrar para publicar e organizar o catálogo.</h1>
        <label className="field">
          <span>Usuário</span>
          <input
            onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))}
            value={form.username}
          />
        </label>
        <label className="field">
          <span>Senha</span>
          <input
            onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
            type="password"
            value={form.password}
          />
        </label>
        <button className="primary-button" disabled={submitting} type="submit">
          {submitting ? "Entrando..." : "Acessar painel"}
        </button>
      </form>
    </section>
  );
}
