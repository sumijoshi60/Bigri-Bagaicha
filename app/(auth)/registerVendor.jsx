// This file: app/(auth)/register.jsx
import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, Image, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';

const registerVendor = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>←</Text>
      </TouchableOpacity>
      
      <View style={styles.content}>
        <Text style={styles.registerTitle}>Register</Text>
        <Text style={styles.registerSubtitle}>Vendor</Text>
        <Text style={styles.registerSubtitle}>Create your account</Text>
        
        <View style={styles.formContainer}>
          <View style={styles.inputContainer}>
            {/* <Image
              source={require('../../assets/user-icon.png')}
              style={styles.inputIcon}
            /> */}
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              placeholderTextColor="#666"
              value={username}
              onChangeText={setUsername}
            />
          </View>
          <View style={styles.inputContainer}>
            {/* <Image
              source={require('../../assets/user-icon.png')}
              style={styles.inputIcon}
            /> */}
            <TextInput
              style={styles.input}
              placeholder="Currrent Address"
              placeholderTextColor="#666"
              value={username}
              onChangeText={setUsername}
            />
          </View>
          <View style={styles.inputContainer}>
            {/* <Image
              source={require('../../assets/user-icon.png')}
              style={styles.inputIcon}
            /> */}
            <TextInput
              style={styles.input}
              placeholder="Vendor Business Name"
              placeholderTextColor="#666"
              value={username}
              onChangeText={setUsername}
            />
          </View>
          
          <View style={styles.inputContainer}>
            {/* <Image
              source={require('../../assets/email-icon.png')}
              style={styles.inputIcon}
            /> */}
            <TextInput
              style={styles.input}
              placeholder="Email address"
              placeholderTextColor="#666"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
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
          
          <View style={styles.inputContainer}>
            {/* <Image
              source={require('../../assets/lock-icon.png')}
              style={styles.inputIcon}
            /> */}
            <TextInput
              style={styles.input}
              placeholder="Confirm password"
              placeholderTextColor="#666"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
          </View>
          
          <Text style={styles.termsText}>
            By registering you are agreeing to our Terms of use and Privacy Policy
          </Text>
        </View>
        
        <TouchableOpacity style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>REGISTER</Text>
        </TouchableOpacity>
        
        <View style={styles.accountToggleContainer}>
          <Text style={styles.accountToggleText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/(auth)/loginVendor')}>
            <Text style={styles.accountToggleLink}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFE8B6',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3C3363',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    paddingBottom:10,
    fontSize: 20,
    color: '#fff',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  registerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 5,
    marginTop: 50,
  },
  registerSubtitle: {
    fontSize: 14,
    color: '#000',
    marginBottom: 30,
  },
  formContainer: {
    width: '100%',
    marginBottom: 30,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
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
    color: '#333',
    fontSize: 16,
  },
  termsText: {
    color: '#000',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 10,
  },
  primaryButton: {
    backgroundColor: '#3C3363',
    width: '100%',
    height: 50,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 0,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  accountToggleContainer: {
    flexDirection: 'row',
    marginTop: 15,
  },
  accountToggleText: {
    color: '#000',
    fontSize: 14,
  },
  accountToggleLink: {
    color: '#000',
    fontSize: 14,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
});

export default registerVendor;