import SplashScreen from "@/components/componen/CsplashScreen/SplashScreen";
import { useRouter } from "expo-router";
import { useEffect } from "react";

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    setTimeout(() => {
      router.replace("/login/page"); 
    }, 2000);
  }, []);

  return <SplashScreen onFinish={() => {}} />;
}