import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { BookmarksScreen } from '../screens/BookmarksScreen';
import { FeedScreen } from '../screens/FeedScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import type { TabParamList } from '../types';

const Tab = createBottomTabNavigator<TabParamList>();

export function TabNavigator() {
  return (
    // TODO(Стас): добавить иконки вкладок и убрать tabBarIconStyle.
    <Tab.Navigator screenOptions={{ tabBarIconStyle: { display: 'none' } }}>
      <Tab.Screen name="Feed" component={FeedScreen} options={{ title: 'Лента' }} />
      <Tab.Screen name="Bookmarks" component={BookmarksScreen} options={{ title: 'Закладки' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Профиль' }} />
    </Tab.Navigator>
  );
}
