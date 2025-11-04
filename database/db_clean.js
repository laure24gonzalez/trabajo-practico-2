// Clean DB module (mobile: expo-sqlite, web: localStorage fallback)
import { Platform } from 'react-native'
import * as SQLite from 'expo-sqlite'
import AsyncStorage from '@react-native-async-storage/async-storage'

// Constants
const WEB_STORAGE_KEY = 'gestor_tareas_data'
const isWeb = Platform.OS === 'web'
const DB_NAME = 'tasks.db'
const USE_WEBSTORAGE = isWeb || !SQLite?.openDatabase

// Database instance
let db = null

// Debug info
console.log('DB Module Init:', {
  platform: Platform.OS,
  isWeb,
  SQLiteAvailable: !!SQLite?.openDatabase,
  useWebStorage: USE_WEBSTORAGE
})

// Web storage functions
const storage = {
  async getItem(key) {
    return isWeb ? localStorage.getItem(key) : await AsyncStorage.getItem(key)
  },

  async setItem(key, value) {
    if (isWeb) {
      localStorage.setItem(key, value)
    } else {
      await AsyncStorage.setItem(key, value)
    }
  }
}

const dataInit = async () => {
  try {
    if (isWeb && (typeof window === 'undefined' || !window.localStorage)) {
      console.log('dataInit: storage not available')
      return false
    }
    
    const raw = await storage.getItem(WEB_STORAGE_KEY)
    if (!raw) {
      await storage.setItem(WEB_STORAGE_KEY, JSON.stringify({ lastId: 0, tasks: [] }))
    }
    return true
  } catch (error) {
    console.error('dataInit error:', error)
    return false
  }
}

const dataLoad = async () => {
  try {
    const raw = await storage.getItem(WEB_STORAGE_KEY)
    return raw ? JSON.parse(raw) : { lastId: 0, tasks: [] }
  } catch (error) {
    console.error('dataLoad error:', error)
    return { lastId: 0, tasks: [] }
  }
}

const dataSave = async (data) => {
  try {
    await storage.setItem(WEB_STORAGE_KEY, JSON.stringify(data))
    return true
  } catch (error) {
    console.error('dataSave error:', error)
    return false
  }
}

// Database operations
export const initDatabase = async () => {
  try {
    console.log('initDatabase: starting on platform:', Platform.OS)

    // Use web storage if web platform or SQLite is not available
    if (USE_WEBSTORAGE) {
      console.log('initDatabase: using web storage (web or SQLite not available)')
      return await dataInit()
    }

    if (db) {
      console.log('initDatabase: using existing connection')
      return db
    }

    if (!SQLite?.openDatabase) {
      throw new Error('SQLite no está disponible en esta plataforma')
    }

    console.log('initDatabase: creating new connection')
    try {
      db = SQLite.openDatabase(DB_NAME)
    } catch (dbError) {
      console.error('Failed to open database:', dbError)
      throw dbError
    }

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
    if (USE_WEBSTORAGE) {
      const data = await dataLoad()
      const id = data.lastId + 1
      const task = { id, title, description, priority, due_date: dueDate, completed: 0 }
      data.tasks.push(task)
      data.lastId = id
      await dataSave(data)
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
    if (USE_WEBSTORAGE) {
      const data = await dataLoad()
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
    if (USE_WEBSTORAGE) {
      const data = await dataLoad()
      const idx = data.tasks.findIndex(t => t.id === id)
      if (idx === -1) throw new Error('Tarea no encontrada')
      data.tasks[idx] = { id, title, description, priority, due_date: dueDate, completed: completed ? 1 : 0 }
      await dataSave(data)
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
    if (USE_WEBSTORAGE) {
      const data = await dataLoad()
      const idx = data.tasks.findIndex(t => t.id === id)
      if (idx === -1) throw new Error('Tarea no encontrada')
      data.tasks[idx].completed = completed ? 1 : 0
      await dataSave(data)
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
    if (USE_WEBSTORAGE) {
      const data = await dataLoad()
      data.tasks = data.tasks.filter(t => t.id !== id)
      await dataSave(data)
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