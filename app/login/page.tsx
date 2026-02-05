import { useRouter } from "expo-router";
import { Image, Text, TextInput, TouchableOpacity, View, Alert } from "react-native";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    if (!email || !password) {
      Alert.alert("Warning", "Email dan Password wajib diisi!");
      return;
    }
    
    router.replace("/Home/Page");
  };

  return (
    <View className="flex-1 bg-white px-7 justify-center relative">

      {/* Background */}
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

      {/* Judul */}
      <Text className="text-4xl font-extrabold text-blue-600 text-center mb-2">Login</Text>
      <Text className="text-gray-500 text-center mb-6">Welcome to Tarpustaka</Text>

      {/* Email */}
      <TextInput
        placeholder="Email"
        className="w-full border border-blue-400 rounded-xl px-4 py-3 mb-4"
        value={email}
        onChangeText={setEmail}
        placeholderTextColor="#6B7280"
      />

      {/* Password */}
      <TextInput
        placeholder="Password"
        secureTextEntry
        className="w-full border border-blue-400 rounded-xl px-4 py-3"
        value={password}
        onChangeText={setPassword}
        placeholderTextColor="#6B7280"
      />

      {/* Lupa Password */}
      <TouchableOpacity className="mt-2 mb-5 self-end">
        <Text className="text-blue-600 text-sm font-medium">Forgot Password?</Text>
      </TouchableOpacity>

      {/* Tombol Login */}
      <TouchableOpacity
        className="bg-blue-600 w-full rounded-xl py-4 shadow-lg mb-4"
        onPress={handleLogin}
      >
        <Text className="text-center text-white text-lg font-bold">Login</Text>
      </TouchableOpacity>

      {/* Register */}
      <View className="flex-row justify-center gap-1 mt-1">
        <Text className="text-gray-600">Don't Have an Account?</Text>
        <TouchableOpacity onPress={() => router.push("/register/page")}>
          <Text className="text-blue-700 font-semibold">Sign Up</Text>
        </TouchableOpacity>
      </View>

      <Text className="text-center mt-5 text-gray-500">or</Text>

      {/* Social Login */}
      <View className="flex-row justify-center gap-5 mt-4">
        <Image source={{ uri: "https://upload.wikimedia.org/wikipedia/commons/0/05/Facebook_Logo_(2019).png" }} className="w-8 h-8" />
        <Image source={{ uri: "https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg" }} className="w-8 h-8" />
        <Image source={{ uri: "https://upload.wikimedia.org/wikipedia/commons/9/95/X_logo_2023.svg" }} className="w-8 h-8" />
      </View>
    </View>
  );
}
