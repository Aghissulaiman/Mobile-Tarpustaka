import { Picker } from "@react-native-picker/picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Image, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function RegisterPage() {
  const router = useRouter();

  const [role, setRole] = useState("siswa");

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
        Register
      </Text>
      <Text className="text-gray-500 text-center mb-6">
        Buat akun Anda untuk mulai menggunakan Tarpustaka
      </Text>

      {/* Username */}
      <TextInput
        placeholder="Username"
        className="w-full border border-blue-400 rounded-xl px-4 py-3 mb-4"
        placeholderTextColor="#6B7280"
      />

      {/* Email */}
      <TextInput
        placeholder="Email"
        className="w-full border border-blue-400 rounded-xl px-4 py-3 mb-4"
        placeholderTextColor="#6B7280"
      />

      {/* Password */}
      <TextInput
        placeholder="Password"
        secureTextEntry
        className="w-full border border-blue-400 rounded-xl px-4 py-3 mb-4"
        placeholderTextColor="#6B7280"
      />

      {/* Role */}
      <View className="border border-blue-400 rounded-xl mb-4">
        <Picker selectedValue={role} onValueChange={(item) => setRole(item)}>
          <Picker.Item label="Siswa" value="siswa" />
          <Picker.Item label="Guru" value="guru" />
        </Picker>
      </View>

      {/* Kelas */}
      <TextInput
        placeholder="Kelas"
        className="w-full border border-blue-400 rounded-xl px-4 py-3 mb-4"
        placeholderTextColor="#6B7280"
      />

      {/* Jurusan */}
      <TextInput
        placeholder="Jurusan"
        className="w-full border border-blue-400 rounded-xl px-4 py-3 mb-4"
        placeholderTextColor="#6B7280"
      />

      {/* Button Register */}
      <TouchableOpacity
        className="bg-blue-600 w-full rounded-xl py-4 shadow-lg mb-4"
        onPress={() => router.push("/login/page")}
      >
        <Text className="text-center text-white text-lg font-bold">
          Register
        </Text>
      </TouchableOpacity>

      {/* Already have account */}
      <View className="flex-row justify-center gap-1 mt-1">
        <Text className="text-gray-600">Sudah punya akun?</Text>
        <TouchableOpacity onPress={() => router.push("/login/page")}>
          <Text className="text-blue-700 font-semibold">Login</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}
