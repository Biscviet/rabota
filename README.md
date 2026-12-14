## Запуск 
```bash
git clone <репозиторий> && cd itbook
cp .env.example .env
docker compose up -d --build
curl http://localhost:3000/api/health        # {"status":"ok"}
docker compose exec server npm run test:stage1   # смоук-тесты зелёные, "фото" - красные (это твоё задание)
```
Учётки: admin@ithub.local / admin123, user@ithub.local / user123.
