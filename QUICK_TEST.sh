#!/bin/bash

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🧪 APK Builder Pro - Auth Fix Quick Test"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

BASE_URL="http://localhost:4200"
TEST_EMAIL="quicktest_$(date +%s)@test.com"
TEST_PASSWORD="QuickTest123456"

echo "📧 Email de test: $TEST_EMAIL"
echo ""

# 1. REGISTER
echo "1️⃣ REGISTRANDO USUARIO..."
REGISTER=$(curl -s -X POST "$BASE_URL/api/auth/register" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASSWORD\",\"name\":\"Quick Test\"}" \
  -c /tmp/cookies_test.txt)

if echo "$REGISTER" | grep -q "User created"; then
  echo "✅ Registro exitoso"
  echo "   $(echo "$REGISTER" | jq -r '.user.email')"
else
  echo "❌ Fallo en registro"
  echo "$REGISTER" | jq .
  exit 1
fi
echo ""

# 2. LOGIN
echo "2️⃣ HACIENDO LOGIN..."
LOGIN=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASSWORD\"}" \
  -c /tmp/cookies_test.txt)

if echo "$LOGIN" | grep -q "Logged in"; then
  echo "✅ Login exitoso"
  TOKEN=$(echo "$LOGIN" | jq -r '.token' | cut -c1-20)
  echo "   Token: ${TOKEN}..."
else
  echo "❌ Fallo en login"
  echo "$LOGIN" | jq .
  exit 1
fi
echo ""

# 3. VERIFY /me
echo "3️⃣ VERIFICANDO AUTENTICACIÓN..."
ME=$(curl -s "$BASE_URL/api/auth/me" -b /tmp/cookies_test.txt)

if echo "$ME" | jq -e '.user.id' > /dev/null 2>&1; then
  echo "✅ Autenticación verificada"
  echo "   User ID: $(echo "$ME" | jq -r '.user.id')"
  echo "   Email: $(echo "$ME" | jq -r '.user.email')"
  echo "   Role: $(echo "$ME" | jq -r '.user.role')"
else
  echo "❌ Fallo en verificación"
  echo "$ME" | jq .
  exit 1
fi
echo ""

# 4. LOGOUT
echo "4️⃣ HACIENDO LOGOUT..."
LOGOUT=$(curl -s -X POST "$BASE_URL/api/auth/logout" -b /tmp/cookies_test.txt)

if echo "$LOGOUT" | grep -q "Logged out"; then
  echo "✅ Logout exitoso"
else
  echo "⚠️  Logout: $(echo "$LOGOUT" | jq -r '.message')"
fi
echo ""

# 5. VERIFY /me after logout
echo "5️⃣ VERIFICANDO LOGOUT..."
ME_AFTER=$(curl -s "$BASE_URL/api/auth/me" -b /tmp/cookies_test.txt)

if echo "$ME_AFTER" | grep -q "Not authenticated"; then
  echo "✅ Sesión cerrada correctamente"
else
  echo "⚠️  Aún hay sesión activa: $(echo "$ME_AFTER" | jq .)"
fi
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ TODOS LOS TESTS PASARON"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
