import { useEffect, useState } from "react"
import { NavigationContainer } from "@react-navigation/native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import HomeScreen from "./screens/HomeScreen"
import AddEditScreen from "./screens/AddEditScreen"
import { initDatabase } from "./database/db_clean"
import { View, Text, ActivityIndicator, StyleSheet, TouchableOpacity, Alert } from "react-native"

const Stack = createNativeStackNavigator()

export default function App() {
  const [initStatus, setInitStatus] = useState("starting") // starting | ok | error
  const [initError, setInitError] = useState(null)

  useEffect(() => {
    let mounted = true
    let retryCount = 0
    const maxRetries = 3
    const retryDelay = 1000 // 1 second

    const initializeDb = async () => {
      try {
        console.log("App: DB init attempt", retryCount + 1)
        await initDatabase()
        console.log("App: DB init successful")
        if (mounted) {
          setInitStatus("ok")
          setInitError(null)
        }
      } catch (err) {
        console.error("App: DB init error:", err)
        const shouldRetry = retryCount < maxRetries
        if (mounted) {
          if (shouldRetry) {
            console.log("App: Retrying DB init in", retryDelay, "ms")
            retryCount++
            setTimeout(initializeDb, retryDelay)
          } else {
            console.error("App: Max retries reached, giving up")
            setInitError(String(err))
            setInitStatus("error")
          }
        }
      }
    }

    initializeDb()

    return () => {
      mounted = false
    }
  }, [])

  const handleRetry = async () => {
    setInitStatus("starting")
    setInitError(null)
    try {
      await initDatabase()
      setInitStatus("ok")
    } catch (err) {
      console.error("Retry DB init error:", err)
      setInitError(String(err))
      setInitStatus("error")
      Alert.alert("Error", String(err))
    }
  }

  if (initStatus === "starting") {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#000" />
        <Text style={styles.msg}>Inicializando base de datos...</Text>
      </View>
    )
  }

  if (initStatus === "error") {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>Error inicializando la aplicación</Text>
        <Text style={styles.errorText}>{initError}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
          <Text style={styles.retryText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    )
  }
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: "#000000ff",
          },
          headerTintColor: "#ffffffff",
          headerTitleStyle: {
            fontWeight: "bold",
          },
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: "tareas" }} />
        <Stack.Screen
          name="AddEdit"
          component={AddEditScreen}
          options={({ route }) => ({
            title: route.params?.task ? "Editar Tarea" : "Agregar Tarea",
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  )
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f3f4f6",
  },
  msg: {
    marginTop: 12,
    fontSize: 16,
    color: "#333",
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#b91c1c",
    marginBottom: 8,
    textAlign: "center",
  },
  errorText: {
    color: "#333",
    textAlign: "center",
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: "#111827",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: "#fff",
    fontWeight: "600",
  },
})
