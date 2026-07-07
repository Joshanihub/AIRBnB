import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../src/api/client';
import { ListItemSkeleton } from '../../src/components/ui/Skeleton';

interface Conversation {
  id: string;
  other_user?: { name: string; email: string };
  last_message?: string;
  unread_count?: number;
  updated_at: string;
}

export default function InboxScreen() {
  const { data: conversations, isLoading, isError, error, refetch } = useQuery<Conversation[]>({
    queryKey: ['conversations'],
    queryFn: async () => {
      const res = await apiClient.get<{ data: Conversation[]; success: boolean }>('/messages/conversations');
      return res.data.data ?? [];
    },
    staleTime: 1000 * 30,
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Inbox</Text>

      {isLoading && (
        <ScrollView showsVerticalScrollIndicator={false}>
          {[0, 1, 2, 3, 4].map((item) => (
            <ListItemSkeleton key={item} />
          ))}
        </ScrollView>
      )}

      {isError && (
        <View style={styles.center}>
          <Text style={styles.errorText}>Couldn't load messages</Text>
          <Text style={styles.errorDetail}>{(error as Error)?.message}</Text>
          <Pressable onPress={() => refetch()} style={styles.retryBtn}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      )}

      {!isLoading && !isError && (!conversations || conversations.length === 0) && (
        <View style={styles.center}>
          <Text style={styles.subtitle}>You have no messages yet.</Text>
          <Text style={styles.hint}>Messages from hosts and guests will appear here.</Text>
        </View>
      )}

      {conversations && conversations.length > 0 && (
        <ScrollView showsVerticalScrollIndicator={false}>
          {conversations.map((conv) => (
            <Pressable key={conv.id} style={styles.card}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {conv.other_user?.name?.[0]?.toUpperCase() ?? '?'}
                </Text>
              </View>
              <View style={styles.cardContent}>
                <View style={styles.cardHeader}>
                  <Text style={styles.name} numberOfLines={1}>
                    {conv.other_user?.name ?? 'Unknown'}
                  </Text>
                  {(conv.unread_count ?? 0) > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadText}>{conv.unread_count}</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.lastMsg} numberOfLines={1}>
                  {conv.last_message ?? 'No messages yet'}
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA', paddingTop: 60, paddingHorizontal: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1A1A2E', marginBottom: 20 },
  subtitle: { fontSize: 16, color: '#6B7280', textAlign: 'center' },
  hint: { fontSize: 13, color: '#9CA3AF', textAlign: 'center', marginTop: 4 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8 },
  errorText: { fontSize: 16, fontWeight: '600', color: '#EF4444' },
  errorDetail: { fontSize: 13, color: '#9CA3AF' },
  retryBtn: { backgroundColor: '#FF5A1F', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, minHeight: 44, justifyContent: 'center', marginTop: 8 },
  retryText: { color: '#fff', fontWeight: '600' },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 14, marginBottom: 10, minHeight: 72, boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.08)', elevation: 2 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FF5A1F', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 18 },
  cardContent: { flex: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  name: { fontSize: 15, fontWeight: '700', color: '#1A1A2E', flex: 1 },
  lastMsg: { fontSize: 13, color: '#6B7280' },
  unreadBadge: { backgroundColor: '#FF5A1F', borderRadius: 10, minWidth: 20, height: 20, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 6 },
  unreadText: { color: '#fff', fontSize: 11, fontWeight: '700' },
});
