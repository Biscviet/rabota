import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../store/auth.js';

export function RoomsPage() {
  const token = useAuth((s) => s.token);
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/rooms', { token }).then(setRooms).catch((e) => setError(e.message));
  }, [token]);

  return (
    <section>
      <h1>Аудитории и переговорные</h1>
      {error && <p role="alert">{error}</p>}
      <ul className="rooms">
        {rooms.map((room) => (
          <li key={room.id} className="rooms__item">
            <Link to={`/rooms/${room.id}`}>{room.name}</Link>
            {' '}- этаж {room.floor}, мест {room.capacity}
            {room.photoUrl && (
              <img className="rooms__photo" src={room.photoUrl} alt={room.name} />
            )}
          </li>
        ))}
      </ul>
      {/* TODO(нед 2, день 5): форма поиска и фильтров q/capacity/floor
          (сервер умеет их с дня 5 недели 1) + карточки вместо списка */}
    </section>
  );
}