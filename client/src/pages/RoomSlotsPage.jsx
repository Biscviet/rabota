import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../store/auth.js';

const todayStr = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export function RoomSlotsPage() {
  const { id } = useParams();
  const token = useAuth((s) => s.token);
  const [date, setDate] = useState(todayStr());
  const [slots, setSlots] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    api(`/api/rooms/${id}/slots?date=${date}`, { token })
      .then(setSlots)
      .catch((e) => setError(e.message));
  }, [id, date, token]);

  useEffect(() => { load(); }, [load]);

  async function book(slot) {
    setMessage('');
    setError('');
    try {
      await api('/api/bookings', {
        method: 'POST',
        token,
        body: { roomId: Number(id), date, slot },
      });
      setMessage(`Слот ${slot} забронирован`);
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <section>
      <h1>Слоты комнаты</h1>
      <label>
        Дата
        <input type="date" value={date} min={todayStr()} onChange={(e) => setDate(e.target.value)} />
      </label>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <table className="slots">
        <thead>
          <tr><th>Слот</th><th>Время</th><th>Статус</th><th></th></tr>
        </thead>
        <tbody>
          {slots.map((s) => (
            <tr key={s.slot} className={s.status === 'busy' ? 'slots__row--busy' : 'slots__row--free'}>
              <td>{s.slot}</td>
              <td>{s.label}</td>
              <td>{s.status === 'busy' ? (s.isMine ? 'занят (моя)' : 'занят') : 'свободен'}</td>
              <td>{s.status === 'free' && <button onClick={() => book(s.slot)}>Забронировать</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* TODO(нед 2, дни 3-4): стилизация сетки, состояния загрузки/ошибки,
          подсветка "моих" слотов; день 5 - сценарии (обновление, анимации) */}
    </section>
  );
}