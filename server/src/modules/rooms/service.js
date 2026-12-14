import { AppError } from '../../shared/errors.js';
import { fail, asText, asInt } from '../../shared/validate.js';
import * as repo from './repo.js';

function readNumberFilter(value, name) {
  if (typeof value !== 'string' || !value.trim()) fail(`Поле "${name}" должно быть целым числом`);
  return asInt(value, name, { min: 0 });
}

export async function list({ q, capacity, floor } = {}) {
  return repo.findAll({
    q: q === undefined ? undefined : asText(q, 'q', { min: 0, max: 100 }),
    capacity: capacity === undefined ? undefined : readNumberFilter(capacity, 'capacity'),
    floor: floor === undefined ? undefined : readNumberFilter(floor, 'floor'),
  });
}

export async function getById(id) {
  if (!Number.isInteger(id)) fail('Некорректный id комнаты');
  const room = await repo.findById(id);
  if (!room || !room.isActive) throw new AppError(404, 'NOT_FOUND', 'Комната не найдена');
  return room;
}

export async function create(body) {
  const name = asText(body.name, 'name', { min: 2, max: 100 });
  const capacity = asInt(body.capacity, 'capacity', { min: 1, max: 500 });
  const floor = asInt(body.floor, 'floor', { min: 0, max: 20 });
  const description = body.description === undefined ? '' : asText(body.description, 'description', { min: 0, max: 1000 });
  return repo.create({ name, capacity, floor, description });
}

export async function update(id, body) {
  await getById(id);
  const fields = {};
  if (body.name !== undefined) fields.name = asText(body.name, 'name', { min: 2, max: 100 });
  if (body.capacity !== undefined) fields.capacity = asInt(body.capacity, 'capacity', { min: 1, max: 500 });
  if (body.floor !== undefined) fields.floor = asInt(body.floor, 'floor', { min: 0, max: 20 });
  if (body.description !== undefined) fields.description = asText(body.description, 'description', { min: 0, max: 1000 });
  if (Object.keys(fields).length === 0) fail('Нечего обновлять');
  return repo.update(id, fields);
}

export async function remove(id) {
  await getById(id);
  return repo.setActive(id, false);
}

export async function addPhoto(id, file) {
  await getById(id);
  if (!file) fail('Файл не передан (поле photo)');
  const photoUrl = `/uploads/${file.filename}`;
  await repo.updatePhoto(id, photoUrl);
  return { photoUrl };
}