import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, View, StyleSheet } from 'react-native';
import { Colors, Typography } from '../theme';

import SeekerDashboard from '../screens/seeker/SeekerDashboard';
import BrowseJobsScreen from '../screens/seeker/BrowseJobsScreen';
import RecommendationsScreen from '../screens/seeker/RecommendationsScreen';
import MyApplicationsScreen from '../screens/seeker/MyApplicationsScreen';
import SavedJobsScreen from '../screens/seeker/SavedJobsScreen';
import JobDetailScreen from '../screens/shared/JobDetailScreen';
import MessagesScreen from '../screens/shared/MessagesScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Emoji icons mapped per tab
const TAB_ICONS: Record<string, { active: string; inactive: string }> = {
  Dashboard: { active: '⊙', inactive: '◎' },
  Browse:    { active: '⊞', inactive: '⊟' },
  Recommended: { active: '🎯', inactive: '◎' },
  Applications: { active: '📋', inactive: '📄' },
  Saved:     { active: '♥', inactive: '♡' },
  Profile:   { active: '👤', inactive: '👤' },
};

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons = TAB_ICONS[name] || { active: '●', inactive: '○' };
  return (
    <View style={tabStyles.iconWrap}>
      <Text style={[tabStyles.icon, focused && tabStyles.iconActive]}>
        {focused ? icons.active : icons.inactive}
      </Text>
      {focused && <View style={tabStyles.dot} />}
    </View>
  );
}

const tabStyles = StyleSheet.create({
  iconWrap: { alignItems: 'center', gap: 2 },
  icon: { fontSize: 20, color: Colors.gray400 },
  iconActive: { color: Colors.primary },
  dot: { width: 4, height: 4, borderRadius: 99, backgroundColor: Colors.primary },
});

function SeekerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.gray400,
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopColor: Colors.borderLight,
          borderTopWidth: 1,
          paddingBottom: 10,
          paddingTop: 6,
          height: 66,
          elevation: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600', marginTop: 1 },
        tabBarIcon: ({ focused }) => (
          <TabIcon name={route.name} focused={focused} />
        ),
      })}
    >
      <Tab.Screen name="Dashboard"    component={SeekerDashboard} />
      <Tab.Screen name="Browse"       component={BrowseJobsScreen} />
      <Tab.Screen name="Recommended"  component={RecommendationsScreen} />
      <Tab.Screen name="Applications" component={MyApplicationsScreen} />
      <Tab.Screen name="Saved"        component={SavedJobsScreen} />
    </Tab.Navigator>
  );
}

export default function SeekerNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SeekerTabs" component={SeekerTabs} />
      <Stack.Screen name="JobDetail"  component={JobDetailScreen} />
      <Stack.Screen name="Messages"   component={MessagesScreen} />
      <Stack.Screen name="Profile"    component={ProfileScreen} />
    </Stack.Navigator>
  );
}