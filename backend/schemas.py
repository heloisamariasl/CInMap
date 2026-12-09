from datetime import date as date_type, time as time_type
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class SalaOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    codigo: str
    andar: str
    capacidade: int


class ReservaBase(BaseModel):
    titulo_reuniao: str = Field(min_length=3, max_length=120)
    responsavel: str = Field(min_length=3, max_length=100)
    grupo_projeto: str = Field(min_length=2, max_length=50)
    data: str
    horario_inicio: str
    horario_fim: str
    sala_id: int = Field(gt=0)

    @field_validator("titulo_reuniao", "responsavel", "grupo_projeto")
    @classmethod
    def strip_text(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 3:
            raise ValueError("Informe pelo menos 3 caracteres.")
        return value

    @field_validator("data")
    @classmethod
    def validate_date(cls, value: str) -> str:
        try:
            date_type.fromisoformat(value)
        except ValueError:
            raise ValueError("A data deve estar no formato YYYY-MM-DD.")
        return value

    @field_validator("horario_inicio", "horario_fim")
    @classmethod
    def validate_time(cls, value: str) -> str:
        try:
            time_type.fromisoformat(value)
        except ValueError:
            raise ValueError("O horário deve estar no formato HH:MM.")
        if len(value) != 5:
            raise ValueError("O horário deve estar no formato HH:MM.")
        return value

    @model_validator(mode="after")
    def validate_interval(self):
        if self.horario_fim <= self.horario_inicio:
            raise ValueError("O horário final deve ser maior que o horário inicial.")
        return self


class ReservaCreate(ReservaBase):
    pass


class ReservaUpdate(BaseModel):
    titulo_reuniao: Optional[str] = Field(default=None, min_length=3, max_length=120)
    responsavel: Optional[str] = Field(default=None, min_length=3, max_length=100)
    grupo_projeto: Optional[str] = Field(default=None, min_length=2, max_length=50)
    data: Optional[str] = None
    horario_inicio: Optional[str] = None
    horario_fim: Optional[str] = None
    sala_id: Optional[int] = Field(default=None, gt=0)


class ReservaOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    titulo_reuniao: str
    responsavel: str
    grupo_projeto: str
    data: str
    horario_inicio: str
    horario_fim: str
    sala_id: int
    sala: SalaOut


class SalaStatus(SalaOut):
    ocupada_agora: bool
    quantidade_reservas: int
    reservas: list[ReservaOut]
