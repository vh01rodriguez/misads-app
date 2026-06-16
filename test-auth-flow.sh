#!/bin/bash

echo "=== Testing APK Builder Auth Flow ==="

# Registrar usuario
echo -e "\n1️⃣ REGISTER test@example.com"
REGISTER=$(curl -s -X POST http://localhost:4200/api/auth/register \
-H "Content-Type: application/json" \
-d '{"email":"test@example.com","password":"Test123456","name":"Test User"}' \
-c /tmp/cookies.txt)

echo "$REGISTER" | jq . 2>/dev/null || echo "$REGISTER"

# Extraer token del registro
TOKEN=$(echo "$REGISTER" | jq -r '.token // empty' 2>/dev/null)

if [ -z "$TOKEN" ]; then
  echo "❌ Registration failed, no token returned"
  exit 1
fi

echo "✅ Registration successful, token: ${TOKEN:0:20}..."

# Esperar y limpiar cookies
rm -f /tmp/cookies.txt
sleep 1

# Intentar login
echo -e "\n2️⃣ LOGIN with same credentials"
LOGIN=$(curl -s -X POST http://localhost:4200/api/auth/login \
-H "Content-Type: application/json" \
-d '{"email":"test@example.com","password":"Test123456"}' \
-c /tmp/cookies.txt -v 2>&1)

echo "$LOGIN" | grep -A 50 "HTTP/1.1" | head -20

# Probar /api/auth/me
echo -e "\n3️⃣ Check /api/auth/me with cookies"
ME=$(curl -s http://localhost:4200/api/auth/me -b /tmp/cookies.txt)
echo "$ME" | jq . 2>/dev/null || echo "$ME"

echo -e "\n4️⃣ Check cookies file"
cat /tmp/cookies.txt

