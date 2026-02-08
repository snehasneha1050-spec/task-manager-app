import { StyleSheet, Text, View } from "react-native";

export default function TaskItem({ task }) {
  return (
    <View style={styles.box}>
      <Text>{task}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    padding: 15,
    backgroundColor: "#ddd",
    marginVertical: 5,
    borderRadius: 8,
  },
});
