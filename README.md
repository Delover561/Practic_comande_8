# Practic_comande_8 — система учёта оборудования

## Описание проекта

Веб-приложение для учёта оборудования, выдаваемого сотрудникам и студентам во временное пользование.

## Возможности

- Добавление, редактирование и удаление оборудования.
- Регистрация и редактирование получателей.
- Выдача и возврат оборудования.
- Защита от повторной выдачи.
- Поиск по названию и инвентарному номеру.
- Фильтрация по категории и статусу.
- Поиск получателей.
- Просмотр и фильтрация истории операций.
- Отображение статистики.
- Хранение данных в SQLite.

## Технологии

- Python 3.10+
- FastAPI
- Uvicorn
- SQLAlchemy 2.0
- Pydantic 2
- SQLite
- HTML, CSS, JavaScript, Bootstrap
- Git и GitHub

## Структура проекта

- backend/ — серверная часть.
- backend/routers/ — маршруты API.
- backend/services/ — бизнес-логика.
- frontend/ — пользовательский интерфейс.
- frontend/js/ — JavaScript и взаимодействие с API.
- frontend/css/ — стили.
- requirements.txt — зависимости.
- TESTING.md — результаты тестирования.

## Установка и запуск на Windows

Клонирование репозитория:

```powershell
git clone https://github.com/Delover561/Practic_comande_8.git
cd Practic_comande_8
```

Создание виртуального окружения и установка зависимостей:

```powershell
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

Запуск Backend в первом терминале:

```powershell
.\venv\Scripts\python.exe -m uvicorn backend.main:app --reload
```

Запуск Frontend во втором терминале из корня проекта:

```powershell
.\venv\Scripts\python.exe -m http.server 5500 --directory frontend
```

## Адреса приложения

- Интерфейс: http://127.0.0.1:5500/index.html
- Backend: http://127.0.0.1:8000
- Swagger UI: http://127.0.0.1:8000/docs

## База данных

Файл equipment.db создаётся автоматически при первом запуске Backend.

Основные таблицы:

- equipment — оборудование.
- recipients — получатели.
- loans — выдачи и возвраты.

## API

| Метод | Маршрут | Назначение |
|---|---|---|
| GET | /equipment | Список оборудования |
| POST | /equipment | Добавление оборудования |
| GET | /equipment/{equipment_id} | Получение оборудования |
| PATCH | /equipment/{equipment_id} | Редактирование оборудования |
| DELETE | /equipment/{equipment_id} | Удаление оборудования |
| GET | /recipients | Список получателей |
| POST | /recipients | Добавление получателя |
| GET | /recipients/{recipient_id} | Получение получателя |
| PATCH | /recipients/{recipient_id} | Редактирование получателя |
| DELETE | /recipients/{recipient_id} | Удаление получателя |
| GET | /loans | История выдач |
| GET | /loans/active | Активные выдачи |
| POST | /loans | Выдача оборудования |
| PATCH | /loans/{loan_id}/return | Возврат оборудования |
| GET | /statistics | Статистика |
| GET | /health | Проверка работы сервера |

## Бизнес-правила

- Один предмет не может иметь две активные выдачи.
- При возврате сохраняется история операции.
- Нельзя удалить оборудование или получателя с историей выдач.
- Статус оборудования определяется наличием активной выдачи.
- В базе данных включён контроль внешних ключей.

## Тестирование

Проведено ручное функциональное тестирование.
Результаты представлены в файле TESTING.md.

Проект разработан командой в рамках учебной практики.
