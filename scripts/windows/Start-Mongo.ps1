<# Starts the standalone MongoDB container on the default port 27017. #>
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
docker compose -f docker-compose.mongo.yml up -d
