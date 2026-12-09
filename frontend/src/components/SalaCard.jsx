import { Users, CalendarClock } from "lucide-react";

export default function SalaCard({ sala, selected, onClick }) {
  const ocupada = sala.ocupada_agora;
  return (
    <button className={`room-card ${ocupada ? "occupied" : "available"} ${selected ? "selected" : ""}`} onClick={onClick}>
      <div className="room-card-top">
        <span className={`status-dot ${ocupada ? "red" : "green-dot"}`} />
        <span className="room-status">{ocupada ? "Ocupada agora" : "Livre agora"}</span>
      </div>
      <strong className="room-code">{sala.codigo}</strong>
      <div className="room-meta"><span><Users size={14}/>{sala.capacidade} pessoas</span><span><CalendarClock size={14}/>{sala.quantidade_reservas} reservas</span></div>
    </button>
  );
}
