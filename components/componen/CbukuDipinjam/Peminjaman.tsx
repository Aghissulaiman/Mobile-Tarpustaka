import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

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
  status: 'menunggu konfirmasi' | 'sudah dikonfirmasi' | 'dipinjam' | 'dikembalikan' | 'overdue';
}

export default function Peminjaman() {
  const router = useRouter();
  const [borrowedBooks, setBorrowedBooks] = useState<BorrowedBook[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Auto-refresh saat screen focus
  useFocusEffect(
    useCallback(() => {
      loadBorrowedBooks();
    }, [])
  );

  const loadBorrowedBooks = async (silent = false) => {
    if (!silent) setLoading(true);

    try {
      // Ambil data dari AsyncStorage
      const STORAGE_KEY = '@borrowed_books';
      const storedBooks = await AsyncStorage.getItem(STORAGE_KEY);
      
      if (storedBooks) {
        const booksArray = JSON.parse(storedBooks);
        
        // Format data sesuai dengan interface BorrowedBook
        const formattedBooks = booksArray.map((item: any) => {
          // Hitung sisa hari
          const returnDateObj = new Date(item.returnDate);
          const today = new Date();
          const diffTime = returnDateObj.getTime() - today.getTime();
          let daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          // Pastikan tidak negatif
          if (daysRemaining < 0) daysRemaining = 0;

          // Konversi status dari 'active' ke 'dipinjam'
          let status: any = item.status;
          if (item.status === 'active') {
            status = 'dipinjam';
          } else if (item.status === 'menunggu konfirmasi') {
            status = 'menunggu konfirmasi';
          }

          return {
            id: item.id || `${item.bookId}_${Date.now()}`,
            bookId: item.bookId || item.id,
            bookTitle: item.bookTitle || 'Judul tidak diketahui',
            bookAuthor: item.bookAuthor || 'Penulis tidak diketahui',
            bookCover: item.bookCover || 'https://via.placeholder.com/150x200',
            bookCategory: item.bookCategory || 'Kategori tidak diketahui',
            borrowDate: item.borrowDate || new Date().toLocaleDateString('id-ID'),
            returnDate: item.returnDate || new Date().toLocaleDateString('id-ID'),
            daysRemaining: item.daysRemaining || daysRemaining,
            duration: item.duration || `${item.daysRemaining || daysRemaining} hari`,
            notes: item.notes || '',
            status: status,
          };
        });

        // Sort by latest first (yang paling baru di atas)
        const sortedBooks = formattedBooks.sort((a: BorrowedBook, b: BorrowedBook) => {
          // Coba sort berdasarkan timestamp di ID
          const idA = a.id.split('_').pop() || '0';
          const idB = b.id.split('_').pop() || '0';
          return parseInt(idB) - parseInt(idA);
        });

        setBorrowedBooks(sortedBooks);
      } else {
        setBorrowedBooks([]);
      }
    } catch (error) {
      console.error('Error loading borrowed books:', error);
      if (!silent) {
        Alert.alert('Error', 'Gagal memuat data peminjaman');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBorrowedBooks();
    setRefreshing(false);
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'menunggu konfirmasi':
        return {
          color: '#FF9800',
          icon: 'clock-outline',
          text: 'Menunggu Konfirmasi',
          bgColor: '#FFF3E0',
        };
      case 'sudah dikonfirmasi':
        return {
          color: '#2196F3',
          icon: 'check-circle',
          text: 'Terkonfirmasi',
          bgColor: '#E3F2FD',
        };
      case 'dipinjam':
        return {
          color: '#4CAF50',
          icon: 'book-check',
          text: 'Sedang Dipinjam',
          bgColor: '#E8F5E9',
        };
      case 'dikembalikan':
        return {
          color: '#9C27B0',
          icon: 'check-all',
          text: 'Dikembalikan',
          bgColor: '#F3E5F5',
        };
      case 'overdue':
        return {
          color: '#F44336',
          icon: 'alert-circle',
          text: 'Terlambat',
          bgColor: '#FFEBEE',
        };
      default:
        return {
          color: '#666',
          icon: 'help-circle',
          text: status,
          bgColor: '#f5f5f5',
        };
    }
  };

  const handleReturnBook = async (book: BorrowedBook) => {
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
              // Update status di AsyncStorage
              const STORAGE_KEY = '@borrowed_books';
              const storedBooks = await AsyncStorage.getItem(STORAGE_KEY);
              
              if (storedBooks) {
                const booksArray = JSON.parse(storedBooks);
                
                // Update status buku menjadi 'dikembalikan'
                const updatedBooks = booksArray.map((item: any) => 
                  item.id === book.id ? { ...item, status: 'dikembalikan' } : item
                );
                
                await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBooks));
                Alert.alert('Berhasil!', 'Buku berhasil dikembalikan');
                loadBorrowedBooks();
              }
            } catch (error) {
              console.error('Error returning book:', error);
              Alert.alert('Error', 'Gagal mengembalikan buku');
            }
          },
        },
      ]
    );
  };

  const handleDeleteBook = async (book: BorrowedBook) => {
    Alert.alert(
      'Hapus Peminjaman',
      `Apakah Anda yakin ingin menghapus peminjaman buku "${book.bookTitle}"?`,
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              const STORAGE_KEY = '@borrowed_books';
              const storedBooks = await AsyncStorage.getItem(STORAGE_KEY);
              
              if (storedBooks) {
                const booksArray = JSON.parse(storedBooks);
                
                // Hapus buku dari array
                const updatedBooks = booksArray.filter((item: any) => item.id !== book.id);
                
                await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBooks));
                Alert.alert('Berhasil!', 'Peminjaman berhasil dihapus');
                loadBorrowedBooks();
              }
            } catch (error) {
              console.error('Error deleting book:', error);
              Alert.alert('Error', 'Gagal menghapus peminjaman');
            }
          },
        },
      ]
    );
  };

  const renderBorrowedBook = (book: BorrowedBook) => {
    const statusConfig = getStatusConfig(book.status);

    return (
      <View key={book.id} style={styles.bookCard}>
        {/* Status Badge */}
        <View style={[styles.statusBadge, { backgroundColor: statusConfig.color }]}>
          <Icon name={statusConfig.icon} size={14} color="white" />
          <Text style={styles.statusText}>{statusConfig.text}</Text>
        </View>

        <View style={styles.bookContent}>
          {/* Book Cover */}
          <Image source={{ uri: book.bookCover }} style={styles.bookCover} />

          {/* Book Info */}
          <View style={styles.bookInfo}>
            <Text style={styles.bookTitle} numberOfLines={2}>
              {book.bookTitle}
            </Text>
            <Text style={styles.bookAuthor} numberOfLines={1}>
              {book.bookAuthor}
            </Text>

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
                <Icon name="calendar-end" size={14} color={statusConfig.color} />
                <Text style={styles.dateLabel}>Kembali:</Text>
                <Text style={styles.dateValue}>{book.returnDate}</Text>
              </View>

              {/* Sisa Waktu untuk buku yang masih dipinjam */}
              {book.status === 'dipinjam' && book.daysRemaining > 0 && (
                <View style={styles.dateItem}>
                  <Icon name="clock" size={14} color={book.daysRemaining <= 3 ? '#F44336' : '#4CAF50'} />
                  <Text style={styles.dateLabel}>Sisa Waktu:</Text>
                  <Text style={[styles.dateValue, { 
                    color: book.daysRemaining <= 3 ? '#F44336' : '#333',
                    fontWeight: 'bold' 
                  }]}>
                    {book.daysRemaining} hari
                  </Text>
                </View>
              )}
            </View>

            {/* Notes */}
            {book.notes && book.notes.trim() !== '' && (
              <View style={styles.notesContainer}>
                <Icon name="note-text" size={12} color="#999" />
                <Text style={styles.notesText} numberOfLines={2}>
                  {book.notes}
                </Text>
              </View>
            )}

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              {book.status === 'dipinjam' && (
                <TouchableOpacity
                  style={styles.returnButton}
                  onPress={() => handleReturnBook(book)}
                >
                  <Icon name="check-circle" size={16} color="white" />
                  <Text style={styles.returnButtonText}>Kembalikan</Text>
                </TouchableOpacity>
              )}
              
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDeleteBook(book)}
              >
                <Icon name="delete" size={16} color="#F44336" />
                <Text style={styles.deleteButtonText}>Hapus</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Buku Dipinjam</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Memuat data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Buku Dipinjam</Text>
          <Text style={styles.headerSubtitle}>
            {borrowedBooks.length} buku dalam proses
          </Text>
        </View>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={onRefresh}
          disabled={refreshing}
        >
          <Icon
            name="refresh"
            size={24}
            color="#2196F3"
          />
        </TouchableOpacity>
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
            <Text style={styles.emptyText}>Belum ada peminjaman</Text>
            <Text style={styles.emptySubtext}>
              Pinjam buku favorit Anda sekarang!
            </Text>
            <TouchableOpacity
              style={styles.browseButton}
              onPress={() => router.push('/Home')}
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
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#666',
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
    zIndex: 10,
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
    marginBottom: 4,
  },
  dateLabel: {
    fontSize: 12,
    color: '#666',
    width: 70,
  },
  dateValue: {
    fontSize: 12,
    color: '#333',
    fontWeight: '600',
    flex: 1,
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
  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFEBEE',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  deleteButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F44336',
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