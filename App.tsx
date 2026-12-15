import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { RootNavigator } from './src/navigation/RootNavigator';
import { initializeStore, store } from './src/store';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';

function ThemedStatusBar() {
  const { mode } = useTheme();
  return <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />;
}

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    void initializeStore()
      .catch((error) => {
        console.warn('Ошибка инициализации хранилища:', error);
      })
      .finally(() => {
        if (active) {
          setReady(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeProvider>
            {ready ? (
              <RootNavigator />
            ) : (
              <ActivityIndicator style={{ flex: 1 }} />
            )}
          <ThemedStatusBar />
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>
  );
}
