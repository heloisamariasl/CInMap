import { CalendarDays, DoorOpen, Users } from "lucide-react";

export default function Header({ data, setData, total, livres }) {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark"><DoorOpen size={25} /></div>
        <div>
          <div className="eyebrow">CENTRO DE INFORMÁTICA · UFPE</div>
          <h1>CIn<span>Room</span></h1>
          <p>Mapa de salas de reunião · Bloco E</p>
        </div>
      </div>
      <div className="header-tools">
        <label className="date-control">
          <CalendarDays size={17} />
          <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
        </label>
        <div className="metric"><span className="metric-icon"><DoorOpen size={18}/></span><div><strong>{total}</strong><small>Salas</small></div></div>
        <div className="metric"><span className="metric-icon green"><Users size={18}/></span><div><strong>{livres}</strong><small>Livres agora</small></div></div>
      </div>
    </header>
  );
}
