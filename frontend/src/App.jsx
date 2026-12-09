import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, RefreshCw } from "lucide-react";
import Header from "./components/Header";
import MapaSalas from "./components/MapaSalas";
import ReservaForm from "./components/ReservaForm";
import ReservaCard from "./components/ReservaCard";
import { api } from "./services/api";

const hoje = () => {
  const agora = new Date();
  const local = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

export default function App() {
  const [data, setData] = useState(hoje());
  const [salas, setSalas] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [salaSelecionada, setSalaSelecionada] = useState(null);
  const [reservaEditando, setReservaEditando] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");
  const [atualizado, setAtualizado] = useState("");

  const carregar = useCallback(async () => {
    try {
      const [listaSalas, listaReservas] = await Promise.all([
        api.salas(data),
        api.reservas(data, salaSelecionada),
      ]);
      setSalas(listaSalas);
      setReservas(listaReservas);
      setErro("");
      setAtualizado(new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
    } catch (error) {
      setErro(error.message);
    } finally {
      setLoading(false);
    }
  }, [data, salaSelecionada]);

  useEffect(() => {
    setLoading(true);
    carregar();
    const intervalo = setInterval(carregar, 20000);
    return () => clearInterval(intervalo);
  }, [carregar]);

  const livres = useMemo(() => salas.filter((s) => !s.ocupada_agora).length, [salas]);

  async function salvar(dados) {
    if (reservaEditando) {
      await api.editar(reservaEditando.id, dados);
      setReservaEditando(null);
    } else {
      await api.criar(dados);
    }
    await carregar();
  }

  async function apagar(reserva) {
    if (!window.confirm(`Cancelar a reserva "${reserva.titulo_reuniao}"?`)) return;
    try {
      await api.apagar(reserva.id);
      await carregar();
    } catch (error) {
      setErro(error.message);
    }
  }

  function selecionarSala(id) {
    setSalaSelecionada((atual) => atual === id ? null : id);
    setReservaEditando(null);
  }

  const dataFormatada = new Date(`${data}T12:00:00`).toLocaleDateString("pt-BR", {
    weekday: "long", day: "2-digit", month: "long", year: "numeric",
  });

  return (
    <main className="app-shell">
      <Header data={data} setData={(nova) => { setData(nova); setReservaEditando(null); }} total={salas.length} livres={livres}/>
      <div className="page-content">
        <div className="welcome-row">
          <div><span className="section-kicker">PAINEL DE CONTROLE</span><h2>Encontre seu espaço.</h2><p>Consulte a disponibilidade e organize as reuniões do CIn.</p></div>
          <div className="refresh-info"><RefreshCw size={14}/> Atualizado às {atualizado || "--:--"} · Atualização automática</div>
        </div>
        {erro && <div className="global-error">{erro} <button onClick={carregar}>Tentar novamente</button></div>}
        <div className="main-grid">
          <div className="left-column">
            <MapaSalas salas={salas} selecionada={salaSelecionada} onSelect={selecionarSala}/>
            <section className="panel agenda-panel">
              <div className="section-heading">
                <div><span className="section-kicker">PROGRAMAÇÃO</span><h2>Agenda do dia</h2><p className="subheading"><CalendarDays size={14}/>{dataFormatada}</p></div>
                {salaSelecionada && <button className="text-button" onClick={() => setSalaSelecionada(null)}>Limpar filtro ×</button>}
              </div>
              {loading ? <div className="empty-state">Carregando agenda...</div> : reservas.length === 0 ? (
                <div className="empty-state"><CalendarDays size={28}/><strong>Nenhuma reserva encontrada</strong><span>Não há reuniões para os filtros selecionados.</span></div>
              ) : <div className="booking-list">{reservas.map((r) => <ReservaCard key={r.id} reserva={r} onEdit={setReservaEditando} onDelete={apagar}/>)}</div>}
            </section>
          </div>
          <aside><ReservaForm salas={salas} data={data} salaSelecionada={salaSelecionada} reservaEditando={reservaEditando} onSave={salvar} onCancel={() => setReservaEditando(null)}/></aside>
        </div>
        <footer> CInMap <span>·</span> Projeto acadêmico FullStack · Centro de Informática — UFPE</footer>
      </div>
    </main>
  );
}
