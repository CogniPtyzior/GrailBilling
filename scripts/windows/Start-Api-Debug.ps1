<# Starts MongoDB plus the API container with Node inspector exposed on localhost port 9229. #>
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
docker compose -f docker-compose.mongo.yml -f docker-compose.api-debug.yml up -d --build
