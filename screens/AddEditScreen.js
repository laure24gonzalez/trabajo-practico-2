import { useState } from "react"
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from "react-native"
import { addTask, updateTask } from "../database/db_clean"

export default function AddEditScreen({ navigation, route }) {
  const task = route.params?.task
  const isEditing = !!task

  const [title, setTitle] = useState(task?.title || "")
  const [description, setDescription] = useState(task?.description || "")
  const [priority, setPriority] = useState(task?.priority || "Media")
  const [dueDate, setDueDate] = useState(task?.due_date || new Date().toISOString().split('T')[0])

  const validateForm = () => {
    if (!title.trim()) {
      Alert.alert("Error", "El título es obligatorio")
      return false
    }
    if (!priority) {
      Alert.alert("Error", "La prioridad es obligatoria")
      return false
    }
    if (!dueDate) {
      Alert.alert("Error", "La fecha de vencimiento es obligatoria")
      return false
    }
    
    // Validar formato de fecha YYYY-MM-DD
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/
    if (!dateRegex.test(dueDate)) {
      Alert.alert("Error", "La fecha debe tener el formato YYYY-MM-DD")
      return false
    }
    
    // Validar que la fecha sea válida
    const date = new Date(dueDate)
    if (isNaN(date.getTime())) {
      Alert.alert("Error", "La fecha ingresada no es válida")
      return false
    }
    
    return true
  }

  const handleSave = async () => {
    if (!validateForm()) return

    try {
      if (isEditing) {
        await updateTask(
          task.id, 
          title.trim(), 
          description.trim(), 
          priority,
          dueDate,
          task.completed
        )
        Alert.alert("Éxito", "Tarea actualizada correctamente")
      } else {
        await addTask(
          title.trim(),
          description.trim(),
          priority,
          dueDate
        )
        Alert.alert("Éxito", "Tarea agregada correctamente")
      }
      navigation.goBack()
    } catch (error) {
      Alert.alert("Error", "No se pudo guardar la tarea")
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.form}>
          <Text style={styles.label}>Título *</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Ej: Completar informe"
            placeholderTextColor="#9ca3af"
          />

          <Text style={styles.label}>Descripción</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Describe los detalles de la tarea..."
            placeholderTextColor="#9ca3af"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          <Text style={styles.label}>Prioridad *</Text>
          <View style={styles.priorityContainer}>
            {["Alta", "Media", "Baja"].map((p) => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.priorityButton,
                  priority === p && styles.priorityButtonSelected,
                  { backgroundColor: p === "Alta" ? "#fee2e2" : p === "Media" ? "#fef3c7" : "#dcfce7" }
                ]}
                onPress={() => setPriority(p)}
              >
                <Text
                  style={[
                    styles.priorityButtonText,
                    priority === p && styles.priorityButtonTextSelected,
                    { color: p === "Alta" ? "#ef4444" : p === "Media" ? "#f59e0b" : "#10b981" }
                  ]}
                >
                  {p}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Fecha de vencimiento *</Text>
          <TextInput
            style={styles.input}
            value={dueDate}
            onChangeText={setDueDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#9ca3af"
          />

          <TouchableOpacity style={styles.button} onPress={handleSave}>
            <Text style={styles.buttonText}>{isEditing ? "Actualizar" : "Guardar"}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f4f6",
  },
  scrollContent: {
    flexGrow: 1,
  },
  form: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#313131ff",
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: "#000000ff",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  priorityContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  priorityButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  priorityButtonSelected: {
    borderWidth: 2,
  },
  priorityButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  priorityButtonTextSelected: {
    fontWeight: "bold",
  },
  button: {
    backgroundColor: "#000000ff",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 24,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  cancelButton: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  cancelButtonText: {
    color: "#383838ff",
    fontSize: 18,
    fontWeight: "600",
  },
})