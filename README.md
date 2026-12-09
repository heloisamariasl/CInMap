# CInMap — Gerenciador de Salas de Reunião do CIn-UFPE

O **CInMap** é uma aplicação FullStack para consultar a disponibilidade e organizar reservas de salas de reunião do Bloco E do Centro de Informática da UFPE.

## Problema e recurso principal

Alunos, professores e grupos/projetos acadêmicos podem ter dificuldade para descobrir quais salas estão livres e quais já possuem reuniões agendadas. O CInMap centraliza as reservas em uma agenda e apresenta um mapa visual das salas por andar.

O recurso principal é o **gerenciamento de reservas**, com prevenção de conflitos de horário. A disponibilidade é recalculada pela API e a interface consulta os dados automaticamente a cada 20 segundos.

> **Atenção aos dados iniciais:** os códigos das salas seguem a lista definida no escopo do projeto. As capacidades cadastradas no seed são ilustrativas e devem ser confirmadas com a administração do CIn antes de serem tratadas como informação oficial. O mapa é uma representação lógica por andar, não uma planta arquitetônica.

## Funcionalidades

- Listagem das salas agrupadas por andar.
- Indicador de ocupação no horário atual e quantidade de reservas na data consultada.
- Criação, consulta, edição parcial (PATCH) e exclusão de reservas.
- Filtro de reservas por data e por sala.
- Validação de campos, datas e intervalos de horário.
- Bloqueio de reservas com sobreposição na mesma sala e data.
- Atualização periódica da interface.

## Arquitetura e tecnologias

- **Frontend:** React 18, Vite, CSS responsivo e Lucide React.
- **Backend:** Python, FastAPI e Pydantic v2.
- **Persistência:** SQLite com SQLAlchemy ORM.
- **Testes:** pytest e TestClient do FastAPI.

O banco possui duas tabelas relacionadas:

- `salas`: cadastro das salas, com código único, andar e capacidade.
- `reservas`: reunião, responsável, grupo, data, horários e `sala_id`, que referencia `salas.id`.

O seed é executado na inicialização da API e insere as dez salas quando a tabela ainda está vazia.

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| GET | `/` | Verifica se a API está funcionando |
| GET | `/salas?data=YYYY-MM-DD` | Lista salas e disponibilidade para a data |
| GET | `/reservas` | Lista reservas; aceita `data` e `sala_id` |
| GET | `/reservas/{id}` | Busca uma reserva |
| POST | `/reservas` | Cria uma reserva |
| PATCH | `/reservas/{id}` | Atualiza parcialmente uma reserva |
| DELETE | `/reservas/{id}` | Exclui uma reserva |

### Status HTTP tratados

- **200 OK:** consultas e atualização bem-sucedidas.
- **201 Created:** reserva criada.
- **204 No Content:** reserva excluída.
- **404 Not Found:** reserva ou sala inexistente.
- **409 Conflict:** conflito de horário na mesma sala e data.
- **422 Unprocessable Entity:** dados inválidos, campos obrigatórios ausentes ou horário final menor/igual ao inicial.

A documentação interativa da API fica em `http://localhost:8000/docs`.

## Como executar localmente

### Pré-requisitos

- Python 3.10 ou superior.
- Node.js 18 ou superior e npm.
- Git (opcional).

### 1. Backend

No terminal, a partir da pasta raiz do projeto:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

A API ficará disponível em `http://localhost:8000`. Na primeira inicialização, o arquivo `cinmap.db` será criado e as salas serão cadastradas automaticamente.

Para abrir a documentação interativa: `http://localhost:8000/docs`.

### 2. Frontend

Abra outro terminal na pasta raiz:

```bash
cd frontend
npm install
npm run dev
```

Acesse `http://localhost:5173`.

O frontend usa `http://localhost:8000` como endereço padrão da API. Para alterar, crie `frontend/.env` com:

```env
VITE_API_URL=http://localhost:8000
```

### 3. Testes automatizados

Com o ambiente virtual do backend ativado:

```bash
cd backend
pytest -v
```

Os testes verificam criação (201), validação (422), busca inexistente (404) e conflito de horário (409). O teste utiliza um banco SQLite temporário separado do banco de desenvolvimento.

## Regras de negócio

1. Título e responsável precisam ter pelo menos três caracteres.
2. Data deve seguir `YYYY-MM-DD`; horários devem seguir `HH:MM`.
3. O horário final precisa ser posterior ao inicial.
4. Uma sala não pode ter reservas sobrepostas na mesma data.
5. Reservas consecutivas são permitidas: uma reunião que termina às 15:00 não conflita com outra que começa às 15:00.
6. O campo `ocupada_agora` é verdadeiro somente quando a data consultada é hoje e o horário atual está dentro de uma reserva.

## Como a Inteligência Artificial foi utilizada

A IA foi utilizada como ferramenta de apoio durante o desenvolvimento para:

- auxiliar no planejamento da arquitetura e na divisão entre frontend, backend e banco de dados;
- sugerir a modelagem relacional entre salas e reservas;
- apoiar a elaboração de validações Pydantic e regras de conflito de horários;
- ajudar na organização dos componentes React e na construção do layout;
- apoiar a escrita da documentação e dos testes automatizados.

As sugestões geradas por IA devem ser revisadas, executadas e compreendidas pela pessoa desenvolvedora. As decisões finais, os testes e a validação do funcionamento do sistema são responsabilidade de quem entrega o projeto.

## Limitações e melhorias futuras

- Integração com autenticação institucional.
- Perfis de acesso para estudantes, professores e administradores.
- Confirmação oficial dos dados de salas e capacidades.
- Integração com calendário institucional.
- Deploy do frontend e da API em serviços de hospedagem.
- Atualização em tempo real por WebSockets, caso seja necessário substituir a consulta periódica.

## Licença

Projeto acadêmico desenvolvido para fins educacionais.
