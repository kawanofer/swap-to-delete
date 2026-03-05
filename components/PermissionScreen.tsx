import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Props {
  message: string;
  buttonLabel: string;
  onPress: () => void;
  topInset?: number;
}

export function PermissionScreen({
  message,
  buttonLabel,
  onPress,
  topInset = 0,
}: Props) {
  return (
    <View style={[styles.container, { paddingTop: topInset }]}>
      <Text style={styles.message}>{message}</Text>
      <TouchableOpacity style={styles.button} onPress={onPress}>
        <Text style={styles.buttonText}>{buttonLabel}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  message: {
    color: '#ccc',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#0a7ea4',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
