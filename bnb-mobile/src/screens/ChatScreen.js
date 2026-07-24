import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
  Dimensions
} from 'react-native';
import { ArrowLeft, Send, MessageSquare } from 'lucide-react-native';
// Use hardcoded colors to prevent theme import errors
const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: Colors.brand,
  dark: '#252422',
  glass: '#403D39',
};
import { API_URL } from '../config/api';
import { useAuth } from '../hooks/useAuth';
import axios from 'axios';
import { format } from 'date-fns';import { Colors } from '../constants/colors';


const { width } = Dimensions.get('window');

export default function ChatScreen({ route, navigation }) {
  const { receiverId, assistant } = route.params || {};
  const { token, user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [assistantMessages, setAssistantMessages] = useState([]);
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [receiver, setReceiver] = useState(null);
  const [loading, setLoading] = useState(true);
  const scrollViewRef = useRef();
  const isAssistantMode = !!assistant;

  useEffect(() => {
    if (isAssistantMode) {
      setLoading(false);
      return;
    }

    fetchChat();
    const interval = setInterval(fetchChat, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchChat = async () => {
    try {
      const res = await axios.get(`${API_URL}/chat/${receiverId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(res.data);

      if (!receiver && res.data.length > 0) {
        const otherUser = res.data.find(m => m.sender_id !== user.id)?.sender;
        if (otherUser) setReceiver(otherUser);
      }

      setLoading(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSend = async () => {
    if (isAssistantMode) {
      return handleAssistantSend();
    }

    if (!newMessage.trim()) return;
    try {
      const res = await axios.post(`${API_URL}/chat/send`, {
        receiver_id: receiverId,
        content: newMessage
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages([...messages, res.data]);
      setNewMessage('');
      scrollViewRef.current?.scrollToEnd({ animated: true });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssistantSend = async () => {
    if (!newMessage.trim()) return;

    const outbound = newMessage;
    setAssistantMessages(prev => [...prev, { role: 'user', content: outbound, created_at: new Date().toISOString() }]);
    setNewMessage('');
    setAssistantLoading(true);

    try {
      const sessionId = `mira_mobile_${user?.id || 'guest'}`;
      const res = await axios.post(`${API_URL}/intelligence/assistant/chat`, {
        message: outbound,
        sessionId
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setAssistantMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: res.data?.reply || 'I could not generate a response right now.',
          suggestions: res.data?.suggestions || [],
          created_at: new Date().toISOString()
        }
      ]);
    } catch (err) {
      setAssistantMessages(prev => [
        ...prev,
        { role: 'assistant', content: 'Mira is unavailable right now. Please try again.', created_at: new Date().toISOString() }
      ]);
    } finally {
      setAssistantLoading(false);
    }
  };

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator color={COLORS.accent} size="large" />
    </View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft color={COLORS.cream} size={24} />
        </TouchableOpacity>
        <Image
          source={{ uri: `https://ui-avatars.com/api/?name=${isAssistantMode ? 'Mira AI' : (receiver?.name || 'User')}&background=EB5E28&color=fff` }}
          style={styles.avatar}
        />
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{isAssistantMode ? 'Mira AI Assistant' : (receiver?.name || 'Host')}</Text>
          <Text style={styles.headerStatus}>{isAssistantMode ? 'AI READY' : 'Online'}</Text>
        </View>
      </View>

      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.chatContent}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
      >
        {(isAssistantMode ? assistantMessages : messages).length === 0 ? (
          <View style={styles.emptyContainer}>
            <MessageSquare color={COLORS.silver} size={40} opacity={0.1} />
            <Text style={styles.emptyText}>{isAssistantMode ? 'Ask Mira about stays, prices, and bookings' : 'Start your conversation with the host'}</Text>
          </View>
        ) : (
          (isAssistantMode ? assistantMessages : messages).map((msg, i) => {
            const isMe = isAssistantMode ? msg.role === 'user' : msg.sender_id === user.id;
            return (
              <View key={i} style={[styles.msgWrapper, isMe ? styles.myMsgWrapper : styles.theirMsgWrapper]}>
                <View style={[styles.bubble, isMe ? styles.myBubble : styles.theirBubble]}>
                  <Text style={[styles.msgText, isMe ? styles.myMsgText : styles.theirMsgText]}>
                    {msg.content}
                  </Text>
                </View>
                <Text style={styles.time}>{format(new Date(msg.created_at), 'p')}</Text>
              </View>
            );
          })
        )}
        {isAssistantMode && assistantLoading && (
          <Text style={styles.time}>Mira is thinking...</Text>
        )}
      </ScrollView>

      <View style={styles.inputArea}>
        <TextInput
          style={styles.input}
          placeholder="Message..."
          placeholderTextColor="rgba(204, 197, 185, 0.4)"
          value={newMessage}
          onChangeText={setNewMessage}
          multiline
        />
        <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
          <Send color={COLORS.cream} size={20} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
  header: { padding: 20, paddingTop: 60, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.03)', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  backBtn: { marginRight: 16 },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  headerInfo: { marginLeft: 12 },
  headerName: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  headerStatus: { color: Colors.success, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  chatContent: { padding: 20, flexGrow: 1 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', opacity: 0.5 },
  emptyText: { color: COLORS.silver, fontSize: 12, marginTop: 16, fontWeight: 'bold' },
  msgWrapper: { marginBottom: 20, maxWidth: '80%' },
  myMsgWrapper: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  theirMsgWrapper: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  bubble: { padding: 16, borderRadius: 24 },
  myBubble: { backgroundColor: COLORS.accent, borderBottomRightRadius: 4 },
  theirBubble: { backgroundColor: 'rgba(255,255,255,0.05)', borderBottomLeftRadius: 4 },
  msgText: { fontSize: 14, lineHeight: 20 },
  myMsgText: { color: COLORS.cream, fontWeight: '500' },
  theirMsgText: { color: COLORS.silver },
  time: { color: COLORS.silver, fontSize: 8, opacity: 0.3, marginTop: 4, fontWeight: 'bold' },
  inputArea: { padding: 20, paddingBottom: Platform.OS === 'ios' ? 40 : 20, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  input: { flex: 1, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, paddingHorizontal: 20, paddingVertical: 12, color: COLORS.cream, maxHeight: 100 },
  sendBtn: { width: 50, height: 50, borderRadius: 20, backgroundColor: COLORS.accent, justifyContent: 'center', alignItems: 'center' }
});
