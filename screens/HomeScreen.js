import { useState, useEffect, useCallback } from "react"
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from "react-native"
import { useFocusEffect } from "@react-navigation/native"
import { initDatabase, getAllTasks, deleteTask, toggleTaskComplete } from "../database/db_clean"
import TaskCard from "../components/TaskCard"

export default function HomeScreen({ navigation }) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    
    ;(async () => {
      if (!mounted) return

      try {
        console.log('HomeScreen: ensuring database is initialized...')
        const dbConnection = await initDatabase()
        console.log('HomeScreen: database connection confirmed', !!dbConnection)
        
        if (mounted) {
          await loadTasks()
        }
      } catch (err) {
        console.error('HomeScreen: initDatabase error', err)
        if (mounted) {
          Alert.alert(
            'Error de Inicialización', 
            'No se pudo inicializar la base de datos. Por favor, reinicie la aplicación.\n\nDetalles: ' + String(err),
            [
              {
                text: 'Reintentar',
                onPress: () => mounted && loadTasks()
              }
            ]
          )
          setLoading(false)
        }
      }
    })()

    return () => {
      mounted = false
    }
  }, [])

  const loadTasks = async () => {
    setLoading(true)
    try {
      console.log('HomeScreen: loading tasks...')
      const data = await getAllTasks()
      console.log('HomeScreen: tasks loaded successfully', {
        count: data?.length || 0,
        hasData: !!data,
      })
      setTasks(data || [])
    } catch (err) {
      console.error('HomeScreen: getAllTasks error', err)
      Alert.alert(
        'Error de Carga', 
        'No se pudieron cargar las tareas. ¿Desea reintentar?',
        [
          {
            text: 'Reintentar',
            onPress: loadTasks
          },
          {
            text: 'Cancelar',
            style: 'cancel'
          }
        ]
      )
      setTasks([])
    } finally {
      setLoading(false)
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadTasks()
    }, []),
  )

  const handleDelete = (id, title) => {
    Alert.alert("Confirmar eliminación", `¿Estás seguro que quieres eliminar la tarea "${title}"?`, [
      {
        text: "Cancelar",
        style: "cancel",
      },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          await deleteTask(id)
          loadTasks()
        },
      },
    ])
  }

  const handleEdit = (task) => {
    navigation.navigate("AddEdit", { task })
  }

  const handleToggleComplete = async (id, completed) => {
    try {
      await toggleTaskComplete(id, !completed)
      loadTasks()
    } catch (error) {
      Alert.alert("Error", "No se pudo cambiar el estado de la tarea")
    }
  }

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#000000ff" />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {tasks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No hay tareas pendientes</Text>
          <Text style={styles.emptySubtext}>Presiona el botón + para agregar una nueva tarea</Text>
        </View>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onEdit={() => handleEdit(item)}
              onDelete={() => handleDelete(item.id, item.title)}
              onToggleComplete={() => handleToggleComplete(item.id, item.completed)}
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          scrollEnabled={true}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListFooterComponent={() => <View style={{ height: 80 }} />}
        />
      )}

      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => navigation.navigate("AddEdit")}
        activeOpacity={0.8}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#ffffffff",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: "#ffffffff",
    textAlign: "center",
  },
  listContent: {
    padding: 16,
    width: '100%',
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#000000ff",
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    transform: [{ scale: 1 }],
  },
  fabText: {
    fontSize: 28,
    color: "#fff",
    fontWeight: "600",
    lineHeight: 28,
    textAlign: "center",
  },
})