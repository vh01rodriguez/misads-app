import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";

export default function WithdrawScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("bank");
  const [success, setSuccess] = useState(false);

  const balance = useQuery({
    queryKey: ["balance"],
    queryFn: async () => {
      const res = await api.balance.$get();
      return res.json();
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: async () => {
      const res = await api.withdraw.$post({
        json: {
          amount: parseFloat(amount),
          method,
        },
      });
      return res.json();
    },
    onSuccess: () => {
      setSuccess(true);
      setAmount("");
      queryClient.invalidateQueries({ queryKey: ["balance"] });
      setTimeout(() => setSuccess(false), 3000);
    },
  });

  const handleWithdraw = () => {
    if (!amount || parseFloat(amount) < 5) {
      alert("El mínimo es $5");
      return;
    }
    if (parseFloat(amount) > (balance.data?.available || 0)) {
      alert("Fondos insuficientes");
      return;
    }
    withdrawMutation.mutate();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backBtn}>← Atrás</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Retirar Dinero</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.content}>
          {/* Balance Card */}
          {balance.isLoading ? (
            <ActivityIndicator />
          ) : (
            <>
              <View style={styles.balanceCard}>
                <Text style={styles.balanceLabel}>Saldo Disponible</Text>
                <Text style={styles.balanceValue}>
                  ${balance.data?.available || 0}
                </Text>
              </View>

              {success && (
                <View style={styles.successBox}>
                  <Text style={styles.successText}>
                    ✓ Retiro solicitado exitosamente
                  </Text>
                </View>
              )}

              {/* Withdraw Form */}
              <View style={styles.form}>
                <View>
                  <Text style={styles.label}>Cantidad a retirar</Text>
                  <View style={styles.inputGroup}>
                    <Text style={styles.currencySign}>$</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="0.00"
                      value={amount}
                      onChangeText={setAmount}
                      keyboardType="decimal-pad"
                    />
                  </View>
                  <Text style={styles.hint}>Mínimo: $5</Text>
                </View>

                <View>
                  <Text style={styles.label}>Método de pago</Text>
                  <View style={styles.methodGroup}>
                    {["bank", "transfer", "card"].map((m) => (
                      <TouchableOpacity
                        key={m}
                        style={[
                          styles.methodBtn,
                          method === m && styles.methodBtnActive,
                        ]}
                        onPress={() => setMethod(m)}
                      >
                        <Text
                          style={[
                            styles.methodText,
                            method === m && styles.methodTextActive,
                          ]}
                        >
                          {m === "bank"
                            ? "Transferencia Bancaria"
                            : m === "transfer"
                              ? "CLABE"
                              : "Tarjeta"}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.withdrawBtn}
                  onPress={handleWithdraw}
                  disabled={
                    withdrawMutation.isPending ||
                    !amount ||
                    balance.isLoading
                  }
                >
                  {withdrawMutation.isPending ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.withdrawBtnText}>Retirar Ahora</Text>
                  )}
                </TouchableOpacity>

                {/* Info Box */}
                <View style={styles.infoBox}>
                  <Text style={styles.infoTitle}>Información</Text>
                  <Text style={styles.infoText}>
                    • Los retiros se procesan cada semana{"\n"}
                    • Tiempo: 1-3 días hábiles{"\n"}
                    • Sin comisión por retiro{"\n"}
                    • Mínimo $5, máximo sin límite
                  </Text>
                </View>
              </View>
            </>
          )}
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
  balanceCard: {
    backgroundColor: "#27ae60",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 20,
  },
  balanceLabel: {
    fontSize: 13,
    color: "#e8f5e9",
    marginBottom: 8,
  },
  balanceValue: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
  },
  successBox: {
    backgroundColor: "#c8e6c9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  successText: {
    color: "#2e7d32",
    textAlign: "center",
    fontWeight: "500",
  },
  form: {
    gap: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  inputGroup: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    overflow: "hidden",
  },
  currencySign: {
    paddingHorizontal: 12,
    fontSize: 16,
    fontWeight: "bold",
    color: "#666",
  },
  input: {
    flex: 1,
    padding: 12,
    fontSize: 16,
  },
  hint: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  methodGroup: {
    gap: 8,
  },
  methodBtn: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  methodBtnActive: {
    backgroundColor: "#1a73e8",
    borderColor: "#1a73e8",
  },
  methodText: {
    color: "#333",
    fontSize: 14,
  },
  methodTextActive: {
    color: "#fff",
    fontWeight: "bold",
  },
  withdrawBtn: {
    backgroundColor: "#27ae60",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  withdrawBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  infoBox: {
    backgroundColor: "#e3f2fd",
    padding: 16,
    borderRadius: 8,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#1a73e8",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: "#1a73e8",
    lineHeight: 18,
  },
});
