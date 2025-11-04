import { useEffect } from "react"
import { NavigationContainer } from "@react-navigation/native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { Platform, StyleSheet, View } from "react-native"
import HomeScreen from "./screens/HomeScreen"
import AddEditScreen from "./screens/AddEditScreen"
import { initDatabase } from "./database/db_clean"

const Stack = createNativeStackNavigator()

export default function App() {
  useEffect(() => {
    initDatabase()
  }, [])

  return (
    <View style={styles.container}>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerStyle: {
              backgroundColor: "#000000ff",
            },
            headerTintColor: "#fff",
            headerTitleStyle: {
              fontWeight: "bold",
            },
            contentStyle: {
              backgroundColor: '#f3f4f6',
            },
          }}
        >
          <Stack.Screen 
            name="Home" 
            component={HomeScreen} 
            options={{ 
              title: "Tareas",
              headerTitleAlign: 'center',
            }} 
          />
          <Stack.Screen
            name="AddEdit"
            component={AddEditScreen}
            options={({ route }) => ({
              title: route.params?.task ? "Editar Tarea" : "Agregar Tarea",
              headerTitleAlign: 'center',
            })}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    height: Platform.OS === 'web' ? '100vh' : '100%',
    backgroundColor: '#f3f4f6',
  },
})