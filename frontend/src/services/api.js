const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });

  if (response.status === 204) return null;

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = body.detail;
    let message = "Não foi possível concluir a operação.";
    if (Array.isArray(detail)) {
      message = detail.map((item) => item.msg).join(" ");
    } else if (typeof detail === "string") {
      message = detail;
    }
    throw new Error(message);
  }
  return body;
}

export const api = {
  salas: (data) => request(`/salas?data=${encodeURIComponent(data)}`),
  reservas: (data, salaId) => {
    const params = new URLSearchParams({ data });
    if (salaId) params.set("sala_id", salaId);
    return request(`/reservas?${params.toString()}`);
  },
  criar: (dados) => request("/reservas", { method: "POST", body: JSON.stringify(dados) }),
  editar: (id, dados) => request(`/reservas/${id}`, { method: "PATCH", body: JSON.stringify(dados) }),
  apagar: (id) => request(`/reservas/${id}`, { method: "DELETE" }),
};
