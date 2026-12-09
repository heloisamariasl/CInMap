from datetime import date as date_type, datetime
from typing import Optional

from fastapi import Depends, FastAPI, HTTPException, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session, joinedload

from database import Base, engine, get_db
from models import Reserva, Sala
from schemas import ReservaCreate, ReservaOut, ReservaUpdate, SalaStatus
from seed import seed_salas

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CInMap API",
    description="API para gerenciamento de reservas das salas de reunião do Bloco E.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    db = next(get_db())
    try:
        seed_salas(db)
    finally:
        db.close()


def get_reserva_or_404(db: Session, reserva_id: int) -> Reserva:
    reserva = (
        db.query(Reserva)
        .options(joinedload(Reserva.sala))
        .filter(Reserva.id == reserva_id)
        .first()
    )
    if not reserva:
        raise HTTPException(status_code=404, detail="Reserva não encontrada.")
    return reserva


def check_sala(db: Session, sala_id: int) -> None:
    if not db.query(Sala).filter(Sala.id == sala_id).first():
        raise HTTPException(status_code=404, detail="Sala não encontrada.")


def check_conflict(
    db: Session,
    data: str,
    inicio: str,
    fim: str,
    sala_id: int,
    exclude_id: Optional[int] = None,
) -> None:
    query = db.query(Reserva).filter(
        Reserva.data == data,
        Reserva.sala_id == sala_id,
        Reserva.horario_inicio < fim,
        Reserva.horario_fim > inicio,
    )
    if exclude_id is not None:
        query = query.filter(Reserva.id != exclude_id)
    if query.first():
        raise HTTPException(
            status_code=409,
            detail="Já existe uma reserva nessa sala em um horário conflitante.",
        )


@app.get("/")
def home():
    return {"message": "CInMap API funcionando", "docs": "/docs"}


@app.get("/salas", response_model=list[SalaStatus])
def listar_salas(
    data: str = Query(default_factory=lambda: date_type.today().isoformat()),
    db: Session = Depends(get_db),
):
    try:
        date_type.fromisoformat(data)
    except ValueError:
        raise HTTPException(status_code=422, detail="Data inválida. Use YYYY-MM-DD.")

    agora = datetime.now().strftime("%H:%M")
    hoje = date_type.today().isoformat()
    salas = db.query(Sala).order_by(Sala.andar, Sala.codigo).all()
    resultado = []
    for sala in salas:
        reservas = (
            db.query(Reserva)
            .options(joinedload(Reserva.sala))
            .filter(Reserva.sala_id == sala.id, Reserva.data == data)
            .order_by(Reserva.horario_inicio)
            .all()
        )
        ocupada = data == hoje and any(
            r.horario_inicio <= agora < r.horario_fim for r in reservas
        )
        resultado.append(
            SalaStatus(
                id=sala.id,
                codigo=sala.codigo,
                andar=sala.andar,
                capacidade=sala.capacidade,
                ocupada_agora=ocupada,
                quantidade_reservas=len(reservas),
                reservas=reservas,
            )
        )
    return resultado


@app.get("/reservas", response_model=list[ReservaOut])
def listar_reservas(
    sala_id: Optional[int] = None,
    data: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(Reserva).options(joinedload(Reserva.sala))
    if sala_id is not None:
        query = query.filter(Reserva.sala_id == sala_id)
    if data is not None:
        try:
            date_type.fromisoformat(data)
        except ValueError:
            raise HTTPException(status_code=422, detail="Data inválida. Use YYYY-MM-DD.")
        query = query.filter(Reserva.data == data)
    return query.order_by(Reserva.data, Reserva.horario_inicio).all()


@app.get("/reservas/{reserva_id}", response_model=ReservaOut)
def buscar_reserva(reserva_id: int, db: Session = Depends(get_db)):
    return get_reserva_or_404(db, reserva_id)


@app.post("/reservas", response_model=ReservaOut, status_code=201)
def criar_reserva(payload: ReservaCreate, db: Session = Depends(get_db)):
    check_sala(db, payload.sala_id)
    check_conflict(
        db, payload.data, payload.horario_inicio, payload.horario_fim, payload.sala_id
    )
    reserva = Reserva(**payload.model_dump())
    db.add(reserva)
    db.commit()
    db.refresh(reserva)
    return get_reserva_or_404(db, reserva.id)


@app.patch("/reservas/{reserva_id}", response_model=ReservaOut)
def editar_reserva(
    reserva_id: int,
    payload: ReservaUpdate,
    db: Session = Depends(get_db),
):
    reserva = get_reserva_or_404(db, reserva_id)
    dados = {
        "titulo_reuniao": reserva.titulo_reuniao,
        "responsavel": reserva.responsavel,
        "grupo_projeto": reserva.grupo_projeto,
        "data": reserva.data,
        "horario_inicio": reserva.horario_inicio,
        "horario_fim": reserva.horario_fim,
        "sala_id": reserva.sala_id,
    }
    dados.update(payload.model_dump(exclude_unset=True))
    dados_validados = ReservaCreate.model_validate(dados)
    check_sala(db, dados_validados.sala_id)
    check_conflict(
        db,
        dados_validados.data,
        dados_validados.horario_inicio,
        dados_validados.horario_fim,
        dados_validados.sala_id,
        exclude_id=reserva_id,
    )
    for campo, valor in dados_validados.model_dump().items():
        setattr(reserva, campo, valor)
    db.commit()
    db.refresh(reserva)
    return get_reserva_or_404(db, reserva_id)


@app.delete("/reservas/{reserva_id}", status_code=204)
def apagar_reserva(reserva_id: int, db: Session = Depends(get_db)):
    reserva = get_reserva_or_404(db, reserva_id)
    db.delete(reserva)
    db.commit()
    return Response(status_code=204)
