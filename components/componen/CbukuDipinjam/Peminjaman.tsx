import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  Alert,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface BorrowedBook {
  id: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  bookCover: string;
  bookCategory: string;
  borrowDate: string;
  returnDate: string;
  daysRemaining: number;
  duration: string;
  notes?: string;
  status: 'active' | 'overdue';
}

const STORAGE_KEY = '@borrowed_books';

export default function Peminjaman() {
  const router = useRouter();
  const [borrowedBooks, setBorrowedBooks] = useState<BorrowedBook[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadBorrowedBooks();
  }, []);

  const loadBorrowedBooks = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const books = JSON.parse(stored);
        // Calculate days remaining
        const updatedBooks = books.map((book: BorrowedBook) => {
          const returnDate = new Date(book.returnDate);
          const today = new Date();
          const diffTime = returnDate.getTime() - today.getTime();
          const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          return {
            ...book,
            daysRemaining,
            status: daysRemaining < 0 ? 'overdue' : 'active',
          };
        });
        setBorrowedBooks(updatedBooks);
      }
    } catch (error) {
      console.error('Error loading borrowed books:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBorrowedBooks();
    setRefreshing(false);
  };

  const handleReturnBook = (book: BorrowedBook) => {
    Alert.alert(
      'Konfirmasi Pengembalian',
      `Apakah Anda yakin ingin mengembalikan buku "${book.bookTitle}"?`,
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Kembalikan',
          style: 'default',
          onPress: async () => {
            try {
              // Remove from borrowed books
              const updatedBooks = borrowedBooks.filter(b => b.id !== book.id);
              await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBooks));
              
              // Add to history
              const historyKey = '@borrow_history';
              const historyStored = await AsyncStorage.getItem(historyKey);
              const history = historyStored ? JSON.parse(historyStored) : [];
              
              const historyItem = {
                ...book,
                returnedDate: new Date().toISOString(),
                actualReturnDate: new Date().toLocaleDateString('id-ID'),
                status: book.status === 'overdue' ? 'returned_late' : 'returned_on_time',
              };
              
              history.unshift(historyItem);
              await AsyncStorage.setItem(historyKey, JSON.stringify(history));
              
              // Update state
              setBorrowedBooks(updatedBooks);
              
              Alert.alert(
                'Berhasil!',
                'Buku berhasil dikembalikan. Terima kasih telah meminjam buku di perpustakaan kami.',
                [{ text: 'OK' }]
              );
            } catch (error) {
              console.error('Error returning book:', error);
              Alert.alert('Error', 'Gagal mengembalikan buku');
            }
          },
        },
      ]
    );
  };

  const handleExtend = (book: BorrowedBook) => {
    Alert.alert(
      'Perpanjang Peminjaman',
      `Fitur perpanjangan akan segera tersedia untuk buku "${book.bookTitle}"`,
      [{ text: 'OK' }]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'overdue':
        return '#F44336';
      case 'active':
        return '#4CAF50';
      default:
        return '#666';
    }
  };

  const getStatusText = (book: BorrowedBook) => {
    if (book.status === 'overdue') {
      return `Terlambat ${Math.abs(book.daysRemaining)} hari`;
    }
    if (book.daysRemaining === 0) {
      return 'Jatuh tempo hari ini';
    }
    if (book.daysRemaining <= 3) {
      return `${book.daysRemaining} hari lagi`;
    }
    return `${book.daysRemaining} hari lagi`;
  };

  const renderBorrowedBook = (book: BorrowedBook) => {
    const isOverdue = book.status === 'overdue';
    const isNearDue = book.daysRemaining <= 3 && book.daysRemaining >= 0;

    return (
      <View
        key={book.id}
        style={[
          styles.bookCard,
          isOverdue && styles.bookCardOverdue,
          isNearDue && styles.bookCardWarning,
        ]}
      >
        {/* Status Badge */}
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(book.status) },
          ]}
        >
          <Icon
            name={isOverdue ? 'alert-circle' : 'clock-outline'}
            size={14}
            color="white"
          />
          <Text style={styles.statusText}>{getStatusText(book)}</Text>
        </View>

        <View style={styles.bookContent}>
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

            {/* Dates Info */}
            <View style={styles.datesContainer}>
              <View style={styles.dateItem}>
                <Icon name="calendar-start" size={14} color="#666" />
                <Text style={styles.dateLabel}>Pinjam:</Text>
                <Text style={styles.dateValue}>{book.borrowDate}</Text>
              </View>
              <View style={styles.dateItem}>
                <Icon
                  name="calendar-end"
                  size={14}
                  color={isOverdue ? '#F44336' : '#4CAF50'}
                />
                <Text style={styles.dateLabel}>Kembali:</Text>
                <Text
                  style={[
                    styles.dateValue,
                    isOverdue && { color: '#F44336', fontWeight: '700' },
                  ]}
                >
                  {book.returnDate}
                </Text>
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

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.extendButton}
                onPress={() => handleExtend(book)}
              >
                <Icon name="clock-plus-outline" size={16} color="#FF9800" />
                <Text style={styles.extendButtonText}>Perpanjang</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.returnButton}
                onPress={() => handleReturnBook(book)}
              >
                <Icon name="check-circle" size={16} color="white" />
                <Text style={styles.returnButtonText}>Kembalikan</Text>
              </TouchableOpacity>
            </View>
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
          <Text style={styles.headerTitle}>Buku Dipinjam</Text>
          <Text style={styles.headerSubtitle}>
            {borrowedBooks.length} buku sedang dipinjam
          </Text>
        </View>
        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => router.push('/Home/History')}
        >
          <Icon name="history" size={24} color="#2196F3" />
        </TouchableOpacity>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
          <Icon name="book-check" size={24} color="#2196F3" />
          <Text style={styles.statNumber}>{borrowedBooks.length}</Text>
          <Text style={styles.statLabel}>Total Pinjam</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
          <Icon name="clock-alert" size={24} color="#FF9800" />
          <Text style={styles.statNumber}>
            {borrowedBooks.filter(b => b.daysRemaining <= 3 && b.daysRemaining >= 0).length}
          </Text>
          <Text style={styles.statLabel}>Segera Jatuh Tempo</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#FFEBEE' }]}>
          <Icon name="alert-circle" size={24} color="#F44336" />
          <Text style={styles.statNumber}>
            {borrowedBooks.filter(b => b.status === 'overdue').length}
          </Text>
          <Text style={styles.statLabel}>Terlambat</Text>
        </View>
      </View>

      {/* Books List */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {borrowedBooks.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Icon name="book-off-outline" size={80} color="#ddd" />
            <Text style={styles.emptyText}>Belum ada buku yang dipinjam</Text>
            <Text style={styles.emptySubtext}>
              Pinjam buku favorit Anda sekarang!
            </Text>
            <TouchableOpacity
              style={styles.browseButton}
              onPress={() => router.push('/Home/DaftarBuku')}
            >
              <Icon name="book-search" size={20} color="white" />
              <Text style={styles.browseButtonText}>Jelajahi Buku</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.booksContainer}>
            {borrowedBooks.map(renderBorrowedBook)}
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
  historyButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E3F2FD',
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
  scrollView: {
    flex: 1,
  },
  booksContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  bookCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  bookCardWarning: {
    borderLeftColor: '#FF9800',
  },
  bookCardOverdue: {
    borderLeftColor: '#F44336',
    backgroundColor: '#FFF5F5',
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
  },
  statusText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '700',
  },
  bookContent: {
    flexDirection: 'row',
    gap: 16,
  },
  bookCover: {
    width: 80,
    height: 120,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  bookInfo: {
    flex: 1,
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
    lineHeight: 22,
  },
  bookAuthor: {
    fontSize: 13,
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
  datesContainer: {
    gap: 6,
    marginBottom: 12,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateLabel: {
    fontSize: 12,
    color: '#666',
  },
  dateValue: {
    fontSize: 12,
    color: '#333',
    fontWeight: '600',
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
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  extendButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF3E0',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: '#FFE0B2',
  },
  extendButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FF9800',
  },
  returnButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  returnButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'white',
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