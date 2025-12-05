import React, { createContext, useState, useContext } from 'react';

// Buat context
const WishlistContext = createContext();

// Provider sederhana
export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]); // Sekarang simpan data LENGKAP
  
  const addToWishlist = (bookData) => {
    // Cek apakah buku sudah ada di wishlist
    if (!wishlist.some(item => item.id === bookData.id)) {
      setWishlist([...wishlist, bookData]);
    }
  };
  
  const removeFromWishlist = (bookId) => {
    setWishlist(wishlist.filter(item => item.id !== bookId));
  };
  
  const isInWishlist = (bookId) => {
    return wishlist.some(item => item.id === bookId);
  };

  return (
    <WishlistContext.Provider value={{
      wishlist, // Data lengkap buku
      addToWishlist,
      removeFromWishlist,
      isInWishlist,
      wishlistCount: wishlist.length
    }}>
      {children}
    </WishlistContext.Provider>
  );
}

// Hook sederhana
export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return context;
}