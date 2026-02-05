import React, { useState, useEffect } from 'react';
import {
  Image,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';

const { width } = Dimensions.get('window');

const DetailBuku = () => {
  const router = useRouter();
  const { bookId, bookData } = useLocalSearchParams();
  
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);

  // API URL - gunakan ID dari parameter atau ambil dari API langsung
  const API_URL = `https://books-api-green.vercel.app/books/${bookId || ''}`;

  // Fungsi untuk fetch data buku
  const fetchBookData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Jika ada bookData dari parameter (dikirim dari DaftarBuku)
      if (bookData) {
        try {
          const parsedData = JSON.parse(bookData);
          // Transform data dari API ke format yang diharapkan
          const transformedBook = {
            id: parsedData.id?.toString() || '1',
            title: parsedData.title || 'Judul tidak tersedia',
            author: parsedData.author || 'Penulis tidak diketahui',
            cover: parsedData.image || 'https://via.placeholder.com/150x200?text=No+Cover',
            category: parsedData.category || 'Umum',
            description: parsedData.description || 'Tidak ada deskripsi tersedia.',
            year: parsedData.year || 'Tidak diketahui',
            publisher: parsedData.publisher || 'Tidak diketahui',
            pages: parsedData.pages || 'Tidak diketahui',
            language: parsedData.language || 'Indonesia',
            isbn: parsedData.isbn || 'Tidak ada',
            stock: parsedData.stock || 0,
            condition: parsedData.condition || 'Baik',
            // Tambahkan field default untuk yang tidak ada di API
            difficulty: parsedData.condition === 'Baik' ? 'Mudah' : 
                       parsedData.condition === 'Sedang' ? 'Sedang' : 'Sulit',
            rating: 4.5, // Default rating
            readingTime: parsedData.pages 
              ? `${Math.ceil(Number(parsedData.pages) / 10)} min`
              : '30 min',
            genre: parsedData.category || 'Fiksi',
            // Simpan data original
            originalData: parsedData
          };
          setBook(transformedBook);
          setLoading(false);
          return;
        } catch (parseError) {
          console.log('Error parsing bookData:', parseError);
        }
      }

      // Jika tidak ada bookData, fetch dari API menggunakan ID
      if (bookId) {
        const response = await fetch(API_URL);
        
        if (!response.ok) {
          throw new Error(`Gagal mengambil data. Status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Transform data dari API ke format yang diharapkan
        const transformedBook = {
          id: data.id?.toString() || '1',
          title: data.title || 'Judul tidak tersedia',
          author: data.author || 'Penulis tidak diketahui',
          cover: data.image || 'https://via.placeholder.com/150x200?text=No+Cover',
          category: data.category || 'Umum',
          description: data.description || 'Tidak ada deskripsi tersedia.',
          year: data.year || 'Tidak diketahui',
          publisher: data.publisher || 'Tidak diketahui',
          pages: data.pages || 'Tidak diketahui',
          language: data.language || 'Indonesia',
          isbn: data.isbn || 'Tidak ada',
          stock: data.stock || 0,
          condition: data.condition || 'Baik',
          difficulty: data.condition === 'Baik' ? 'Mudah' : 
                     data.condition === 'Sedang' ? 'Sedang' : 'Sulit',
          rating: 4.5, // Default rating
          readingTime: data.pages 
            ? `${Math.ceil(Number(data.pages) / 10)} min`
            : '30 min',
          genre: data.category || 'Fiksi',
          // Untuk field yang tidak ada di API, kita buat default
          characters: data.characters || [],
          chapters: data.chapters || [],
          awards: data.awards || [],
          funFacts: data.funFacts || [],
          originalData: data
        };
        
        setBook(transformedBook);
      }
    } catch (err) {
      console.error('Error fetching book details:', err);
      setError('Gagal memuat detail buku. Coba lagi nanti.');
      
      // Fallback: coba fetch semua buku dan cari yang sesuai
      if (bookId) {
        try {
          const allBooksResponse = await fetch('https://books-api-green.vercel.app/books');
          if (allBooksResponse.ok) {
            const allBooks = await allBooksResponse.json();
            const foundBook = allBooks.find(b => b.id.toString() === bookId.toString());
            if (foundBook) {
              const transformedBook = {
                id: foundBook.id?.toString(),
                title: foundBook.title,
                author: foundBook.author,
                cover: foundBook.image,
                category: foundBook.category,
                description: foundBook.description,
                year: foundBook.year,
                publisher: foundBook.publisher,
                pages: foundBook.pages,
                difficulty: foundBook.condition === 'Baik' ? 'Mudah' : 
                           foundBook.condition === 'Sedang' ? 'Sedang' : 'Sulit',
                rating: 4.5,
                readingTime: foundBook.pages 
                  ? `${Math.ceil(Number(foundBook.pages) / 10)} min`
                  : '30 min',
                genre: foundBook.category,
                originalData: foundBook
              };
              setBook(transformedBook);
              setError(null);
            }
          }
        } catch (fallbackError) {
          console.error('Fallback also failed:', fallbackError);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookData();
  }, [bookId, bookData]);

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
  };

  const handleBorrowBook = () => {
    if (!book) return;
    
    // Navigasi ke halaman konfirmasi peminjaman
    router.push({
      pathname: '/Home/Peminjaman',
      params: {
        bookId: book.id,
        bookTitle: book.title,  
        bookAuthor: book.author,
        bookCover: book.cover,
        bookCategory: book.category,
      }
    });
  };

  const shareBook = async () => {
    if (!book) return;
    
    try {
      await Share.share({
        message: `${book.title} oleh ${book.author}\n\n${book.description?.substring(0, 150) || 'Deskripsi buku ini...'}...\n\nKategori: ${book.category}`,
        title: `Rekomendasi Buku: ${book.title}`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  // LOADING STATE
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Icon name="arrow-left" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Detail Buku</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Memuat detail buku...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ERROR STATE atau buku tidak ditemukan
  if (error || !book) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Icon name="arrow-left" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Detail Buku</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.emptyContainer}>
          <Icon name="book-alert" size={60} color="#ccc" />
          <Text style={styles.emptyText}>
            {error || 'Buku tidak ditemukan'}
          </Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Kembali ke Daftar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: '#4CAF50', marginTop: 10 }]}
            onPress={fetchBookData}
          >
            <Text style={styles.backButtonText}>Coba Lagi</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <Icon name="arrow-left" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detail Buku</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={shareBook} style={styles.headerButton}>
            <Icon name="share-variant" size={22} color="#333" />
          </TouchableOpacity>
          <TouchableOpacity onPress={toggleFavorite} style={styles.headerButton}>
            <Icon
              name={isFavorite ? "heart" : "heart-outline"}
              size={22}
              color={isFavorite ? "#FF4081" : "#333"}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Cover Image */}
        <View style={styles.coverContainer}>
          <Image 
            source={{ uri: book.cover }} 
            style={styles.bookCover}
            resizeMode="cover"
          />
          <View style={styles.coverGradient} />
        </View>

        {/* Book Info */}
        <View style={styles.content}>
          <Text style={styles.bookTitle}>{book.title}</Text>
          <Text style={styles.bookAuthor}>oleh {book.author}</Text>
          
          {/* Reading Time */}
          <View style={styles.readingTimeSection}>
            <Icon name="clock-outline" size={18} color="#666" />
            <Text style={styles.readingTimeText}>⏱️ {book.readingTime}</Text>
          </View>

          {/* Categories & Difficulty */}
          <View style={styles.tagsContainer}>
            <View style={styles.categoryTag}>
              <Icon name="book" size={14} color="#2196F3" />
              <Text style={styles.categoryTagText}>{book.category}</Text>
            </View>
            
            <View style={[
              styles.difficultyTag,
              { 
                backgroundColor: book.difficulty === 'Mudah' ? '#E8F5E9' :
                                book.difficulty === 'Sedang' ? '#FFF3E0' : '#FFEBEE'
              }
            ]}>
              <Text style={[
                styles.difficultyTagText,
                { 
                  color: book.difficulty === 'Mudah' ? '#4CAF50' :
                         book.difficulty === 'Sedang' ? '#FF9800' : '#F44336'
                }
              ]}>
                {book.difficulty}
              </Text>
            </View>
            
            <View style={styles.genreTag}>
              <Icon name="tag" size={14} color="#9C27B0" />
              <Text style={styles.genreTagText}>{book.genre}</Text>
            </View>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="text" size={20} color="#2196F3" />
              <Text style={styles.sectionTitle}>Deskripsi</Text>
            </View>
            <Text style={styles.description}>{book.description}</Text>
          </View>

          {/* Book Details */}
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Icon name="calendar" size={22} color="#666" />
              <View>
                <Text style={styles.detailLabel}>Tahun Terbit</Text>
                <Text style={styles.detailValue}>{book.year}</Text>
              </View>
            </View>
            
            <View style={styles.detailItem}>
              <Icon name="publish" size={22} color="#666" />
              <View>
                <Text style={styles.detailLabel}>Penerbit</Text>
                <Text style={styles.detailValue}>{book.publisher}</Text>
              </View>
            </View>
            
            <View style={styles.detailItem}>
              <Icon name="file-document" size={22} color="#666" />
              <View>
                <Text style={styles.detailLabel}>Halaman</Text>
                <Text style={styles.detailValue}>{book.pages} hlm</Text>
              </View>
            </View>
            
            <View style={styles.detailItem}>
              <Icon name="flag" size={22} color="#666" />
              <View>
                <Text style={styles.detailLabel}>Bahasa</Text>
                <Text style={styles.detailValue}>{book.language}</Text>
              </View>
            </View>
            
            <View style={styles.detailItem}>
              <Icon name="barcode" size={22} color="#666" />
              <View>
                <Text style={styles.detailLabel}>ISBN</Text>
                <Text style={styles.detailValue}>{book.isbn}</Text>
              </View>
            </View>
            
            <View style={styles.detailItem}>
              <Icon name="package-variant" size={22} color="#666" />
              <View>
                <Text style={styles.detailLabel}>Stok</Text>
                <Text style={styles.detailValue}>{book.stock} buku</Text>
              </View>
            </View>
            
            <View style={styles.detailItem}>
              <Icon name="check-circle" size={22} color="#666" />
              <View>
                <Text style={styles.detailLabel}>Kondisi</Text>
                <Text style={styles.detailValue}>{book.condition}</Text>
              </View>
            </View>
            
            <View style={styles.detailItem}>
              <Icon name="clock-outline" size={22} color="#666" />
              <View>
                <Text style={styles.detailLabel}>Waktu Baca</Text>
                <Text style={styles.detailValue}>{book.readingTime}</Text>
              </View>
            </View>
          </View>

          {/* Note: Characters, Chapters, Awards, FunFacts tidak ada di API asli
              Jadi kita skip bagian ini atau buat dengan data kosong */}

          {/* Rating Section (tambahan) */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="star" size={20} color="#FFD700" />
              <Text style={styles.sectionTitle}>Rating Buku</Text>
            </View>
            <View style={styles.ratingContainer}>
              <View style={styles.ratingStars}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Icon
                    key={star}
                    name={star <= Math.floor(book.rating) ? "star" : "star-outline"}
                    size={24}
                    color="#FFD700"
                  />
                ))}
              </View>
              <Text style={styles.ratingText}>{book.rating}/5.0</Text>
            </View>
          </View>

          {/* Additional Info */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="information" size={20} color="#2196F3" />
              <Text style={styles.sectionTitle}>Informasi Tambahan</Text>
            </View>
            <View style={styles.infoList}>
              <View style={styles.infoItem}>
                <Icon name="shield-check" size={18} color="#4CAF50" />
                <Text style={styles.infoText}>
                  Buku ini tersedia untuk dipinjam
                </Text>
              </View>
              <View style={styles.infoItem}>
                <Icon name="clock-alert" size={18} color="#FF9800" />
                <Text style={styles.infoText}>
                  Maksimal peminjaman: 7 hari
                </Text>
              </View>
              <View style={styles.infoItem}>
                <Icon name="book-multiple" size={18} color="#9C27B0" />
                <Text style={styles.infoText}>
                  Kategori: {book.category}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionBar}>
        <TouchableOpacity 
          style={styles.wishlistButton}
          onPress={toggleFavorite}
        >
          <Icon
            name={isFavorite ? "heart" : "heart-outline"}
            size={24}
            color={isFavorite ? "#FF4081" : "#333"}
          />
        </TouchableOpacity>
        
        {/* Tombol Pinjam Buku */}
        <TouchableOpacity 
          style={[styles.borrowButton, book.stock <= 0 && styles.disabledButton]}
          onPress={handleBorrowBook}
          disabled={book.stock <= 0}
        >
          <Icon
            name="book-arrow-right"
            size={22}
            color="white"
          />
          <Text style={styles.borrowButtonText}>
            {book.stock > 0 ? 'Pinjam Buku' : 'Stok Habis'}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.readButton}>
          <Icon name="book-open-variant" size={20} color="white" />
          <Text style={styles.readButtonText}>Baca Online</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  headerButton: {
    padding: 4,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  coverContainer: {
    position: 'relative',
    height: 280,
  },
  bookCover: {
    width: '100%',
    height: '100%',
  },
  coverGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  content: {
    backgroundColor: 'white',
    marginTop: -20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 30,
  },
  bookTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
    lineHeight: 32,
  },
  bookAuthor: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
  },
  readingTimeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 6,
  },
  readingTimeText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  categoryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  categoryTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2196F3',
  },
  difficultyTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  difficultyTagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  genreTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3E5F5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  genreTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9C27B0',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  description: {
    fontSize: 15,
    lineHeight: 24,
    color: '#555',
    textAlign: 'justify',
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: '45%',
    gap: 12,
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 12,
  },
  detailLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
  },
  ratingStars: {
    flexDirection: 'row',
    gap: 4,
  },
  ratingText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  infoList: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#555',
  },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    gap: 12,
  },
  wishlistButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#eee',
  },
  borrowButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 10,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  borrowButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  readButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 10,
  },
  readButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 18,
    color: '#999',
    textAlign: 'center',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default DetailBuku;