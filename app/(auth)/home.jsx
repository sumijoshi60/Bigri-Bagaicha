import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ImageBackground,
  SafeAreaView,
  StatusBar,
  Image,
} from "react-native";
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

const Home = () => {
  const router = useRouter();
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    loadFonts().then(() => {
      setFontsLoaded(true);
      SplashScreen.hideAsync();
    });
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ImageBackground
        source={require("../../assets/images/wheat2.png")}
        style={styles.background}
        resizeMode="cover"
      >
        <LinearGradient
          colors={["rgba(76, 217, 100, 0.6)", "rgba(0, 0, 0, 0.8)"]}
          style={styles.gradient}
        >
          <View style={styles.content}>
            {/* <View style={styles.logoContainer}>
              <Image
                source={require("../../assets/images/wheat2.png")} // Replace with your actual logo
                style={styles.logo}
                resizeMode="contain"
              />
            </View> */}

            <Text style={styles.title}>Bikri Bagaicha</Text>
            <Text style={styles.subtitle}>
              Connecting farmers and vendors for a sustainable future
            </Text>

            <View style={styles.cardsContainer}>
              <TouchableOpacity
                style={styles.roleCard}
                onPress={() => router.push("/(auth)/loginFarmer")}
              >
                <View style={styles.iconContainer}>
                  <View style={styles.iconCircle}>
                    <Text style={styles.icon}>🌱</Text>
                  </View>
                </View>
                <Text style={styles.cardTitle}>Farmer</Text>
                <Text style={styles.cardDescription}>
                  List your produce and connect with vendors
                </Text>
                <View style={styles.buttonContainer}>
                  <Text style={styles.buttonText}>Get Started</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.roleCard}
                onPress={() => router.push("/(auth)/loginVendor")}
              >
                <View style={styles.iconContainer}>
                  <View style={styles.iconCircle}>
                    <Text style={styles.icon}>🛒</Text>
                  </View>
                </View>
                <Text style={styles.cardTitle}>Vendor</Text>
                <Text style={styles.cardDescription}>
                  Source fresh produce directly from local farmers
                </Text>
                <View style={styles.buttonContainer}>
                  <Text style={styles.buttonText}>Get Started</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      </ImageBackground>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
    width: "100%",
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 40,
    justifyContent: "space-between",
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "white",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
    fontFamily: "Poppins-Bold",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "white",
    textAlign: "center",
    marginBottom: 20,
    fontFamily: "Poppins-Regular",
    opacity: 0.9,
  },
  cardsContainer: {
    flexDirection: "column",
    justifyContent: "space-between",
    // marginBottom: 20,
    gap: 20,
  },
  roleCard: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    alignItems: "center",
    marginBottom: 15,
  },
  iconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    fontSize: 32,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
    marginBottom: 10,
    fontFamily: "Poppins-Bold",
  },
  cardDescription: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
    fontFamily: "Poppins-Regular",
    lineHeight: 20,
  },
  buttonContainer: {
    backgroundColor: "#4CD964",
    borderRadius: 25,
    paddingVertical: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default Home;
