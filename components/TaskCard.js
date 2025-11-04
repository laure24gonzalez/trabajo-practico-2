import { View, Text, StyleSheet, TouchableOpacity } from "react-native"

export default function TaskCard({ task, onEdit, onDelete, onToggleComplete }) {
  const priorityColors = {
    alta: "#ef4444",
    media: "#f59e0b",
    baja: "#10b981",
  }

  return (
    <View style={[styles.card, task.completed && styles.cardCompleted]}>
      <TouchableOpacity 
        style={[styles.checkbox, task.completed && styles.checkboxChecked]}
        onPress={onToggleComplete}
      >
        <Text style={styles.checkmark}>{task.completed ? "✓" : ""}</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <TouchableOpacity onPress={onEdit} activeOpacity={0.7}>
          <Text style={[styles.title, task.completed && styles.titleCompleted]}>
            {task.title}
          </Text>
          {task.description ? (
            <Text style={[styles.description, task.completed && styles.textCompleted]} numberOfLines={2}>
              {task.description}
            </Text>
          ) : null}
          <View style={styles.details}>
            {task.due_date ? (
              <Text style={[styles.date, task.completed && styles.textCompleted]}>
                Fecha: {new Date(task.due_date).toLocaleDateString()}
              </Text>
            ) : null}
            <View style={[styles.priority, { backgroundColor: priorityColors[task.priority.toLowerCase()] }] }>
              <Text style={styles.priorityText}>{task.priority}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.deleteButton}
        onPress={onDelete}
        activeOpacity={0.7}
      >
        <Text style={styles.deleteButtonText}>×</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#191919ff",
    borderRadius: 16,
    padding: 16,
    width: "100%",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    flexDirection: "row",
    alignItems: "center",
  },
  cardCompleted: {
    backgroundColor: "#171717ff",
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#ffffffff",
    marginRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: "#000000ff",
    borderColor: "#000000ff",
  },
  checkmark: {
    color: "#ffffffff",
    fontSize: 14,
    fontWeight: "bold",
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffffff",
    marginBottom: 4,
  },
  titleCompleted: {
    textDecorationLine: "line-through",
    color: "#9ca3af",
  },
  description: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 8,
  },
  textCompleted: {
    color: "#9ca3af",
  },
  details: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  date: {
    fontSize: 12,
    color: "#6b7280",
  },
  priority: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  priorityText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#fecaca",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
    elevation: 2,
    shadowColor: "#ef4444",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  deleteButtonText: {
    color: "#dc2626",
    fontSize: 24,
    fontWeight: "600",
    lineHeight: 24,
    textAlign: "center",
  },
})
