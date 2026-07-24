import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Colors } from '../../constants/colors';

type SkeletonProps = {
  style?: StyleProp<ViewStyle>;
};

export function SkeletonBlock({ style }: SkeletonProps) {
  return <View style={[styles.block, style]} />;
}

export function SkeletonLine({ style }: SkeletonProps) {
  return <SkeletonBlock style={[styles.line, style]} />;
}

export function PropertyCardSkeleton() {
  return (
    <View style={styles.card}>
      <SkeletonBlock style={styles.image} />
      <View style={styles.cardBody}>
        <SkeletonLine style={styles.titleLine} />
        <SkeletonLine style={styles.metaLine} />
        <View style={styles.footer}>
          <SkeletonLine style={styles.priceLine} />
          <SkeletonLine style={styles.ratingLine} />
        </View>
      </View>
    </View>
  );
}

export function ListItemSkeleton() {
  return (
    <View style={styles.listItem}>
      <SkeletonBlock style={styles.avatar} />
      <View style={styles.listBody}>
        <SkeletonLine style={styles.titleLine} />
        <SkeletonLine style={styles.metaLine} />
      </View>
    </View>
  );
}

export function ProfileSkeleton() {
  return (
    <View style={styles.profile}>
      <SkeletonBlock style={styles.profileAvatar} />
      <SkeletonLine style={styles.profileName} />
      <SkeletonLine style={styles.profileEmail} />
      <SkeletonBlock style={styles.profileBadge} />
      <View style={styles.profileSection}>
        <SkeletonLine style={styles.titleLine} />
        <SkeletonBlock style={styles.action} />
        <SkeletonBlock style={styles.action} />
        <SkeletonBlock style={styles.action} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: 'rgba(255, 90, 31, 0.08)',
    borderColor: 'rgba(255, 90, 31, 0.10)',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  line: {
    height: 12,
    borderRadius: 999,
  },
  card: {
    backgroundColor: Colors.white,
    borderColor: Colors.gray200,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
    overflow: 'hidden',
  },
  image: {
    backgroundColor: 'rgba(26, 26, 46, 0.06)',
    borderRadius: 0,
    borderWidth: 0,
    height: 200,
  },
  cardBody: {
    padding: 16,
  },
  titleLine: {
    height: 16,
    marginBottom: 10,
    width: '72%',
  },
  metaLine: {
    width: '48%',
  },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
  },
  priceLine: {
    height: 16,
    width: 128,
  },
  ratingLine: {
    width: 48,
  },
  listItem: {
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderColor: Colors.gray200,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 10,
    minHeight: 72,
    padding: 14,
  },
  avatar: {
    backgroundColor: 'rgba(255, 90, 31, 0.16)',
    borderRadius: 22,
    height: 44,
    marginRight: 12,
    width: 44,
  },
  listBody: {
    flex: 1,
  },
  profile: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  profileAvatar: {
    backgroundColor: 'rgba(255, 90, 31, 0.16)',
    borderRadius: 40,
    height: 80,
    marginBottom: 16,
    width: 80,
  },
  profileName: {
    height: 18,
    width: 160,
  },
  profileEmail: {
    marginTop: 10,
    width: 220,
  },
  profileBadge: {
    height: 28,
    marginTop: 12,
    width: 88,
  },
  profileSection: {
    alignSelf: 'stretch',
    paddingTop: 32,
  },
  action: {
    height: 52,
    marginBottom: 10,
  },
});
