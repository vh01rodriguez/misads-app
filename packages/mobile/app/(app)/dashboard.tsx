import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";

export default function DashboardScreen() {
  const router = useRouter();

  const stats = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const res = await api.dashboard.$get();
      return res.json();
    },
    refetchInterval: 30000,
  });

  if (stats.isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" style={{ marginTop: 40 }} />
      </SafeAreaView>
    );
  }

  const data = stats.data || {};

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backBtn}>← Atrás</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Dashboard</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.content}>
          {/* Main Stats */}
          <View style={styles.mainStats}>
            <View style={styles.mainCard}>
              <Text style={styles.mainLabel}>Ganancias Totales</Text>
              <Text style={styles.mainValue}>${data.totalEarnings || 0}</Text>
            </View>
            <View style={styles.mainCard}>
              <Text style={styles.mainLabel}>Clicks Totales</Text>
              <Text style={styles.mainValue}>{data.totalClicks || 0}</Text>
            </View>
          </View>

          {/* Period Stats */}
          <Text style={styles.sectionTitle}>Estadísticas por Período</Text>
          <View style={styles.periodCards}>
            <View style={styles.periodCard}>
              <Text style={styles.periodLabel}>Hoy (24h)</Text>
              <Text style={styles.periodValue}>${data.earnings24h || 0}</Text>
              <Text style={styles.periodDetail}>{data.clicks24h || 0} clicks</Text>
            </View>
            <View style={styles.periodCard}>
              <Text style={styles.periodLabel}>Esta Semana</Text>
              <Text style={styles.periodValue}>${data.earningsWeek || 0}</Text>
              <Text style={styles.periodDetail}>{data.clicksWeek || 0} clicks</Text>
            </View>
            <View style={styles.periodCard}>
              <Text style={styles.periodLabel}>Este Mes</Text>
              <Text style={styles.periodValue}>${data.earningsMonth || 0}</Text>
              <Text style={styles.periodDetail}>{data.clicksMonth || 0} clicks</Text>
            </View>
          </View>

          {/* Peak Hours */}
          {data.peakHours && (
            <>
              <Text style={styles.sectionTitle}>Horas Pico</Text>
              <View style={styles.peakHours}>
                <Text style={styles.peakText}>
                  Más clicks entre {data.peakHours.start}:00 y {data.peakHours.end}:00
                </Text>
              </View>
            </>
          )}

          {/* Tips */}
          <View style={styles.tipsBox}>
            <Text style={styles.tipsTitle}>💡 Consejos</Text>
            <Text style={styles.tipsText}>
              • Haz click en todos los anuncios disponibles{"\n"}
              • Accede durante las horas pico para más anuncios{"\n"}
              • Retira tus ganancias semanalmente{"\n"}
              • Sin límite de clicks, ¡gana cuanto quieras!
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backBtn: {
    fontSize: 16,
    color: "#1a73e8",
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  content: {
    padding: 16,
  },
  mainStats: {
    gap: 12,
    marginBottom: 24,
  },
  mainCard: {
    backgroundColor: "#1a73e8",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
  },
  mainLabel: {
    fontSize: 13,
    color: "#e3f2fd",
    marginBottom: 8,
  },
  mainValue: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 12,
    marginTop: 8,
  },
  periodCards: {
    gap: 12,
    marginBottom: 24,
  },
  periodCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#27ae60",
  },
  periodLabel: {
    fontSize: 12,
    color: "#999",
    marginBottom: 4,
  },
  periodValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#27ae60",
    marginBottom: 4,
  },
  periodDetail: {
    fontSize: 12,
    color: "#666",
  },
  peakHours: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#ff9800",
    marginBottom: 24,
  },
  peakText: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
  },
  tipsBox: {
    backgroundColor: "#fff3e0",
    padding: 16,
    borderRadius: 8,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#ff9800",
    marginBottom: 8,
  },
  tipsText: {
    fontSize: 13,
    color: "#e65100",
    lineHeight: 20,
  },
});
