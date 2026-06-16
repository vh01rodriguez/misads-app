import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  SafeAreaView,
  FlatList,
} from "react-native";
import { useRouter } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";

export default function AdsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const ads = useQuery({
    queryKey: ["ads"],
    queryFn: async () => {
      const res = await api.ads.$get();
      return res.json();
    },
  });

  const clickMutation = useMutation({
    mutationFn: async (adId: string) => {
      const res = await api.ads[":id"].click.$post({
        param: { id: adId },
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      queryClient.invalidateQueries({ queryKey: ["ads"] });
    },
  });

  if (ads.isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" style={{ marginTop: 40 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Atrás</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Anuncios Disponibles</Text>
        <View style={{ width: 40 }} />
      </View>

      {ads.data?.ads && ads.data.ads.length > 0 ? (
        <FlatList
          data={ads.data.ads}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.adCard}>
              <Text style={styles.adTitle}>{item.title}</Text>
              <Text style={styles.adDesc}>{item.description}</Text>
              <View style={styles.adFooter}>
                <Text style={styles.reward}>+${item.reward}</Text>
                <TouchableOpacity
                  style={styles.clickBtn}
                  onPress={() => clickMutation.mutate(item.id)}
                  disabled={clickMutation.isPending}
                >
                  {clickMutation.isPending ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={styles.clickBtnText}>Hacer Click</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={styles.listContent}
          scrollEnabled={true}
        />
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No hay anuncios disponibles</Text>
        </View>
      )}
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
  listContent: {
    padding: 16,
    gap: 12,
  },
  adCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#eee",
  },
  adTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  adDesc: {
    fontSize: 13,
    color: "#666",
    lineHeight: 18,
    marginBottom: 12,
  },
  adFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  reward: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#27ae60",
  },
  clickBtn: {
    backgroundColor: "#1a73e8",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
  },
  clickBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
  },
});
