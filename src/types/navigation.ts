import type { NavigatorScreenParams } from '@react-navigation/native';

import type { BookmarkRef } from './bookmark';

export type TabParamList = {
  Feed: undefined;
  Bookmarks: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  Detail: BookmarkRef;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
