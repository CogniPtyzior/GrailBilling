<# Stops the standalone MongoDB container without deleting the local volume. #>
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
docker compose -f docker-compose.mongo.yml down
