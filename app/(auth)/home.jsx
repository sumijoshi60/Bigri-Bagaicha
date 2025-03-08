import React from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ImageBackground,
  SafeAreaView,
} from "react-native";
import { useState, useEffect } from "react";

import { useRouter } from "expo-router";
import * as Font from "expo-font";
import * as SplashScreen from "expo-splash-screen";

import { LinearGradient } from "expo-linear-gradient";

SplashScreen.preventAutoHideAsync();
const loadFonts = async () => {
  await Font.loadAsync({
    "Poppins-Bold": require("../../assets/fonts/Montserrat-Bold.ttf"),

    "Poppins-Regular": require("../../assets/fonts/Montserrat-Regular.ttf"),
  });
};
const home = () => {
  const router = useRouter();

  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    loadFonts().then(() => {
      setFontsLoaded(true);
      SplashScreen.hideAsync(); // Hide splash screen after fonts load
    });
  }, []);

  if (!fontsLoaded) {
    return null; // Render nothing until fonts are loaded
  }
  return (
    <SafeAreaView style={styles.container}>
      {/* Image on top of purple background */}
      <ImageBackground
        source={require("../../assets/images/wheat2.png")}
        style={styles.background}
        resizeMode="cover"
      >
        {/* Gradient overlay (Bottom dark -> Top light) */}
        <LinearGradient
          colors={["rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0.7)"]}
          style={styles.gradient}
        >
          <View style={styles.content}>
            <Text style={styles.title}>HACKATHON</Text>
            <Text style={styles.subtitle}>LOREM</Text>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => router.push("/(auth)/loginFarmer")}
            >
              <Text style={styles.primaryButtonText}>AS FARMER</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => router.push("/(auth)/loginVendor")}
            >
              <Text style={styles.secondaryButtonText}>AS VENDOR</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </ImageBackground>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff", // Base color in case image doesn't load
  },
  background: {
    flex: 1,
    width: "100%",
  },
  gradient: {
    flex: 1,
    width: "100%",
    height: "100%",
    position: "absolute", // Makes sure it overlays the image
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 5,
    fontFamily: "Poppins-Bold",
  },
  subtitle: {
    fontSize: 16,
    color: "#fff",
    marginBottom: 50,
    textAlign: "center",
    fontFamily: "times-roman",
  },
  primaryButton: {
    backgroundColor: "#3C3363",
    width: "100%",
    height: 50,
    borderRadius: 5,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  secondaryButton: {
    backgroundColor: "transparent",
    width: "100%",
    height: 50,
    borderRadius: 5,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "white",
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
  },
});

export default home;
