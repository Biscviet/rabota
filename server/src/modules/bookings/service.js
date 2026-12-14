import { AppError } from '../../shared/errors.js';
import { fail, asInt, asText } from '../../shared/validate.js';
import * as repo from './repo.js';
import { getById as getRoom } from '../rooms/service.js';

const asId = (value, name) => asInt(value, name, { min: 1, max: 2147483647 });
const pad = (n) => String(n).padStart(2, '0');
const localDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function validateDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith('0000-')) {
    fail('Укажите дату в формате YYYY-MM-DD');
  }
  // UTC используется только для проверки календарной даты, не для определения «сегодня».
  const parsed = new Date(`${date}T00:00:00Z`);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    fail('Некорректная дата');
  }
}

function validateWindow(date, now) {
  validateDate(date);
  const last = new Date(now);
  last.setDate(last.getDate() + 14);
  if (date < localDate(now) || date > localDate(last)) {
    fail('Дата должна быть в окне от сегодня до +14 дней');
  }
}

export async function getSlots(roomId, date, user) {
  validateWindow(date, new Date());
  const id = asId(roomId, 'roomId');
  await getRoom(id);
  const active = await repo.findActiveByRoomDate(id, date);
  const bySlot = new Map(active.map((booking) => [booking.slot, booking]));
  return Array.from({ length: 12 }, (_, i) => {
    const slot = i + 8;
    const booking = bySlot.get(slot);
    return {
      slot,
      label: `${pad(slot)}:00-${pad(slot + 1)}:00`,
      status: booking ? 'busy' : 'free',
      isMine: booking?.userId === user.id,
    };
  });
}

const slotTaken = () => new AppError(409, 'SLOT_TAKEN', 'Слот уже занят');

export async function create(user, body) {
  const { date } = body ?? {};
  const roomId = asId(body?.roomId, 'roomId');
  const now = new Date();
  validateWindow(date, now);
  const slot = asInt(body.slot, 'slot', { min: 8, max: 19 });
  const purpose = body.purpose === undefined ? '' : asText(body.purpose, 'purpose', { min: 0, max: 200 });
  if (date === localDate(now) && slot <= now.getHours()) fail('Слот уже начался или прошёл');

  await getRoom(roomId);
  if (await repo.existsActive(roomId, date, slot)) throw slotTaken();
  try {
    return await repo.insert({ userId: user.id, roomId, date, slot, purpose });
  } catch (err) {
    if (err.code === '23505') throw slotTaken();
    throw err;
  }
}

export async function listMy(user, status) {
  if (status !== undefined && status !== 'active' && status !== 'cancelled') {
    fail('Допустимые статусы: active, cancelled');
  }
  return repo.findByUser(user.id, status);
}

export async function cancel(user, id) {
  const bookingId = asId(id, 'id');
  const booking = await repo.findById(bookingId);
  if (!booking) throw new AppError(404, 'NOT_FOUND', 'Бронь не найдена');
  if (booking.status === 'cancelled') fail('Бронь уже отменена');
  if (booking.userId !== user.id && user.role !== 'admin') {
    throw new AppError(403, 'FORBIDDEN', 'Недостаточно прав');
  }
  return repo.setStatus(bookingId, 'cancelled');
}

export async function listAll({ date, roomId } = {}) {
  if (date !== undefined) validateDate(date);
  if (roomId !== undefined) roomId = asId(roomId, 'roomId');
  return repo.findAllWithNames({ date, roomId });
}
