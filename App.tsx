// App.tsx

import React, { useEffect } from 'react';
import { SafeAreaView, StyleSheet, View, Button } from 'react-native';
import { HomeScreen } from './src/screens/home/HomeScreen';
import { useHabitStore } from './src/store/useHabitStore';
import { seedHabits } from './src/utils/seedData';

function App(): React.JSX.Element {
  const habits = useHabitStore((state) => state.habits);
  const loadData = useHabitStore((state) => state.loadData);

  useEffect(() => {
    loadData();
  }, []);

  // Botón de desarrollo para agregar datos de ejemplo
  const handleSeedData = () => {
    seedHabits();
  };
  
  return (
    <SafeAreaView style={styles.container}>
      {/* Botón temporal para agregar datos de ejemplo */}
      {habits.length === 0 && (
        <View style={styles.devButton}>
          <Button title="🔧 Agregar Datos de Ejemplo" onPress={handleSeedData} />
        </View>
      )}
      
      <HomeScreen />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  devButton: {
    position: 'absolute',
    top: 50,
    right: 10,
    zIndex: 1000,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 8,
    padding: 4,
  },
});

export default App;