import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import { BookmarksScreen } from '../screens/BookmarksScreen';
import { FeedScreen } from '../screens/FeedScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { useTheme } from '../theme/ThemeContext';
import type { TabParamList } from '../types';

const Tab = createBottomTabNavigator<TabParamList>();

type IconName = ComponentProps<typeof Ionicons>['name'];

// Иконка вкладки: контурная у неактивной, залитая у активной.
const ICONS: Record<keyof TabParamList, { active: IconName; inactive: IconName }> = {
  Feed: { active: 'newspaper', inactive: 'newspaper-outline' },
  Bookmarks: { active: 'bookmark', inactive: 'bookmark-outline' },
  Profile: { active: 'person', inactive: 'person-outline' },
};

export function TabNavigator() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        // Анимация переходов по ТЗ: вкладки сменяются сдвигом.
        animation: 'shift',
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={focused ? ICONS[route.name].active : ICONS[route.name].inactive} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Feed" component={FeedScreen} options={{ title: 'Лента' }} />
      <Tab.Screen name="Bookmarks" component={BookmarksScreen} options={{ title: 'Закладки' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Профиль' }} />
    </Tab.Navigator>
  );
}
