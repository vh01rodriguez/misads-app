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
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";

export default function HomeScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const stats = useQuery({
    queryKey: ["stats"],
    queryFn: async () => {
      const res = await api.stats.$get();
      return res.json();
    },
    refetchInterval: 60000,
  });

  const handleLogout = async () => {
    await api.auth.logout.$post({});
    queryClient.clear();
    router.replace("/(auth)/login");
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Bienvenido</Text>
            <Text style={styles.date}>
              {new Date().toLocaleDateString("es-MX")}
            </Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Salir</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        {stats.isLoading ? (
          <ActivityIndicator size="large" style={{ marginTop: 40 }} />
        ) : (
          <>
            <View style={styles.statsContainer}>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Ganancias totales</Text>
                <Text style={styles.statValue}>
                  ${stats.data?.totalEarnings || 0}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Clicks hoy</Text>
                <Text style={styles.statValue}>
                  {stats.data?.clicksToday || 0}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>Esta semana</Text>
                <Text style={styles.statValue}>
                  ${stats.data?.earningsWeek || 0}
                </Text>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsContainer}>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => router.push("/(app)/ads")}
              >
                <Text style={styles.actionBtnText}>Ver Anuncios</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => router.push("/(app)/dashboard")}
              >
                <Text style={styles.actionBtnText}>Mi Dashboard</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => router.push("/(app)/withdraw")}
              >
                <Text style={styles.actionBtnText}>Retirar Dinero</Text>
              </TouchableOpacity>
            </View>

            {/* Info */}
            <View style={styles.infoBox}>
              <Text style={styles.infoTitle}>¿Cómo funciona?</Text>
              <Text style={styles.infoText}>
                • Ver anuncios y hacer clicks en ellos{"\n"}
                • Gana dinero con cada click{"\n"}
                • Retira cada semana (mínimo $5){"\n"}
                • Sin límite de clicks diarios
              </Text>
            </View>
          </>
        )}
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
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  greeting: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  date: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  logoutBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#f0f0f0",
    borderRadius: 6,
  },
  logoutText: {
    fontSize: 12,
    color: "#333",
  },
  statsContainer: {
    padding: 16,
    gap: 12,
  },
  statCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#1a73e8",
  },
  statLabel: {
    fontSize: 12,
    color: "#999",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  actionsContainer: {
    padding: 16,
    gap: 12,
  },
  actionBtn: {
    backgroundColor: "#1a73e8",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  actionBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  infoBox: {
    margin: 16,
    padding: 16,
    backgroundColor: "#e3f2fd",
    borderRadius: 8,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1a73e8",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 13,
    color: "#1a73e8",
    lineHeight: 20,
  },
});
