import { useRouter } from "expo-router";
import { 
  Image, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  View, 
  Alert,
  ActivityIndicator 
} from "react-native";
import { useState } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';

// Import data dari JSON
import usersData from '@/data1.json';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    // Validasi input
    if (!email.trim() || !password.trim()) {
      Alert.alert("Error", "Email dan password harus diisi");
      return;
    }

    setIsLoading(true);

    try {
      // Cari user dari data1.json
      const foundUser = usersData.users.find(user => 
        user.email.toLowerCase() === email.toLowerCase() && 
        user.password === password
      );

      if (foundUser) {
        // Simpan user ke AsyncStorage sebagai logged in user
        await AsyncStorage.setItem('currentUser', JSON.stringify(foundUser));
        
        Alert.alert("Success", "Login berhasil!");
        router.replace("/Home/Page");
      } else {
        Alert.alert("Error", "Email atau password salah");
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert("Error", "Terjadi kesalahan saat login");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-white px-7 justify-center relative">

      {/* Background Pattern Ellipse */}
      <View className="absolute top-0 left-0 w-[350px] h-[350px] bg-blue-200 opacity-25 rounded-full -translate-x-24 -translate-y-36" />
      <View className="absolute top-10 right-0 w-[300px] h-[300px] bg-blue-300 opacity-20 rounded-full translate-x-20 -translate-y-10" />

      {/* Logo */}
      <View className="items-center mb-6">
        <Image
          source={require("../../assets/images/Gambar/Logo-Tb.jpg")}
          className="w-24 h-24 rounded-2xl"
          resizeMode="cover"
        />
      </View>

      {/* Title */}
      <Text className="text-4xl font-extrabold text-blue-600 text-center mb-2">
        Login
      </Text>
      <Text className="text-gray-500 text-center mb-6">
        Welcome to Tarpustaka
      </Text>

      {/* Input Email */}
      <TextInput
        placeholder="Email"
        className="w-full border border-blue-400 rounded-xl px-4 py-3 mb-4"
        placeholderTextColor="#6B7280"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        editable={!isLoading}
      />

      {/* Input Password */}
      <TextInput
        placeholder="Password"
        secureTextEntry
        className="w-full border border-blue-400 rounded-xl px-4 py-3"
        placeholderTextColor="#6B7280"
        value={password}
        onChangeText={setPassword}
        editable={!isLoading}
      />

      {/* Forgot Password */}
      <TouchableOpacity className="mt-2 mb-5 self-end">
        <Text className="text-blue-600 text-sm font-medium">
          Forgot Password?
        </Text>
      </TouchableOpacity>

      {/* Button Login */}
      <TouchableOpacity
        className={`bg-blue-600 w-full rounded-xl py-4 shadow-lg mb-4 ${isLoading ? 'opacity-70' : ''}`}
        onPress={handleLogin}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="white" size="small" />
        ) : (
          <Text className="text-center text-white text-lg font-bold">
            Login
          </Text>
        )}
      </TouchableOpacity>

      {/* Register (Optional - bisa dihapus) */}
      <View className="flex-row justify-center gap-1 mt-1">
        <Text className="text-gray-600">Don't Have an Account?</Text>
        <TouchableOpacity 
          onPress={() => Alert.alert("Info", "Registrasi tidak tersedia")}
          disabled={isLoading}
        >
          <Text className={`text-blue-700 font-semibold ${isLoading ? 'opacity-50' : ''}`}>
            Contact Admin
          </Text>
        </TouchableOpacity>
      </View>

      {/* Divider */}
      <Text className="text-center mt-5 text-gray-500">or</Text>

      {/* Social Login (Optional) */}
      <View className="flex-row justify-center gap-5 mt-4">
        <Image
          source={{ uri: "https://upload.wikimedia.org/wikipedia/commons/0/05/Facebook_Logo_(2019).png" }}
          className="w-8 h-8 opacity-30"
        />
        <Image
          source={{ uri: "https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg" }}
          className="w-8 h-8 opacity-30"
        />
        <Image
          source={{ uri: "https://upload.wikimedia.org/wikipedia/commons/9/95/X_logo_2023.svg" }}
          className="w-8 h-8 opacity-30"
        />
      </View>

      {/* Demo Accounts Info */}
      <View className="mt-8 p-4 bg-blue-50 rounded-xl border border-blue-100">
        <Text className="text-blue-800 font-bold text-center mb-2">
          Akun Demo:
        </Text>
        
        <View className="mb-3">
          <Text className="text-blue-700 font-semibold">Admin:</Text>
          <Text className="text-blue-600">Email: aghisadmin@gmail.com</Text>
          <Text className="text-blue-600">Password: aghisadmin</Text>
        </View>
        
        <View className="mb-3">
          <Text className="text-blue-700 font-semibold">Siswa:</Text>
          <Text className="text-blue-600">Email: siswa1@gmail.com</Text>
          <Text className="text-blue-600">Password: siswa123</Text>
        </View>
        
        <View>
          <Text className="text-blue-700 font-semibold">Guru:</Text>
          <Text className="text-blue-600">Email: guru1@gmail.com</Text>
          <Text className="text-blue-600">Password: guru123</Text>
        </View>
      </View>

    </View>
  );
}