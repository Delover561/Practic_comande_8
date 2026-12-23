# Practic_comande_8 — система учёта оборудования

Командный проект сохранён: существующие HTML/CSS frontend-файлы не заменялись. Backend дополнен SQLite, SQLAlchemy 2.0, Pydantic и FastAPI.

## Технологии
- Python 3.10+
- FastAPI и Uvicorn
- SQLite
- SQLAlchemy 2.0
- Pydantic 2

## Структура backend
```text
backend/
├── main.py
├── database.py
├── models.py
├── schemas.py
├── routers/
│   ├── equipment.py
│   ├── recipients.py
│   ├── loans.py
│   └── statistics.py
└── services/
    └── loan_service.py
```

## Установка и запуск
Из корня репозитория:
```bash
python -m venv .venv
```
Windows PowerShell:
```powershell
.venv\Scripts\Activate.ps1
```
macOS/Linux:
```bash
source .venv/bin/activate
```
Зависимости:
```bash
pip install -r requirements.txt
```
Запуск:
```bash
uvicorn backend.main:app --reload
```
Документация API: http://127.0.0.1:8000/docs

SQLite-файл `equipment.db` создаётся при первом запуске в текущей рабочей директории.

## API
### Оборудование
- `POST /equipment`
- `GET /equipment`
- `GET /equipment/{equipment_id}`
- `PATCH /equipment/{equipment_id}`
- `DELETE /equipment/{equipment_id}`

### Получатели
- `POST /recipients`
- `GET /recipients`
- `GET /recipients/{recipient_id}`
- `PATCH /recipients/{recipient_id}`
- `DELETE /recipients/{recipient_id}`

### Выдачи
- `POST /loans`
- `PATCH /loans/{loan_id}/return`
- `GET /loans`
- `GET /loans/active`

### Статистика
- `GET /statistics`

Ответ `/statistics` включает `total_equipment`, `available_equipment`, `issued_equipment`, `total_recipients`, `total_loans`, `overdue_active_loans`. Первые четыре поля согласованы с `frontend/js/statistics.js`.

## Бизнес-правила
- `returned_at IS NULL` означает активную выдачу.
- Уникальный частичный индекс `uq_active_equipment` запрещает две незакрытые выдачи одного предмета.
- Возврат закрывает запись заполнением `returned_at`, история не удаляется.
- Оборудование и получателя нельзя удалить при наличии истории выдач.
- SQLite foreign keys включены через `PRAGMA foreign_keys=ON`.
- Статус оборудования вычисляется по наличию активной выдачи.

## Перед сдачей
1. Запустить backend.
2. Проверить маршруты в Swagger UI.
3. Проверить повторную выдачу (ожидается HTTP 409).
4. Проверить возврат и сохранение истории.
5. Согласовать API с frontend-командой.

Примечание: исходный архив содержит HTML/CSS страницы frontend, но в нём отсутствуют несколько подключённых JavaScript-файлов (`equipment.js`, `recipients.js`, `loans.js`, `history.js`). Их реализация — отдельная задача интеграции frontend.
