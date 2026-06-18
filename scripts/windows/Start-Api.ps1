<# Builds and starts MongoDB plus the API container on localhost ports. #>
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
docker compose -f docker-compose.mongo.yml -f docker-compose.api.yml up -d --build
