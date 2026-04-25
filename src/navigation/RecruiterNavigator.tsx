import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';
import { Colors, Typography } from '../theme';

import RecruiterDashboard from '../screens/recruiter/RecruiterDashboard';
import RecruiterJobsScreen from '../screens/recruiter/RecruiterJobsScreen';
import PostJobScreen from '../screens/recruiter/PostJobScreen';
import CandidatesScreen from '../screens/recruiter/CandidatesScreen';
import PipelineScreen from '../screens/recruiter/PipelineScreen';
import CandidateSearchScreen from '../screens/recruiter/CandidateSearchScreen';
import JobDetailScreen from '../screens/shared/JobDetailScreen';
import MessagesScreen from '../screens/shared/MessagesScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TAB_ICONS: Record<string, string> = {
  Dashboard: '◈',
  Jobs: '⊞',
  Candidates: '◎',
  Pipeline: '◷',
  Search: '🔍',
};

function RecruiterTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.gray400,
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopColor: Colors.borderLight,
          paddingBottom: 8,
          paddingTop: 6,
          height: 62,
        },
        tabBarLabelStyle: { fontSize: Typography.xs, fontWeight: '600' },
        tabBarIcon: ({ color }) => (
          <Text style={{ fontSize: 18, color }}>{TAB_ICONS[route.name]}</Text>
        ),
      })}
    >
      <Tab.Screen name="Dashboard" component={RecruiterDashboard} />
      <Tab.Screen name="Jobs" component={RecruiterJobsScreen} />
      <Tab.Screen name="Candidates" component={CandidatesScreen} />
      <Tab.Screen name="Pipeline" component={PipelineScreen} />
      <Tab.Screen name="Search" component={CandidateSearchScreen} />
    </Tab.Navigator>
  );
}

export default function RecruiterNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="RecruiterTabs" component={RecruiterTabs} />
      <Stack.Screen name="PostJob" component={PostJobScreen} />
      <Stack.Screen name="JobDetail" component={JobDetailScreen} />
      <Stack.Screen name="Messages" component={MessagesScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
    </Stack.Navigator>
  );
}
