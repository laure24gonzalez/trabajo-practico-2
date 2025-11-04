// Clean DB module (mobile: expo-sqlite, web: localStorage fallback)
import { Platform } from 'react-native'
import * as SQLite from 'expo-sqlite'

// Constants
const WEB_STORAGE_KEY = 'gestor_tareas_data'
const isWeb = Platform.OS === 'web'
const DB_NAME = 'tasks.db'

// Database instance
let db = null

// Web storage functions
const webInit = async () => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      console.log('webInit: localStorage not available')
      return false
    }
    
    const raw = localStorage.getItem(WEB_STORAGE_KEY)
    if (!raw) {
      localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify({ lastId: 0, tasks: [] }))
    }
    return true
  } catch (error) {
    console.error('webInit error:', error)
    return false
  }
}

const webLoad = () => {
  try {
    const raw = localStorage.getItem(WEB_STORAGE_KEY)
    return raw ? JSON.parse(raw) : { lastId: 0, tasks: [] }
  } catch (error) {
    console.error('webLoad error:', error)
    return { lastId: 0, tasks: [] }
  }
}

const webSave = (data) => {
  try {
    localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(data))
    return true
  } catch (error) {
    console.error('webSave error:', error)
    return false
  }
}

// Database operations
export const initDatabase = async () => {
  try {
    console.log('initDatabase: starting on platform:', Platform.OS)

    if (isWeb) {
      console.log('initDatabase: using web storage')
      return await webInit()
    }

    if (db) {
      console.log('initDatabase: using existing connection')
      return db
    }

    console.log('initDatabase: creating new connection')
    db = SQLite.openDatabase(DB_NAME)

    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            priority TEXT NOT NULL,
            due_date TEXT,
            completed INTEGER DEFAULT 0
          );`,
          [],
          (_, result) => {
            console.log('initDatabase: table created successfully')
            resolve(db)
          },
          (_, error) => {
            console.error('initDatabase: table creation error:', error)
            reject(error)
          }
        )
      })
    })
  } catch (error) {
    console.error('initDatabase error:', error)
    throw error
  }
}

export const addTask = async (title, description, priority, dueDate) => {
  try {
    if (isWeb) {
      const data = webLoad()
      const id = data.lastId + 1
      const task = { id, title, description, priority, due_date: dueDate, completed: 0 }
      data.tasks.push(task)
      data.lastId = id
      webSave(data)
      return id
    }

    await initDatabase()
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'INSERT INTO tasks (title, description, priority, due_date) VALUES (?, ?, ?, ?)',
          [title, description, priority, dueDate],
          (_, result) => resolve(result.insertId),
          (_, error) => reject(error)
        )
      })
    })
  } catch (error) {
    console.error('addTask error:', error)
    throw error
  }
}

export const getAllTasks = async () => {
  try {
    if (isWeb) {
      const data = webLoad()
      return data.tasks.slice().sort((a, b) => {
        if (a.completed !== b.completed) return a.completed - b.completed
        if (!a.due_date) return 1
        if (!b.due_date) return -1
        return new Date(a.due_date) - new Date(b.due_date)
      })
    }

    await initDatabase()
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'SELECT * FROM tasks ORDER BY completed ASC, due_date ASC',
          [],
          (_, { rows: { _array } }) => resolve(_array),
          (_, error) => reject(error)
        )
      })
    })
  } catch (error) {
    console.error('getAllTasks error:', error)
    throw error
  }
}

export const updateTask = async (id, title, description, priority, dueDate, completed) => {
  try {
    if (isWeb) {
      const data = webLoad()
      const idx = data.tasks.findIndex(t => t.id === id)
      if (idx === -1) throw new Error('Tarea no encontrada')
      data.tasks[idx] = { id, title, description, priority, due_date: dueDate, completed: completed ? 1 : 0 }
      webSave(data)
      return true
    }

    await initDatabase()
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'UPDATE tasks SET title = ?, description = ?, priority = ?, due_date = ?, completed = ? WHERE id = ?',
          [title, description, priority, dueDate, completed ? 1 : 0, id],
          (_, result) => resolve(result),
          (_, error) => reject(error)
        )
      })
    })
  } catch (error) {
    console.error('updateTask error:', error)
    throw error
  }
}

export const toggleTaskComplete = async (id, completed) => {
  try {
    if (isWeb) {
      const data = webLoad()
      const idx = data.tasks.findIndex(t => t.id === id)
      if (idx === -1) throw new Error('Tarea no encontrada')
      data.tasks[idx].completed = completed ? 1 : 0
      webSave(data)
      return true
    }

    await initDatabase()
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'UPDATE tasks SET completed = ? WHERE id = ?',
          [completed ? 1 : 0, id],
          (_, result) => resolve(result),
          (_, error) => reject(error)
        )
      })
    })
  } catch (error) {
    console.error('toggleTaskComplete error:', error)
    throw error
  }
}

export const deleteTask = async (id) => {
  try {
    if (isWeb) {
      const data = webLoad()
      data.tasks = data.tasks.filter(t => t.id !== id)
      webSave(data)
      return true
    }

    await initDatabase()
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          'DELETE FROM tasks WHERE id = ?',
          [id],
          (_, result) => resolve(result),
          (_, error) => reject(error)
        )
      })
    })
  } catch (error) {
    console.error('deleteTask error:', error)
    throw error
  }
}