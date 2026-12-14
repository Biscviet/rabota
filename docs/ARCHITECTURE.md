# Глава 2. Архитектура и БД

```mermaid
flowchart TD
  HTTP[Express и middleware] --> Routes[Routes: auth, rooms, bookings]
  Routes --> Service[Service: валидация и бизнес-правила]
  Service --> Repo[Repo: параметризованные SQL-запросы]
  Repo --> Shared[shared/db.js: пул соединений]
  Shared --> DB[PostgreSQL]
```

```mermaid
erDiagram
  users ||--o{ bookings : creates
  rooms ||--o{ bookings : contains
  users {
    int id PK
    text email UK
    text role
  }
  rooms {
    int id PK
    text name
    int capacity
    int floor
    boolean is_active
  }
  bookings {
    int id PK
    int user_id FK
    int room_id FK
    date booking_date
    smallint slot
    text status
  }
```

`uq_active_slot` — это частичный уникальный индекс по `(room_id, booking_date, slot)` для записей со `status = 'active'`. Отменённые брони остаются в базе, однако слот при этом не занимают.

Для всех маршрутов, перечисленных ниже, необходим Bearer JWT (иначе возвращается `401`).

| Метод и путь | Результат | Ошибки |
|---|---|---|
| `GET /api/rooms/:id/slots?date=YYYY-MM-DD` | `200`, 12 элементов `{slot,label,status,isMine}` | `400` при неверной дате или ID, `404` если активная комната отсутствует |
| `POST /api/bookings` | `201`, запись по `{roomId,date,slot,purpose}` | `400` при ошибке валидации, `404` если активная комната отсутствует, `409` если слот занят |
| `GET /api/bookings/my?status=` | `200`, собственные брони с `roomName`; статус передавать необязательно | `400` при недопустимом статусе |
| `POST /api/bookings/:id/cancel` | `200`, бронь со статусом `cancelled` | `400` при неверном ID или повторной отмене, `403` если нет права на отмену, `404` если бронь отсутствует |
| `GET /api/bookings?date=&roomId=` | `200`, список с `roomName` и `userName`; оба фильтра необязательны | `400` при неверном фильтре, `403` если пользователь не администратор |

Порядок создания брони: проверить ID, календарную дату и окно, час и назначение → отклонить слот, который уже начался → найти активную комнату → проверить занятость → выполнить `INSERT` → преобразовать ошибку `23505` в `409 SLOT_TAKEN`.

Репозиторий: `findActiveByRoomDate` возвращает пары слота и пользователя; `existsActive` — флаг занятости; `insert` — новую бронь; `findByUser` — список пользователя с именами комнат; `findById` — запись или `null`; `setStatus` — обновлённую запись; `findAllWithNames` — список для администратора с именами пользователей и комнат.
