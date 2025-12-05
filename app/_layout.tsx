import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import "../global.css";

import { WishlistProvider } from '@/components/componen/Cwishlist/WishlistContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <WishlistProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="Home/HistoryPage" options={{ headerShown: false }} />
          <Stack.Screen name="Home/Page" options={{ headerShown: false }} />
          <Stack.Screen name="Home/WishlistPage" options={{ headerShown: false }} />
          <Stack.Screen name="Home/Detail" options={{ headerShown: false }} />
          <Stack.Screen name="Home/Peminjaman" options={{ headerShown: false }} />
          <Stack.Screen name="Home/SearchPage" options={{ headerShown: false }} /> {/* Tambah ini */}
          <Stack.Screen name="Home/DaftarBuku" options={{ headerShown: false }} /> {/* Tambah ini */}
          <Stack.Screen name="Home/Kategori" options={{ headerShown: false }} /> {/* Tambah ini */}
          <Stack.Screen name="Home/Profile" options={{ headerShown: false }} /> {/* Tambah ini */}
          <Stack.Screen name="Home/Pengaturan" options={{ headerShown: false }} /> {/* Tambah ini */}
          <Stack.Screen name="register/page" options={{ headerShown: false }} />
          <Stack.Screen name="login/page" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </WishlistProvider>
  );
}