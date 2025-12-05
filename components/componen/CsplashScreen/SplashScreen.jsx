import React, { useEffect, useRef } from "react";
import { Animated, Image, Text, View } from "react-native";

export default function SplashScreen({ onFinish }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 900,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => {
      onFinish && onFinish();
    }, 2700);
  }, []);

  return (
    <View
    className="flex-1 justify-center items-center"
    style={{backgroundColor:"#0d43ac"}}
      // style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor:"blue" }}
    >
      {/* Decorative Glow */}
      <View className="absolute w-[450px] h-[450px] bg-white opacity-10 rounded-full -top-40" />
      <View className="absolute w-[430px] h-[430px] bg-white opacity-10 rounded-full -bottom-40" />

      <Animated.View
        style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
        className="items-center"
      >
        <Image
          source={require("../../../assets/images/Gambar/Logo-Tb.jpg")}
          className="w-52 h-52 rounded-3xl"
        />

        <Text className="text-white text-4xl font-extrabold mt-4 tracking-wide">
          Tarpustaka
        </Text>

        <Text className="text-blue-400/70 mt-2 text-base">
          Smart Library for Smart Students
        </Text>
      </Animated.View>

      {/* Loading Bar */}
      <View className="absolute bottom-20 w-[65%] h-2 bg-blue-600 rounded-full overflow-hidden">
        <View className="w-full h-full bg-blue-600 rounded-full animate-pulse" />
      </View>
    </View>
  );
}
