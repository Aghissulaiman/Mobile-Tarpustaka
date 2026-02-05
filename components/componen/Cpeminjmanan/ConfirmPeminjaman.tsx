import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const ConfirmPeminjaman = () => {
  const router = useRouter();
  const params = useLocalSearchParams();

  // State untuk data buku
  const [bookData, setBookData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);

  // Data form
  const [lamaPinjam, setLamaPinjam] = useState('7');
  const [tanggalPinjam, setTanggalPinjam] = useState(new Date().toLocaleDateString('id-ID'));
  const [catatan, setCatatan] = useState('');

  // Data opsi lama pinjam
  const pinjamOptions = [
    { label: '7 Hari', value: '7' },
    { label: '14 Hari', value: '14' },
    { label: '30 Hari', value: '30' },
    { label: '60 Hari', value: '60' },
  ];

  // Load data buku dari parameter atau fetch dari API
  useEffect(() => {
    const loadData = async () => {
      try {
        // Coba ambil bookData dari parameter (dikirim dari DetailBuku)
        if (params.bookData) {
          try {
            const parsedData = JSON.parse(params.bookData);
            const bookInfo = {
              id: parsedData.id?.toString() || params.bookId,
              title: parsedData.title || params.bookTitle || 'Judul Buku Tidak Tersedia',
              author: parsedData.author || params.bookAuthor || 'Penulis Tidak Tersedia',
              cover: parsedData.image || params.bookCover || 'https://via.placeholder.com/150x200?text=No+Cover',
              category: parsedData.category || params.bookCategory || 'Kategori Tidak Tersedia',
              stock: parsedData.stock || 0,
              condition: parsedData.condition || 'Baik',
              // Simpan data lengkap untuk referensi
              originalData: parsedData
            };
            setBookData(bookInfo);
          } catch (parseError) {
            console.error('Error parsing bookData:', parseError);
          }
        } else if (params.bookId) {
          // Jika hanya ada bookId, fetch dari API
          try {
            const response = await fetch(`https://books-api-green.vercel.app/books/${params.bookId}`);
            if (response.ok) {
              const data = await response.json();
              const bookInfo = {
                id: data.id?.toString(),
                title: data.title || 'Judul Buku Tidak Tersedia',
                author: data.author || 'Penulis Tidak Tersedia',
                cover: data.image || 'https://via.placeholder.com/150x200?text=No+Cover',
                category: data.category || 'Kategori Tidak Tersedia',
                stock: data.stock || 0,
                condition: data.condition || 'Baik',
                originalData: data
              };
              setBookData(bookInfo);
            }
          } catch (fetchError) {
            console.error('Error fetching book:', fetchError);
          }
        }

        // Load user data dari AsyncStorage
        const savedUser = await AsyncStorage.getItem('@user_data');
        if (savedUser) {
          setUserData(JSON.parse(savedUser));
        } else {
          // Default user data jika belum ada
          const defaultUser = {
            name: "Andi Wijaya",
            email: "andi.wijaya@email.com",
            phone: "+62 812-3456-7890",
            memberId: "MBR-2024-00123",
            address: "Jl. Merdeka No. 123, Jakarta",
          };
          setUserData(defaultUser);
          await AsyncStorage.setItem('@user_data', JSON.stringify(defaultUser));
        }

      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [params]);

  const handleConfirmBorrow = async () => {
    if (!bookData) {
      Alert.alert('Error', 'Data buku tidak tersedia');
      return;
    }

    if (bookData.stock <= 0) {
      Alert.alert('Stok Habis', `Maaf, buku "${bookData.title}" sedang tidak tersedia untuk dipinjam.`);
      return;
    }

    Alert.alert(
      'Konfirmasi Peminjaman',
      `Apakah Anda yakin ingin meminjam buku "${bookData.title}" untuk ${lamaPinjam} hari?`,
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Konfirmasi',
          onPress: async () => {
            try {
              // Calculate dates
              const borrowDate = new Date();
              const returnDate = new Date();
              returnDate.setDate(borrowDate.getDate() + parseInt(lamaPinjam));

              // Create borrowed book object
              const borrowedBook = {
                id: `${bookData.id}_${Date.now()}`, // Unique ID
                bookId: bookData.id,
                bookTitle: bookData.title,
                bookAuthor: bookData.author,
                bookCover: bookData.cover,
                bookCategory: bookData.category,
                borrowDate: borrowDate.toISOString(),
                formattedBorrowDate: borrowDate.toLocaleDateString('id-ID'),
                returnDate: returnDate.toISOString(),
                formattedReturnDate: returnDate.toLocaleDateString('id-ID'),
                daysRemaining: parseInt(lamaPinjam),
                duration: `${lamaPinjam} hari`,
                notes: catatan || undefined,
                status: 'active',
                createdAt: new Date().toISOString(),
                // Tambahan dari API data
                bookCondition: bookData.condition,
                userNotes: catatan,
              };

              // Get existing borrowed books
              const STORAGE_KEY = '@borrowed_books';
              const existingBooks = await AsyncStorage.getItem(STORAGE_KEY);
              const booksArray = existingBooks ? JSON.parse(existingBooks) : [];

              // Add new book to array
              booksArray.push(borrowedBook);

              // Save back to AsyncStorage
              await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(booksArray));

              // Update stok di AsyncStorage (simulasi pengurangan stok)
              const STORAGE_STOCK_KEY = '@book_stock_updates';
              const stockUpdates = await AsyncStorage.getItem(STORAGE_STOCK_KEY);
              const stockArray = stockUpdates ? JSON.parse(stockUpdates) : [];
              
              stockArray.push({
                bookId: bookData.id,
                bookTitle: bookData.title,
                stockChange: -1, // mengurangi 1 stok
                timestamp: new Date().toISOString(),
                previousStock: bookData.stock
              });
              
              await AsyncStorage.setItem(STORAGE_STOCK_KEY, JSON.stringify(stockArray));

              Alert.alert(
                'Berhasil!',
                `Peminjaman buku "${bookData.title}" berhasil diproses.\n\nBuku akan muncul di daftar buku yang dipinjam.`,
                [
                  {
                    text: 'Lihat Peminjaman',
                    onPress: () => {
                      router.push('/Home/Peminjaman');
                    },
                  },
                  {
                    text: 'Kembali ke Detail',
                    onPress: () => {
                      router.back();
                    },
                    style: 'default',
                  },
                ]
              );
            } catch (error) {
              console.error('Error saving borrowed book:', error);
              Alert.alert(
                'Error',
                'Terjadi kesalahan saat menyimpan data peminjaman. Silakan coba lagi.'
              );
            }
          },
        },
      ]
    );
  };

  // LOADING STATE
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
            <Icon name="arrow-left" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Konfirmasi Peminjaman</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Memuat data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ERROR STATE - tidak ada data buku
  if (!bookData || !params.bookId) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
            <Icon name="arrow-left" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Konfirmasi Peminjaman</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={60} color="#F44336" />
          <Text style={styles.errorTitle}>Data Buku Tidak Ditemukan</Text>
          <Text style={styles.errorMessage}>
            Tidak ada informasi buku yang tersedia untuk konfirmasi peminjaman.
          </Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Kembali</Text>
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
        <Text style={styles.headerTitle}>Konfirmasi Peminjaman</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Section: Informasi Buku */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="book-information-variant" size={22} color="#2196F3" />
            <Text style={styles.sectionTitle}>Informasi Buku</Text>
          </View>
          
          <View style={styles.bookInfoCard}>
            <Image 
              source={{ uri: bookData.cover }} 
              style={styles.bookCoverSmall}
            />
            <View style={styles.bookDetails}>
              <Text style={styles.bookTitle}>{bookData.title}</Text>
              <Text style={styles.bookAuthor}>{bookData.author}</Text>
              
              <View style={styles.bookMetaInfo}>
                <View style={styles.categoryBadge}>
                  <Icon name="book" size={14} color="#2196F3" />
                  <Text style={styles.categoryText}>{bookData.category}</Text>
                </View>
                
                <View style={[
                  styles.stockBadge,
                  { backgroundColor: bookData.stock > 0 ? '#E8F5E9' : '#FFEBEE' }
                ]}>
                  <Icon 
                    name={bookData.stock > 0 ? "check-circle" : "close-circle"} 
                    size={14} 
                    color={bookData.stock > 0 ? '#4CAF50' : '#F44336'} 
                  />
                  <Text style={[
                    styles.stockText,
                    { color: bookData.stock > 0 ? '#4CAF50' : '#F44336' }
                  ]}>
                    Stok: {bookData.stock}
                  </Text>
                </View>
                
                <View style={styles.conditionBadge}>
                  <Icon name="shield-check" size={14} color="#FF9800" />
                  <Text style={styles.conditionText}>{bookData.condition}</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Section: Informasi Peminjam */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="account" size={22} color="#4CAF50" />
            <Text style={styles.sectionTitle}>Informasi Peminjam</Text>
          </View>
          
          <View style={styles.userInfoCard}>
            {userData ? (
              <>
                <View style={styles.userInfoItem}>
                  <Icon name="account-circle" size={20} color="#666" />
                  <View style={styles.userInfoText}>
                    <Text style={styles.userInfoLabel}>Nama Lengkap</Text>
                    <Text style={styles.userInfoValue}>{userData.name}</Text>
                  </View>
                </View>
                
                <View style={styles.userInfoItem}>
                  <Icon name="email" size={20} color="#666" />
                  <View style={styles.userInfoText}>
                    <Text style={styles.userInfoLabel}>Email</Text>
                    <Text style={styles.userInfoValue}>{userData.email}</Text>
                  </View>
                </View>
                
                <View style={styles.userInfoItem}>
                  <Icon name="phone" size={20} color="#666" />
                  <View style={styles.userInfoText}>
                    <Text style={styles.userInfoLabel}>Nomor Telepon</Text>
                    <Text style={styles.userInfoValue}>{userData.phone}</Text>
                  </View>
                </View>
                
                <View style={styles.userInfoItem}>
                  <Icon name="card-account-details" size={20} color="#666" />
                  <View style={styles.userInfoText}>
                    <Text style={styles.userInfoLabel}>ID Member</Text>
                    <Text style={styles.userInfoValue}>{userData.memberId}</Text>
                  </View>
                </View>
                
                <View style={styles.userInfoItem}>
                  <Icon name="home" size={20} color="#666" />
                  <View style={styles.userInfoText}>
                    <Text style={styles.userInfoLabel}>Alamat</Text>
                    <Text style={styles.userInfoValue}>{userData.address}</Text>
                  </View>
                </View>
              </>
            ) : (
              <View style={styles.noUserInfo}>
                <Icon name="account-alert" size={40} color="#ccc" />
                <Text style={styles.noUserInfoText}>Informasi peminjam tidak ditemukan</Text>
              </View>
            )}
          </View>
        </View>

        {/* Section: Detail Peminjaman */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="calendar-clock" size={22} color="#FF9800" />
            <Text style={styles.sectionTitle}>Detail Peminjaman</Text>
          </View>
          
          <View style={styles.formCard}>
            {/* Lama Pinjam */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Lama Pinjam</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={lamaPinjam}
                  onValueChange={(itemValue) => setLamaPinjam(itemValue)}
                  style={styles.picker}
                >
                  {pinjamOptions.map((option) => (
                    <Picker.Item 
                      key={option.value} 
                      label={option.label} 
                      value={option.value} 
                    />
                  ))}
                </Picker>
              </View>
            </View>

            {/* Tanggal Pinjam */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Tanggal Pinjam</Text>
              <View style={styles.dateDisplay}>
                <Icon name="calendar" size={20} color="#666" />
                <Text style={styles.dateText}>{tanggalPinjam}</Text>
              </View>
            </View>

            {/* Tanggal Kembali (Auto Calculate) */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Tanggal Kembali</Text>
              <View style={styles.dateDisplay}>
                <Icon name="calendar-check" size={20} color="#4CAF50" />
                <Text style={[styles.dateText, { color: '#4CAF50' }]}>
                  {(() => {
                    const returnDate = new Date();
                    returnDate.setDate(returnDate.getDate() + parseInt(lamaPinjam));
                    return returnDate.toLocaleDateString('id-ID');
                  })()}
                </Text>
              </View>
            </View>

            {/* Catatan */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Catatan (Opsional)</Text>
              <TextInput
                style={styles.textInput}
                value={catatan}
                onChangeText={setCatatan}
                placeholder="Tambahkan catatan untuk peminjaman..."
                multiline
                numberOfLines={3}
              />
            </View>

            {/* Warning jika stok habis */}
            {bookData.stock <= 0 && (
              <View style={styles.warningBox}>
                <Icon name="alert" size={20} color="#F44336" />
                <Text style={styles.warningText}>
                  Maaf, buku ini sedang tidak tersedia untuk dipinjam.
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Terms and Conditions */}
        <View style={styles.termsContainer}>
          <Icon name="information" size={18} color="#666" />
          <Text style={styles.termsText}>
            Dengan mengkonfirmasi, saya setuju dengan syarat dan ketentuan peminjaman buku.
            Buku harus dikembalikan tepat waktu untuk menghindari denda.
          </Text>
        </View>

        {/* Spacer for button */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionBar}>
        <TouchableOpacity 
          style={styles.cancelButton}
          onPress={() => router.back()}
        >
          <Icon name="close" size={20} color="#666" />
          <Text style={styles.cancelButtonText}>Batal</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[
            styles.confirmButton,
            bookData.stock <= 0 && styles.disabledButton
          ]}
          onPress={handleConfirmBorrow}
          disabled={bookData.stock <= 0}
        >
          <Icon name="check-circle" size={20} color="white" />
          <Text style={styles.confirmButtonText}>
            {bookData.stock > 0 ? 'Konfirmasi Pinjam' : 'Stok Habis'}
          </Text>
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
  },
  headerButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  bookInfoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  bookCoverSmall: {
    width: 70,
    height: 100,
    borderRadius: 8,
    marginRight: 16,
  },
  bookDetails: {
    flex: 1,
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  bookMetaInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  categoryText: {
    fontSize: 12,
    color: '#2196F3',
    fontWeight: '500',
  },
  stockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  stockText: {
    fontSize: 12,
    fontWeight: '500',
  },
  conditionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  conditionText: {
    fontSize: 12,
    color: '#FF9800',
    fontWeight: '500',
  },
  userInfoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  userInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  userInfoText: {
    flex: 1,
  },
  userInfoLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  userInfoValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  noUserInfo: {
    alignItems: 'center',
    padding: 20,
  },
  noUserInfoText: {
    marginTop: 10,
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    width: '100%',
  },
  dateDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 10,
  },
  dateText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
    backgroundColor: '#f8f9fa',
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 8,
    gap: 10,
    marginTop: 10,
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: '#F44336',
    fontWeight: '500',
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFF9C4',
    padding: 12,
    borderRadius: 8,
    gap: 10,
    marginTop: 20,
  },
  termsText: {
    flex: 1,
    fontSize: 12,
    color: '#666',
    lineHeight: 16,
  },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingHorizontal: 16,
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
  cancelButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  confirmButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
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

export default ConfirmPeminjaman;