from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.orm import relationship
from database import Base


class Sala(Base):
    __tablename__ = "salas"

    id = Column(Integer, primary_key=True, index=True)
    codigo = Column(String(30), unique=True, nullable=False, index=True)
    andar = Column(String(20), nullable=False)
    capacidade = Column(Integer, nullable=False)

    reservas = relationship("Reserva", back_populates="sala", cascade="all, delete-orphan")


class Reserva(Base):
    __tablename__ = "reservas"

    id = Column(Integer, primary_key=True, index=True)
    titulo_reuniao = Column(String(120), nullable=False)
    responsavel = Column(String(100), nullable=False)
    grupo_projeto = Column(String(50), nullable=False)
    data = Column(String(10), nullable=False, index=True)
    horario_inicio = Column(String(5), nullable=False)
    horario_fim = Column(String(5), nullable=False)
    sala_id = Column(Integer, ForeignKey("salas.id"), nullable=False, index=True)

    sala = relationship("Sala", back_populates="reservas")
