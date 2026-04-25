import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { messageAPI } from '../../api';
import Header from '../../components/Header';
import { Spinner } from '../../components/UI';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../theme';

export default function MessagesScreen({ route }: any) {
  const paramUserId = route?.params?.userId ? Number(route.params.userId) : null;
  const { user } = useSelector((s: RootState) => s.auth);

  const [conversations, setConvos] = useState<any[]>([]);
  const [activeUserId, setActiveUserId] = useState<number | null>(paramUserId);
  const [activeUser, setActiveUser] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const [sending, setSending] = useState(false);
  const [showConvoList, setShowConvoList] = useState(!paramUserId);
  const flatListRef = useRef<FlatList>(null);

  const loadConversations = useCallback(() => {
    messageAPI.conversations()
      .then(({ data }) => setConvos(data || []))
      .catch(() => {})
      .finally(() => setLoadingConvos(false));
  }, []);

  useEffect(() => { loadConversations(); }, []);

  useEffect(() => {
    if (!activeUserId) return;
    setLoadingThread(true);
    messageAPI.thread(activeUserId)
      .then(({ data }) => {
        setMessages(data || []);
        setConvos(prev => prev.map(c => c.userId === activeUserId ? { ...c, unreadCount: 0 } : c));
      })
      .catch(() => Alert.alert('Error', 'Failed to load messages'))
      .finally(() => setLoadingThread(false));
  }, [activeUserId]);

  useEffect(() => {
    if (activeUserId && conversations.length > 0) {
      const convo = conversations.find(c => c.userId === activeUserId);
      if (convo) setActiveUser(convo);
    }
  }, [activeUserId, conversations]);

  const selectConvo = (convo: any) => {
    setActiveUserId(convo.userId);
    setActiveUser(convo);
    setShowConvoList(false);
  };

  const sendMessage = async () => {
    if (!text.trim() || !activeUserId) return;
    setSending(true);
    const body = text.trim();
    setText('');
    try {
      const { data } = await messageAPI.send(activeUserId, body);
      setMessages(prev => [...prev, data]);
      loadConversations();
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    } catch {
      Alert.alert('Error', 'Failed to send message');
      setText(body);
    } finally { setSending(false); }
  };

  const initials = (name: string) =>
    (name || '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const timeLabel = (ts: string) => {
    if (!ts) return '';
    const d = new Date(ts);
    const now = new Date();
    if (d.toDateString() === now.toDateString())
      return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  // Conversation list view
  if (showConvoList) {
    return (
      <View style={styles.flex}>
        <Header title="Messages" subtitle="Chat with recruiters & candidates" />
        {loadingConvos ? <Spinner /> : conversations.length === 0 ? (
          <View style={styles.emptyConvos}>
            <Text style={styles.emptyIcon}>💬</Text>
            <Text style={styles.emptyTitle}>No conversations yet</Text>
            <Text style={styles.emptyText}>Start a chat from Candidates or Candidate Search</Text>
          </View>
        ) : (
          <FlatList
            data={conversations}
            keyExtractor={item => String(item.userId)}
            renderItem={({ item: convo }) => (
              <TouchableOpacity onPress={() => selectConvo(convo)} style={styles.convoItem}>
                <View style={styles.convoAvatar}>
                  <Text style={styles.convoAvatarText}>{initials(convo.fullName)}</Text>
                </View>
                <View style={styles.convoInfo}>
                  <Text style={styles.convoName} numberOfLines={1}>{convo.fullName}</Text>
                  {convo.lastMessage && (
                    <Text style={styles.convoPreview} numberOfLines={1}>{convo.lastMessage}</Text>
                  )}
                </View>
                {convo.unreadCount > 0 && (
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadText}>
                      {convo.unreadCount > 9 ? '9+' : convo.unreadCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    );
  }

  // Chat thread view
  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <Header
        title={activeUser?.fullName || 'Chat'}
        subtitle="Direct message"
        showBack={!!paramUserId}
        rightAction={
          <TouchableOpacity onPress={() => setShowConvoList(true)} style={styles.allConvosBtn}>
            <Text style={styles.allConvosBtnText}>All</Text>
          </TouchableOpacity>
        }
      />

      {loadingThread ? <Spinner /> : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={
            <View style={styles.emptyThread}>
              <Text style={styles.emptyIcon}>👋</Text>
              <Text style={styles.emptyText}>No messages yet — say hello!</Text>
            </View>
          }
          renderItem={({ item: msg }) => {
            const senderId = msg.senderId ?? msg.sender?.id;
            const isMine = senderId === user?.userId;
            return (
              <View style={[styles.msgRow, isMine ? styles.msgRowMine : styles.msgRowTheirs]}>
                <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleTheirs]}>
                  <Text style={[styles.bubbleText, isMine ? styles.bubbleTextMine : styles.bubbleTextTheirs]}>
                    {msg.body}
                  </Text>
                  <Text style={[styles.bubbleTime, isMine ? styles.bubbleTimeMine : styles.bubbleTimeTheirs]}>
                    {timeLabel(msg.sentAt || msg.createdAt)}
                  </Text>
                </View>
              </View>
            );
          }}
        />
      )}

      {/* Input bar */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.msgInput}
          placeholder="Type a message…"
          placeholderTextColor={Colors.gray400}
          value={text}
          onChangeText={setText}
          multiline
          editable={!sending}
        />
        <TouchableOpacity
          onPress={sendMessage}
          disabled={sending || !text.trim()}
          style={[styles.sendBtn, (!text.trim() || sending) && styles.sendBtnDisabled]}
        >
          <Text style={styles.sendBtnText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  emptyConvos: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: Typography.base, fontWeight: '700', color: Colors.gray700, marginBottom: 6 },
  emptyText: { fontSize: Typography.sm, color: Colors.gray400, textAlign: 'center' },
  convoItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: Spacing[4], borderBottomWidth: 1, borderBottomColor: Colors.borderLight,
    backgroundColor: Colors.white,
  },
  convoAvatar: {
    width: 44, height: 44, borderRadius: 99,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center', alignItems: 'center',
  },
  convoAvatarText: { fontSize: Typography.sm, fontWeight: '700', color: Colors.primary },
  convoInfo: { flex: 1 },
  convoName: { fontSize: Typography.sm, fontWeight: '600', color: Colors.gray900 },
  convoPreview: { fontSize: Typography.xs, color: Colors.gray400, marginTop: 2 },
  unreadBadge: {
    width: 20, height: 20, borderRadius: 99,
    backgroundColor: Colors.primary,
    justifyContent: 'center', alignItems: 'center',
  },
  unreadText: { fontSize: 10, fontWeight: '700', color: Colors.white },
  allConvosBtn: {
    backgroundColor: Colors.primaryLight, paddingHorizontal: 10,
    paddingVertical: 5, borderRadius: Radius.md,
  },
  allConvosBtnText: { fontSize: Typography.xs, color: Colors.primary, fontWeight: '600' },
  messagesList: { padding: Spacing[4], paddingBottom: 8 },
  emptyThread: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 60 },
  msgRow: { flexDirection: 'row', marginBottom: 12 },
  msgRowMine: { justifyContent: 'flex-end' },
  msgRowTheirs: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '72%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  bubbleMine: { backgroundColor: Colors.primary, borderBottomRightRadius: 4 },
  bubbleTheirs: { backgroundColor: Colors.gray100, borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: Typography.sm, lineHeight: 20 },
  bubbleTextMine: { color: Colors.white },
  bubbleTextTheirs: { color: Colors.gray800 },
  bubbleTime: { fontSize: 10, marginTop: 3 },
  bubbleTimeMine: { color: 'rgba(255,255,255,0.6)' },
  bubbleTimeTheirs: { color: Colors.gray400 },
  inputBar: {
    flexDirection: 'row', gap: 10, padding: Spacing[3],
    borderTopWidth: 1, borderTopColor: Colors.borderLight,
    backgroundColor: Colors.white, alignItems: 'flex-end',
  },
  msgInput: {
    flex: 1, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.xl,
    paddingHorizontal: 14, paddingVertical: 10,
    fontSize: Typography.sm, color: Colors.gray900,
    maxHeight: 100, backgroundColor: Colors.white,
  },
  sendBtn: {
    backgroundColor: Colors.primary, paddingHorizontal: 18,
    paddingVertical: 10, borderRadius: Radius.xl,
  },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnText: { color: Colors.white, fontSize: Typography.sm, fontWeight: '700' },
});
