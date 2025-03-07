// This file: app/(auth)/login.jsx
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  Image,
  SafeAreaView,
} from "react-native";
import { useRouter } from "expo-router";

const loginVendor = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>←</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        {/* <Image
          source={require('../../assets/login-illustration.png')}
          style={styles.loginImage}
        /> */}

        <Text style={styles.screenTitle}>Welcome Vendor</Text>
        <Text style={styles.screenSubtitle}>Login to your account</Text>

        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            {/* <Image
              source={require('../../assets/user-icon.png')}
              style={styles.inputIcon}
            /> */}
            <TextInput
              style={styles.input}
              placeholder="Username"
              placeholderTextColor="#666"
              value={username}
              onChangeText={setUsername}
            />
          </View>

          <View style={styles.inputContainer}>
            {/* <Image
              source={require('../../assets/lock-icon.png')}
              style={styles.inputIcon}
            /> */}
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#666"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <View style={styles.rememberContainer}>
            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => setRememberMe(!rememberMe)}
            >
              <View
                style={[styles.checkbox, rememberMe && styles.checkboxChecked]}
              >
                {rememberMe && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.rememberText}>Remember me</Text>
            </TouchableOpacity>

            <TouchableOpacity>
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.push("/(test)/App")}
        >
          <Text style={styles.primaryButtonText}>LOGIN</Text>
        </TouchableOpacity>

        <View style={styles.accountToggleContainer}>
          <Text style={styles.accountToggleText}>Don't have an account? </Text>
          <TouchableOpacity
            onPress={() => router.push("/(auth)/registerVendor")}
          >
            <Text style={styles.accountToggleLink}>Sign up</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFE8B6",
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#3C3363",
    justifyContent: "center",
    alignItems: "center",
  },
  backButtonText: {
    paddingBottom: 10,
    fontSize: 20,
    color: "#fff",
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
  },
  loginImage: {
    width: 100,
    height: 100,
    resizeMode: "contain",
    marginBottom: 20,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 5,
  },
  screenSubtitle: {
    fontSize: 14,
    color: "#000",
    marginBottom: 30,
  },
  formContainer: {
    width: "100%",
    marginBottom: 30,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 5,
    marginBottom: 15,
    height: 50,
    paddingHorizontal: 15,
  },
  inputIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: "#333",
    fontSize: 16,
  },
  rememberContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 5,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: "#000",
    marginRight: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: "#3C3363",
  },
  checkmark: {
    color: "#BEB6FF",
    fontSize: 12,
  },
  rememberText: {
    color: "#000",
    fontSize: 12,
  },
  forgotText: {
    color: "#000",
    fontSize: 12,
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
  accountToggleContainer: {
    flexDirection: "row",
    marginTop: 15,
  },
  accountToggleText: {
    color: "#000",
    fontSize: 14,
  },
  accountToggleLink: {
    color: "#000",
    fontSize: 14,
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
});

export default loginVendor;
