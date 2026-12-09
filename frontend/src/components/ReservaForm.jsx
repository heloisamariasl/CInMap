import { useEffect, useState } from "react";
import { Save, X, PlusCircle } from "lucide-react";

const vazio = (data, salaId) => ({
  titulo_reuniao: "", responsavel: "", grupo_projeto: "Graduação",
  data, horario_inicio: "14:00", horario_fim: "15:00", sala_id: salaId || "",
});

export default function ReservaForm({ salas, data, salaSelecionada, reservaEditando, onSave, onCancel }) {
  const [form, setForm] = useState(vazio(data, salaSelecionada));
  const [erro, setErro] = useState("");

  useEffect(() => {
    setForm(reservaEditando ? {
      titulo_reuniao: reservaEditando.titulo_reuniao,
      responsavel: reservaEditando.responsavel,
      grupo_projeto: reservaEditando.grupo_projeto,
      data: reservaEditando.data,
      horario_inicio: reservaEditando.horario_inicio,
      horario_fim: reservaEditando.horario_fim,
      sala_id: reservaEditando.sala_id,
    } : vazio(data, salaSelecionada));
    setErro("");
  }, [reservaEditando, data, salaSelecionada]);

  function alterar(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  async function enviar(e) {
    e.preventDefault();
    setErro("");
    try {
      await onSave({ ...form, sala_id: Number(form.sala_id) });
      if (!reservaEditando) setForm(vazio(data, salaSelecionada));
    } catch (error) {
      setErro(error.message);
    }
  }

  return (
    <section className="panel form-panel">
      <div className="section-heading">
        <div><span className="section-kicker">{reservaEditando ? "ATUALIZAÇÃO" : "AGENDAMENTO"}</span><h2>{reservaEditando ? "Editar reserva" : "Nova reserva"}</h2></div>
        {reservaEditando ? <button className="icon-button" onClick={onCancel} aria-label="Cancelar edição"><X size={18}/></button> : <span className="form-icon"><PlusCircle size={20}/></span>}
      </div>
      <form onSubmit={enviar}>
        <label>Título da reunião<input required minLength="3" placeholder="Ex.: Daily PET" value={form.titulo_reuniao} onChange={(e) => alterar("titulo_reuniao", e.target.value)}/></label>
        <label>Responsável<input required minLength="3" placeholder="Nome de quem está reservando" value={form.responsavel} onChange={(e) => alterar("responsavel", e.target.value)}/></label>
        <label>Grupo / Projeto
          <select value={form.grupo_projeto} onChange={(e) => alterar("grupo_projeto", e.target.value)}>
            {["PET", "CITi", "RobôCIn", "Voxar", "Graduação", "Pós", "Outro"].map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>
        <label>Sala
          <select required value={form.sala_id} onChange={(e) => alterar("sala_id", e.target.value)}>
            <option value="">Selecione uma sala</option>
            {salas.map((s) => <option key={s.id} value={s.id}>{s.codigo} · {s.andar}</option>)}
          </select>
        </label>
        <div className="form-row">
          <label>Data<input type="date" required value={form.data} onChange={(e) => alterar("data", e.target.value)}/></label>
          <label>Início<input type="time" required value={form.horario_inicio} onChange={(e) => alterar("horario_inicio", e.target.value)}/></label>
          <label>Fim<input type="time" required value={form.horario_fim} onChange={(e) => alterar("horario_fim", e.target.value)}/></label>
        </div>
        {erro && <div className="form-error">{erro}</div>}
        <div className="form-actions">
          {reservaEditando && <button type="button" className="button secondary" onClick={onCancel}>Cancelar</button>}
          <button className="button primary" type="submit"><Save size={16}/>{reservaEditando ? "Salvar alterações" : "Criar reserva"}</button>
        </div>
      </form>
    </section>
  );
}
