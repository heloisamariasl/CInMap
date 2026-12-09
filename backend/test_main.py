import os
import tempfile

# Define um banco temporário antes de importar os módulos da aplicação.
TEST_DB = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
TEST_DB.close()
os.environ["CINROOM_TEST_DATABASE"] = TEST_DB.name

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

import database
from database import Base, get_db
from main import app
from seed import seed_salas

test_engine = create_engine(
    f"sqlite:///{TEST_DB.name}",
    connect_args={"check_same_thread": False},
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)
Base.metadata.create_all(bind=test_engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db

with TestingSessionLocal() as db:
    seed_salas(db)

client = TestClient(app)


def setup_function():
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)
    with TestingSessionLocal() as db:
        seed_salas(db)


def payload_valido():
    return {
        "titulo_reuniao": "Daily PET",
        "responsavel": "Ana Silva",
        "grupo_projeto": "PET",
        "data": "2030-05-20",
        "horario_inicio": "14:00",
        "horario_fim": "15:00",
        "sala_id": 1,
    }


def test_criar_reserva_retorna_201():
    response = client.post("/reservas", json=payload_valido())
    assert response.status_code == 201
    assert response.json()["titulo_reuniao"] == "Daily PET"
    assert response.json()["sala"]["codigo"] == "SR E101"


def test_validacao_retorna_422():
    payload = payload_valido()
    payload["responsavel"] = "  "
    response = client.post("/reservas", json=payload)
    assert response.status_code == 422


def test_busca_inexistente_retorna_404():
    response = client.get("/reservas/9999")
    assert response.status_code == 404


def test_conflito_de_horario_retorna_409():
    client.post("/reservas", json=payload_valido())
    segunda = payload_valido()
    segunda["titulo_reuniao"] = "Reuniao CITi"
    segunda["grupo_projeto"] = "CITi"
    segunda["horario_inicio"] = "14:30"
    segunda["horario_fim"] = "15:30"
    response = client.post("/reservas", json=segunda)
    assert response.status_code == 409
