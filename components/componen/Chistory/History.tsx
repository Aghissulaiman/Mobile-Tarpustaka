import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  RefreshControl,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface HistoryBook {
  id: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  bookCover: string;
  bookCategory: string;
  borrowDate: string;
  returnDate: string;
  actualReturnDate: string;
  duration: string;
  notes?: string;
  status: 'returned_on_time' | 'returned_late';
  returnedDate: string;
}

const HISTORY_KEY = '@borrow_history';

export default function History() {
  const router = useRouter();
  const [historyBooks, setHistoryBooks] = useState<HistoryBook[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'on_time' | 'late'>('all');

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem(HISTORY_KEY);
      if (stored) {
        const history = JSON.parse(stored);
        setHistoryBooks(history);
      }
    } catch (error) {
      console.error('Error loading history:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const clearHistory = () => {
    Alert.alert(
      'Hapus Riwayat',
      'Apakah Anda yakin ingin menghapus semua riwayat peminjaman?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem(HISTORY_KEY);
              setHistoryBooks([]);
              Alert.alert('Berhasil', 'Riwayat berhasil dihapus');
            } catch (error) {
              console.error('Error clearing history:', error);
              Alert.alert('Error', 'Gagal menghapus riwayat');
            }
          },
        },
      ]
    );
  };

  const deleteHistoryItem = (id: string) => {
    Alert.alert(
      'Hapus Item',
      'Hapus item ini dari riwayat?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              const updated = historyBooks.filter(book => book.id !== id);
              await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
              setHistoryBooks(updated);
            } catch (error) {
              console.error('Error deleting item:', error);
            }
          },
        },
      ]
    );
  };

  const filteredHistory = historyBooks.filter(book => {
    if (filter === 'all') return true;
    if (filter === 'on_time') return book.status === 'returned_on_time';
    if (filter === 'late') return book.status === 'returned_late';
    return true;
  });

  const stats = {
    total: historyBooks.length,
    onTime: historyBooks.filter(b => b.status === 'returned_on_time').length,
    late: historyBooks.filter(b => b.status === 'returned_late').length,
  };

  const renderHistoryItem = (book: HistoryBook) => {
    const isLate = book.status === 'returned_late';

    return (
      <View
        key={book.id}
        style={[
          styles.historyCard,
          isLate && styles.historyCardLate,
        ]}
      >
        {/* Status Badge */}
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: isLate ? '#F44336' : '#4CAF50' },
          ]}
        >
          <Icon
            name={isLate ? 'clock-alert' : 'check-circle'}
            size={14}
            color="white"
          />
          <Text style={styles.statusText}>
            {isLate ? 'Terlambat' : 'Tepat Waktu'}
          </Text>
        </View>

        {/* Delete Button */}
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteHistoryItem(book.id)}
        >
          <Icon name="close" size={18} color="#999" />
        </TouchableOpacity>

        <View style={styles.historyContent}>
          {/* Book Cover */}
          <TouchableOpacity
            onPress={() => router.push(`/Home/Detail?bookId=${book.bookId}`)}
          >
            <Image source={{ uri: book.bookCover }} style={styles.bookCover} />
          </TouchableOpacity>

          {/* Book Info */}
          <View style={styles.bookInfo}>
            <TouchableOpacity
              onPress={() => router.push(`/Home/Detail?bookId=${book.bookId}`)}
            >
              <Text style={styles.bookTitle} numberOfLines={2}>
                {book.bookTitle}
              </Text>
              <Text style={styles.bookAuthor} numberOfLines={1}>
                {book.bookAuthor}
              </Text>
            </TouchableOpacity>

            <View style={styles.categoryBadge}>
              <Icon name="book" size={12} color="#2196F3" />
              <Text style={styles.categoryText}>{book.bookCategory}</Text>
            </View>

            {/* Timeline */}
            <View style={styles.timeline}>
              <View style={styles.timelineItem}>
                <View style={styles.timelineDot} />
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineLabel}>Dipinjam</Text>
                  <Text style={styles.timelineDate}>{book.borrowDate}</Text>
                </View>
              </View>

              <View style={styles.timelineLine} />

              <View style={styles.timelineItem}>
                <View style={[
                  styles.timelineDot,
                  isLate && styles.timelineDotLate,
                ]} />
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineLabel}>Batas Kembali</Text>
                  <Text style={styles.timelineDate}>{book.returnDate}</Text>
                </View>
              </View>

              <View style={styles.timelineLine} />

              <View style={styles.timelineItem}>
                <View style={[
                  styles.timelineDot,
                  { backgroundColor: isLate ? '#F44336' : '#4CAF50' },
                ]} />
                <View style={styles.timelineContent}>
                  <Text style={styles.timelineLabel}>Dikembalikan</Text>
                  <Text style={[
                    styles.timelineDate,
                    { color: isLate ? '#F44336' : '#4CAF50', fontWeight: '700' },
                  ]}>
                    {book.actualReturnDate}
                  </Text>
                </View>
              </View>
            </View>

            {/* Notes */}
            {book.notes && (
              <View style={styles.notesContainer}>
                <Icon name="note-text" size={12} color="#999" />
                <Text style={styles.notesText} numberOfLines={2}>
                  {book.notes}
                </Text>
              </View>
            )}

            {/* Borrow Again Button */}
            <TouchableOpacity
              style={styles.borrowAgainButton}
              onPress={() => router.push(`/Home/Detail?bookId=${book.bookId}`)}
            >
              <Icon name="book-plus" size={16} color="#2196F3" />
              <Text style={styles.borrowAgainText}>Pinjam Lagi</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Riwayat Peminjaman</Text>
          <Text style={styles.headerSubtitle}>
            {stats.total} total riwayat
          </Text>
        </View>
        {historyBooks.length > 0 && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={clearHistory}
          >
            <Icon name="delete-sweep" size={24} color="#F44336" />
          </TouchableOpacity>
        )}
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
          <Icon name="book-clock" size={24} color="#2196F3" />
          <Text style={styles.statNumber}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#E8F5E9' }]}>
          <Icon name="check-circle" size={24} color="#4CAF50" />
          <Text style={styles.statNumber}>{stats.onTime}</Text>
          <Text style={styles.statLabel}>Tepat Waktu</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#FFEBEE' }]}>
          <Icon name="clock-alert" size={24} color="#F44336" />
          <Text style={styles.statNumber}>{stats.late}</Text>
          <Text style={styles.statLabel}>Terlambat</Text>
        </View>
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[
            styles.filterButtonText,
            filter === 'all' && styles.filterButtonTextActive,
          ]}>
            Semua
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterButton, filter === 'on_time' && styles.filterButtonActive]}
          onPress={() => setFilter('on_time')}
        >
          <Text style={[
            styles.filterButtonText,
            filter === 'on_time' && styles.filterButtonTextActive,
          ]}>
            Tepat Waktu
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterButton, filter === 'late' && styles.filterButtonActive]}
          onPress={() => setFilter('late')}
        >
          <Text style={[
            styles.filterButtonText,
            filter === 'late' && styles.filterButtonTextActive,
          ]}>
            Terlambat
          </Text>
        </TouchableOpacity>
      </View>

      {/* History List */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredHistory.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Icon name="book-clock-outline" size={80} color="#ddd" />
            <Text style={styles.emptyText}>
              {historyBooks.length === 0
                ? 'Belum ada riwayat peminjaman'
                : 'Tidak ada data untuk filter ini'}
            </Text>
            <Text style={styles.emptySubtext}>
              {historyBooks.length === 0
                ? 'Riwayat peminjaman Anda akan muncul di sini'
                : 'Coba pilih filter yang lain'}
            </Text>
            {historyBooks.length === 0 && (
              <TouchableOpacity
                style={styles.browseButton}
                onPress={() => router.push('/Home/DaftarBuku')}
              >
                <Icon name="book-search" size={20} color="white" />
                <Text style={styles.browseButtonText}>Jelajahi Buku</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.historyContainer}>
            {filteredHistory.map(renderHistoryItem)}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: 'white',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  clearButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFEBEE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  filterButtonActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  filterButtonText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: 'white',
  },
  scrollView: {
    flex: 1,
  },
  historyContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  historyCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  historyCardLate: {
    borderLeftColor: '#F44336',
  },
  statusBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
    zIndex: 2,
  },
  statusText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '700',
  },
  deleteButton: {
    position: 'absolute',
    top: 12,
    right: 100,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  historyContent: {
    flexDirection: 'row',
    gap: 16,
  },
  bookCover: {
    width: 70,
    height: 105,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  bookInfo: {
    flex: 1,
  },
  bookTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
    lineHeight: 20,
  },
  bookAuthor: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    fontStyle: 'italic',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    gap: 4,
    marginBottom: 12,
  },
  categoryText: {
    fontSize: 11,
    color: '#2196F3',
    fontWeight: '600',
  },
  timeline: {
    marginBottom: 12,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#2196F3',
  },
  timelineDotLate: {
    backgroundColor: '#FF9800',
  },
  timelineContent: {
    flex: 1,
  },
  timelineLabel: {
    fontSize: 11,
    color: '#999',
  },
  timelineDate: {
    fontSize: 12,
    color: '#333',
    fontWeight: '600',
  },
  timelineLine: {
    width: 2,
    height: 12,
    backgroundColor: '#e0e0e0',
    marginLeft: 4,
    marginVertical: 2,
  },
  notesContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: '#f8f9fa',
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  notesText: {
    flex: 1,
    fontSize: 11,
    color: '#666',
    lineHeight: 16,
  },
  borrowAgainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E3F2FD',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: '#BBDEFB',
  },
  borrowAgainText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2196F3',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    marginTop: 60,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 18,
    color: '#999',
    fontWeight: '600',
    textAlign: 'center',
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: 14,
    color: '#bbb',
    textAlign: 'center',
  },
  browseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2196F3',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 24,
    gap: 8,
  },
  browseButtonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
});