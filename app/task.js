import React, { useEffect, useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { Swipeable } from "react-native-gesture-handler";

export default function Task() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [filter, setFilter] = useState("all");

  const [editModal, setEditModal] = useState(false);
  const [editText, setEditText] = useState("");
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const loadTasks = async () => {
    const data = await AsyncStorage.getItem("tasks");
    if (data) setTasks(JSON.parse(data));
  };

  const addTask = () => {
    if (!task.trim()) return;
    setTasks([
      ...tasks,
      {
        id: Date.now().toString(),
        name: task,
        completed: false,
        priority: "low",
        due: new Date().toLocaleDateString(),
      },
    ]);
    setTask("");
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const toggleComplete = (id) => {
    setTasks(
      tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    );
  };

  const openEdit = (item) => {
    setEditId(item.id);
    setEditText(item.name);
    setEditModal(true);
  };

  const saveEdit = () => {
    setTasks(
      tasks.map((t) => (t.id === editId ? { ...t, name: editText } : t)),
    );
    setEditModal(false);
  };

  const clearCompleted = () => {
    setTasks(tasks.filter((t) => !t.completed));
  };

  const filteredTasks = tasks
    .filter((t) => t.name.toLowerCase().includes(search.toLowerCase()))
    .filter((t) => {
      if (filter === "completed") return t.completed;
      if (filter === "pending") return !t.completed;
      return true;
    });

  const styles = darkMode ? darkStyles : lightStyles;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Task Manager</Text>

      <Switch value={darkMode} onValueChange={setDarkMode} />

      <TextInput
        style={styles.input}
        placeholder="Enter Task"
        value={task}
        onChangeText={setTask}
      />

      <TouchableOpacity style={styles.button} onPress={addTask}>
        <Text style={styles.buttonText}>Add Task</Text>
      </TouchableOpacity>

      <TextInput
        style={styles.input}
        placeholder="Search Task"
        value={search}
        onChangeText={setSearch}
      />

      <View style={{ flexDirection: "row", marginVertical: 5 }}>
        <TouchableOpacity onPress={() => setFilter("all")}>
          <Text style={styles.filter}>All</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setFilter("completed")}>
          <Text style={styles.filter}>Completed</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setFilter("pending")}>
          <Text style={styles.filter}>Pending</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Swipeable
            renderRightActions={() => (
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => deleteTask(item.id)}
              >
                <Text style={{ color: "white" }}>Delete</Text>
              </TouchableOpacity>
            )}
          >
            <TouchableOpacity
              onLongPress={() => openEdit(item)}
              onPress={() => toggleComplete(item.id)}
              style={[
                styles.taskItem,
                {
                  backgroundColor:
                    item.priority === "high"
                      ? "orange"
                      : item.completed
                        ? "green"
                        : styles.taskItem.backgroundColor,
                },
              ]}
            >
              <Text style={styles.text}>
                {item.name} ({item.due})
              </Text>
            </TouchableOpacity>
          </Swipeable>
        )}
      />

      <TouchableOpacity style={styles.clearBtn} onPress={clearCompleted}>
        <Text style={{ color: "white" }}>Clear Completed</Text>
      </TouchableOpacity>

      <Modal visible={editModal} transparent>
        <View style={styles.modal}>
          <TextInput
            style={styles.input}
            value={editText}
            onChangeText={setEditText}
          />
          <TouchableOpacity style={styles.button} onPress={saveEdit}>
            <Text style={styles.buttonText}>Save</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      <Text style={styles.text}>
        Total: {tasks.length} | Done: {tasks.filter((t) => t.completed).length}
      </Text>
    </View>
  );
}

const lightStyles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 24, fontWeight: "bold" },
  input: { borderWidth: 1, padding: 10, marginVertical: 5 },
  button: { backgroundColor: "blue", padding: 10 },
  buttonText: { color: "#fff", textAlign: "center" },
  taskItem: { padding: 15, backgroundColor: "#eee", marginTop: 10 },
  deleteBtn: {
    backgroundColor: "red",
    justifyContent: "center",
    padding: 20,
    marginTop: 10,
  },
  clearBtn: { backgroundColor: "black", padding: 10, marginTop: 10 },
  filter: { marginRight: 15, fontWeight: "bold" },
  modal: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#00000088",
    padding: 20,
  },
  text: { color: "#000" },
});

const darkStyles = StyleSheet.create({
  ...lightStyles,
  container: { flex: 1, padding: 20, backgroundColor: "#000" },
  text: { color: "#fff" },
});
