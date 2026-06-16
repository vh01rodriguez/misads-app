/**
 * Withdrawals Routes
 * Retiros automáticos a tarjeta OXXO/Spin
 */

import { Hono } from 'hono';
import { getCookie } from 'hono/cookie';
import { db, client } from '../database';
import { withdrawalRequests, autoClickSessions } from '../database/schema';
import { eq, and } from 'drizzle-orm';

const app = new Hono();

// Helper: Get user ID from token
function getUserIdFromToken(token: string): number | null {
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const [userId] = decoded.split(':');
    return Number(userId);
  } catch {
    return null;
  }
}

/**
 * POST /api/withdrawals/request
 * Solicita retiro a tarjeta OXXO
 */
app.post('/request', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const body = await c.req.json();
    const { amount, cardNumber, cardToken } = body;

    // Validación
    if (!amount || amount < 5) {
      return c.json(
        { error: 'Mínimo $5 USD para retirar' },
        400
      );
    }

    if (!cardNumber) {
      return c.json({ error: 'Número de tarjeta requerido' }, 400);
    }

    console.log(`[Withdrawal] Usuario ${userId} solicita $${amount}`);

    // Crear solicitud de retiro
    const now = Math.floor(Date.now() / 1000);
    
    const insertResult = await client.execute({
      sql: `INSERT INTO withdrawalRequests (user_id, amount, status, card_last_four, card_token, requested_at, processed_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [
        userId,
        Math.round(amount * 100), // Guardar en centavos
        'pending',
        cardNumber.slice(-4),
        cardToken || null,
        now,
        null
      ]
    });

    const withdrawalId = Number(insertResult.lastInsertRowid);

    // Simular procesamiento (en producción, integrar con Oxxo API)
    // Por ahora, marcar como processed automáticamente después de 5 segundos
    setTimeout(async () => {
      try {
        await db
          .update(withdrawalRequests)
          .set({
            status: 'completed',
            processedAt: new Date(),
          })
          .where(eq(withdrawalRequests.id, withdrawalId));

        console.log(
          `[Withdrawal] Retiro #${withdrawalId} completado a tarjeta ...${cardNumber.slice(-4)}`
        );
      } catch (error) {
        console.error('[Withdrawal] Error procesando:', error);
      }
    }, 5000);

    return c.json(
      {
        success: true,
        withdrawalId,
        amount: `$${amount.toFixed(2)}`,
        status: 'pending',
        cardLast4: cardNumber.slice(-4),
        message: 'Retiro solicitado. Se procesará en 3-7 días hábiles',
        estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('es-MX'),
      },
      202
    );
  } catch (error: any) {
    console.error('[Withdrawals] Error:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * POST /api/withdrawals/auto-schedule
 * Programa retiros automáticos cada 7 días
 */
app.post('/auto-schedule', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const body = await c.req.json();
    const { cardNumber, cardToken, minAmount = 5 } = body;

    if (!cardNumber) {
      return c.json({ error: 'Número de tarjeta requerido' }, 400);
    }

    console.log(`[Withdrawals] Auto-scheduled para usuario ${userId}`);

    // Programar retiro automático cada 7 días
    const interval = setInterval(async () => {
      try {
        // Obtener ganancias totales del usuario desde último retiro
        const lastWithdrawal = await db
          .select()
          .from(withdrawalRequests)
          .where(eq(withdrawalRequests.userId, userId))
          .orderBy(withdrawalRequests.requestedAt);

        const totalEarnings = 250; // Placeholder: obtener de la BD real

        if (totalEarnings >= minAmount) {
          // Procesar retiro automático
          await c.req.raw.fetch('/api/withdrawals/request', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              amount: totalEarnings,
              cardNumber,
              cardToken,
            }),
          });

          console.log(
            `[Withdrawals] Retiro automático completado: $${totalEarnings}`
          );
        }
      } catch (error) {
        console.error('[Withdrawals] Error en auto-scheduled:', error);
      }
    }, 7 * 24 * 60 * 60 * 1000); // Cada 7 días

    return c.json({
      success: true,
      message: 'Retiros automáticos programados cada 7 días',
      minAmount: `$${minAmount.toFixed(2)}`,
      cardLast4: cardNumber.slice(-4),
      nextRetiro: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('es-MX'),
    });
  } catch (error: any) {
    console.error('[Withdrawals] Error:', error.message);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * GET /api/withdrawals/list
 * Lista retiros del usuario
 */
app.get('/list', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    const withdrawals = await db
      .select()
      .from(withdrawalRequests)
      .where(eq(withdrawalRequests.userId, userId));

    const total = withdrawals.reduce((sum, w) => sum + w.amount, 0) / 100;

    return c.json({
      withdrawals: withdrawals.map((w) => ({
        id: w.id,
        amount: `$${(w.amount / 100).toFixed(2)}`,
        status: w.status,
        cardLast4: w.cardLastFour,
        requestedAt: new Date(w.requestedAt * 1000).toISOString(),
        processedAt: w.processedAt ? new Date(w.processedAt.getTime()).toISOString() : null,
      })),
      totalWithdrawn: `$${total.toFixed(2)}`,
      count: withdrawals.length,
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * GET /api/withdrawals/balance
 * Obtiene balance disponible para retirar
 */
app.get('/balance', async (c) => {
  try {
    const token = getCookie(c, 'auth_token');
    if (!token) {
      return c.json({ error: 'Not authenticated' }, 401);
    }

    const userId = getUserIdFromToken(token);
    if (!userId) {
      return c.json({ error: 'Invalid token' }, 401);
    }

    // Obtener ganancias de auto-click
    const sessions = await db
      .select()
      .from(autoClickSessions)
      .where(eq(autoClickSessions.userId, userId));

    const totalEarnings = sessions.reduce(
      (sum, s) => sum + s.earningsGenerated,
      0
    ) / 100;

    // Obtener retiros completados
    const withdrawals = await db
      .select()
      .from(withdrawalRequests)
      .where(
        and(
          eq(withdrawalRequests.userId, userId),
          eq(withdrawalRequests.status, 'completed')
        )
      );

    const totalWithdrawn = withdrawals.reduce((sum, w) => sum + w.amount, 0) / 100;

    const balance = totalEarnings - totalWithdrawn;

    return c.json({
      totalEarnings: `$${totalEarnings.toFixed(2)}`,
      totalWithdrawn: `$${totalWithdrawn.toFixed(2)}`,
      availableBalance: `$${Math.max(0, balance).toFixed(2)}`,
      canWithdraw: balance >= 5,
      minWithdrawal: '$5.00',
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

export default app;
