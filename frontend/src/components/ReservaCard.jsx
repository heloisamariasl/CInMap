import { Clock3, MapPin, Pencil, Trash2, UserRound } from "lucide-react";

const grupoClass = (grupo) => `tag tag-${grupo.toLowerCase().replace(/[^a-z]/g, "")}`;

export default function ReservaCard({ reserva, onEdit, onDelete }) {
  return (
    <article className="booking-card">
      <div className="booking-time"><strong>{reserva.horario_inicio}</strong><span>{reserva.horario_fim}</span></div>
      <div className="booking-info">
        <div className="booking-title-row"><h3>{reserva.titulo_reuniao}</h3><span className={grupoClass(reserva.grupo_projeto)}>{reserva.grupo_projeto}</span></div>
        <div className="booking-meta"><span><MapPin size={14}/>{reserva.sala.codigo}</span><span><UserRound size={14}/>{reserva.responsavel}</span><span><Clock3 size={14}/>Bloco E</span></div>
      </div>
      <div className="booking-actions">
        <button className="icon-button" title="Editar" onClick={() => onEdit(reserva)}><Pencil size={17}/></button>
        <button className="icon-button danger" title="Apagar reserva" onClick={() => onDelete(reserva)}><Trash2 size={17}/></button>
      </div>
    </article>
  );
}
