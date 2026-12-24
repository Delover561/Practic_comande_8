# Frontend — учёт оборудования

## Запуск на тестовых данных
Из папки `frontend`:

    python -m http.server 5500

Открыть http://localhost:5500. Двойной щелчок по HTML-файлу не подойдёт:
браузер не даст прочитать JSON из папки `mock/`.

Изменения сохраняются в браузере. Вернуть исходные данные: в консоли (F12)
выполнить `localStorage.removeItem("mockDb")` и обновить страницу.

## Подключение Backend
В `js/config.js` поставить `USE_MOCK = false` и при необходимости поменять `API_BASE_URL`.

## Файлы
| Файл | Назначение |
|---|---|
| js/config.js | режим (тестовые данные / сервер) и адрес сервера |
| js/api.js | Fetch-запросы, уведомления, форматирование |
| js/mock-api.js | имитация сервера на тестовых JSON |
| js/statistics.js | сводка на главной |
| js/equipment.js | список, добавление, изменение, удаление, выдача, возврат, фильтры |
| js/recipients.js | получатели и поиск по ним |
| js/loans.js | форма выдачи и активные выдачи |
| js/history.js | история операций и фильтры |

## Какие запросы ждёт Frontend
GET/POST `/equipment`, PATCH/DELETE `/equipment/{id}`;
GET/POST `/recipients`, PATCH/DELETE `/recipients/{id}`;
GET/POST `/loans`, GET `/loans/active`, PATCH `/loans/{id}/return`;
GET `/statistics`.
