import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Colors, Typography, Spacing, Shadow } from '../theme';

interface Props {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
}

export default function Header({ title, subtitle, showBack = false, rightAction }: Props) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.inner}>
        {showBack ? (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>H</Text>
          </View>
        )}

        <View style={styles.titleBox}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {subtitle && <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>}
        </View>

        <View style={styles.rightSlot}>{rightAction}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    paddingBottom: 12,
    ...Shadow.sm,
  },
  inner: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing[4], gap: 10,
  },
  logoBox: {
    width: 30, height: 30, borderRadius: 8,
    backgroundColor: Colors.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  logoText: { color: Colors.white, fontWeight: '800', fontSize: 14 },
  back: { padding: 4 },
  backIcon: { fontSize: 20, color: Colors.gray700 },
  titleBox: { flex: 1 },
  title: { fontSize: Typography.base, fontWeight: '700', color: Colors.gray900 },
  subtitle: { fontSize: Typography.xs, color: Colors.gray400, marginTop: 1 },
  rightSlot: { alignItems: 'flex-end' },
});
