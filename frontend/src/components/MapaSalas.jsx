import SalaCard from "./SalaCard";

const ANDARES = ["1º Andar", "2º Andar", "4º Andar"];

export default function MapaSalas({ salas, selecionada, onSelect }) {
  return (
    <section className="panel map-panel">
      <div className="section-heading">
        <div><span className="section-kicker">VISÃO GERAL</span><h2>Mapa de salas</h2></div>
        <div className="legend"><span><i className="legend-dot free"/> Livre</span><span><i className="legend-dot busy"/> Ocupada</span></div>
      </div>
      {ANDARES.map((andar) => {
        const doAndar = salas.filter((s) => s.andar === andar);
        if (!doAndar.length) return null;
        return (
          <div className="floor" key={andar}>
            <div className="floor-label"><span>{andar}</span><span className="floor-line"/></div>
            <div className="room-grid">
              {doAndar.map((sala) => <SalaCard key={sala.id} sala={sala} selected={selecionada === sala.id} onClick={() => onSelect(sala.id)} />)}
            </div>
          </div>
        );
      })}
      <p className="map-note">Selecione uma sala para filtrar a agenda e preencher o formulário.</p>
    </section>
  );
}
