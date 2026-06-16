#!/bin/bash

# Crear usuario admin
curl -s -X POST http://localhost:4200/api/auth/register \
-H "Content-Type: application/json" \
-d '{
  "email":"admin@apkbuilder.com",
  "password":"Admin123456",
  "name":"Admin User"
}' | jq .

# Vamos a actualizar manualmente en la BD
echo "Actualizando a admin en la BD..."

# En Turso, actualizamos el role a admin
sqlite3 :memory: <<SQL
.mode json
SELECT * FROM users WHERE email = 'admin@apkbuilder.com';
