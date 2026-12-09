from sqlalchemy.orm import Session
from models import Sala

# Salas identificadas como SR na planta do Bloco E.
# Capacidade 0 significa que essa informação não foi confirmada.
SALAS_INICIAIS = [
    ("SR E101", "1º Andar", 0),
    ("SR E102", "1º Andar", 0),
    ("SR E103", "1º Andar", 0),
    ("SR E104", "1º Andar", 0),
    ("SR E201", "2º Andar", 0),
    ("SR E202", "2º Andar", 0),
    ("SR E203", "2º Andar", 0),
    ("SR E204", "2º Andar", 0),
    ("SR E401/402", "4º Andar", 0),
    ("SR E403/404", "4º Andar", 0),
]


def seed_salas(db: Session) -> None:
    if db.query(Sala).count() == 0:
        salas = [
            Sala(
                codigo=codigo,
                andar=andar,
                capacidade=capacidade
            )
            for codigo, andar, capacidade in SALAS_INICIAIS
        ]

        db.add_all(salas)
        db.commit()