## Запуск 
```
git clone <репозиторий> && cd itbook
cp .env.example .env
docker compose up -d --build
curl http://localhost:3000/api/health
docker compose exec server npm run test:stage1
```
