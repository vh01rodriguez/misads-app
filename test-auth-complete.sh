#!/bin/bash
set -e

echo "🧹 Limpiando BD..."
rm -f packages/web/*.db* 2>/dev/null || true
sleep 1

echo "🔄 Reiniciando servidor..."
pkill -f "bun run dev" || true
sleep 2

tmux kill-session -t apk 2>/dev/null || true
sleep 1

tmux new-session -d -s apk -c /home/user/apk-builder "bun run dev --port 4200" || true
sleep 5

echo "✅ Servidor iniciado"
echo ""

# Test 1: Register
echo "📝 Test 1: REGISTER user"
REGISTER=$(curl -s -X POST http://localhost:4200/api/auth/register \
-H "Content-Type: application/json" \
-d '{"email":"test@example.com","password":"Test123456","name":"Test User"}' \
-c /tmp/cookies1.txt)

echo "$REGISTER" | jq .

# Test 2: Login
echo -e "\n🔐 Test 2: LOGIN"
LOGIN=$(curl -s -X POST http://localhost:4200/api/auth/login \
-H "Content-Type: application/json" \
-d '{"email":"test@example.com","password":"Test123456"}' \
-c /tmp/cookies2.txt -v 2>&1)

echo "$LOGIN" | grep -A 10 "HTTP/1.1" | head -15

# Test 3: Check /me with cookies
echo -e "\n👤 Test 3: /api/auth/me"
ME=$(curl -s http://localhost:4200/api/auth/me -b /tmp/cookies2.txt)
echo "$ME" | jq .

echo -e "\n✅ Auth flow completo!"
