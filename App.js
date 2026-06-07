import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
} from "react-native";

import { supabase } from "./src/config/supabase";
import { detectFraud } from "./src/utils/e14Auditor";

export default function App() {
  const [tables, setTables] = useState([]);
  const [forms, setForms] = useState([]);
  const [frauds, setFrauds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);

    const { data: tablesData, error: tablesError } =
      await supabase
        .from("polling_tables")
        .select("*");

    const { data: formsData, error: formsError } =
      await supabase
        .from("e14_forms")
        .select("*");

    if (tablesError) {
      console.log("Error cargando mesas:", tablesError);
    }

    if (formsError) {
      console.log("Error cargando formularios:", formsError);
    }

    setTables(tablesData || []);
    setForms(formsData || []);

    setLoading(false);
  };

  const runAudit = () => {
    const results = detectFraud(forms, tables);

    console.log(
      "Fraudes encontrados:",
      results
    );

    setFrauds(results);
  };

  const renderTable = ({ item }) => {
    const form = forms.find(
      (f) => f.table_id === item.table_number
    );

    if (!form) return null;

    const totalVotes =
      form.candidate_a_votes +
      form.candidate_b_votes +
      form.blank_votes +
      form.null_votes;

    const fraud =
      totalVotes > item.registered_voters;

    return (
      <View style={[styles.card, fraud ? styles.cardFraud : styles.cardClean]}>
        <View style={styles.cardHeader}>
          <Text style={styles.tableNumber}>
            NODE_MTZ_#{item.table_number}
          </Text>

          <View
            style={[
              styles.badge,
              fraud
                ? styles.badgeFraud
                : styles.badgeOk,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                fraud
                  ? styles.textFraud
                  : styles.textOk,
              ]}
            >
              {fraud
                ? "CORRUPTED"
                : "INTEGRAL"}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.row}>
          <Text style={styles.label}>
            VOTES FOUND  :
          </Text>

          <Text style={styles.value}>
            {totalVotes}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>
            CENSUS LIMIT :
          </Text>

          <Text style={styles.value}>
            {item.registered_voters}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          styles.center,
        ]}
      >
        <ActivityIndicator
          size="large"
          color="#FFB300"
        />
        <Text style={styles.loadingText}>SCANNING ELECTORAL MESH...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#121416"
      />

      <Text style={styles.title}>
        E14 // FORENSIC_ENGINE v1.0
      </Text>

      <Text style={styles.subtitle}>
        SENA_SECURITY_CHAIN_AUDIT
      </Text>

      <FlatList
        data={tables}
        renderItem={renderTable}
        keyExtractor={(item) =>
          item.table_number.toString()
        }
        contentContainerStyle={{
          paddingBottom: 40,
        }}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          <>
            <TouchableOpacity
              style={styles.button}
              onPress={runAudit}
              activeOpacity={0.85}
            >
              <Text
                style={styles.buttonText}
              >
                RUN NETWORK AUDIT CHAIN
              </Text>
            </TouchableOpacity>

            {frauds.length > 0 && (
              <View
                style={
                  styles.auditContainer
                }
              >
                <Text
                  style={styles.auditTitle}
                >
                  🚨 CRITICAL THREAT RECAP
                </Text>

                {frauds.map(
                  (fraud, index) => (
                    <View
                      key={index}
                      style={
                        styles.auditRow
                      }
                    >
                      <Text
                        style={
                          styles.auditTableText
                        }
                      >
                        BREACH IN NODE #{fraud.table || fraud.table_number}
                      </Text>

                      <View
                        style={
                          styles.auditDetails
                        }
                      >
                        <Text
                          style={
                            styles.auditSubtext
                          }
                        >
                          Logged: {fraud.totalVotes} | Limit: {fraud.registered}
                        </Text>

                        <Text
                          style={
                            styles.excessText
                          }
                        >
                          OVERFLOW: +{fraud.excess} VOTES
                        </Text>
                      </View>
                    </View>
                  )
                )}
              </View>
            )}
          </>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121416", // Fondo gris grafito industrial muy oscuro
    paddingTop: 60,
    paddingHorizontal: 20,
  },

  center: {
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    color: "#FFB300", // Color Ámbar / Fósforo de terminal retro-militar
    fontSize: 22,
    fontFamily: "monospace",
    fontWeight: "bold",
    letterSpacing: 1.2,
    textAlign: "left",
  },

  subtitle: {
    color: "#5A626A", // Gris atenuado para subtextos de comando
    fontSize: 12,
    fontFamily: "monospace",
    textAlign: "left",
    marginBottom: 25,
    marginTop: 4,
  },

  card: {
    backgroundColor: "#1E2225", // Color carbón estructurado para las tarjetas
    borderRadius: 4, // Bordes ligeramente menos redondeados, look industrial
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },

  cardClean: {
    borderColor: "#343A40", // Bordes discretos para los nodos limpios
  },

  cardFraud: {
    borderColor: "#E63946", // Borde Carmesí de alta prioridad para anomalías
    backgroundColor: "#251B20", // Tinte rojizo muy sutil de fondo
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  tableNumber: {
    color: "#E9ECEF", // Texto claro limpio
    fontFamily: "monospace",
    fontSize: 14,
    fontWeight: "bold",
  },

  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 2,
    borderWidth: 1,
  },

  badgeOk: {
    backgroundColor: "transparent",
    borderColor: "#FFB300",
  },

  badgeFraud: {
    backgroundColor: "rgba(230, 57, 70, 0.15)",
    borderColor: "#E63946",
  },

  badgeText: {
    fontSize: 10,
    fontFamily: "monospace",
    fontWeight: "bold",
  },

  textOk: {
    color: "#FFB300",
  },

  textFraud: {
    color: "#E63946",
  },

  divider: {
    height: 1,
    backgroundColor: "#2D3238", // Divisor interno sutil
    marginBottom: 12,
  },

  row: {
    flexDirection: "row",
    marginBottom: 6,
  },

  label: {
    color: "#6C757D", // Etiquetas grises tipo radar
    fontFamily: "monospace",
    fontSize: 12,
    width: 120,
  },

  value: {
    color: "#E9ECEF",
    fontFamily: "monospace",
    fontSize: 12,
    fontWeight: "bold",
  },

  button: {
    backgroundColor: "#FFB300", // Botón sólido color Ámbar
    borderRadius: 4,
    padding: 16,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 25,
  },

  buttonText: {
    color: "#121416", // Texto oscuro de alta visibilidad sobre el botón ámbar
    fontSize: 14,
    fontFamily: "monospace",
    fontWeight: "bold",
  },

  auditContainer: {
    backgroundColor: "#1A1315", // Contenedor de reportes con fondo de advertencia oscuro
    borderWidth: 1,
    borderColor: "#E63946",
    borderRadius: 4,
    padding: 16,
    marginBottom: 40,
  },

  auditTitle: {
    color: "#E63946",
    fontSize: 14,
    fontFamily: "monospace",
    fontWeight: "bold",
    marginBottom: 16,
  },

  auditRow: {
    backgroundColor: "#221A1C",
    padding: 12,
    borderRadius: 3,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: "#E63946",
  },

  auditTableText: {
    color: "#E9ECEF",
    fontSize: 12,
    fontFamily: "monospace",
    fontWeight: "bold",
    marginBottom: 2,
  },

  auditDetails: {
    flexDirection: "column",
  },

  auditSubtext: {
    color: "#6C757D",
    fontFamily: "monospace",
    fontSize: 11,
  },

  excessText: {
    color: "#E63946",
    fontSize: 11,
    fontFamily: "monospace",
    fontWeight: "bold",
    marginTop: 2,
  },
  
  loadingText: {
    color: "#FFB300",
    fontFamily: "monospace",
    fontSize: 12,
    marginTop: 15,
    textAlign: "center",
  },
});