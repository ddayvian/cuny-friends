import React, { useEffect, useRef, useState } from 'react'
import {
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons, MaterialIcons, Feather } from '@expo/vector-icons'
import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { API_URL } from "@env";


const { width, height } = Dimensions.get('window')

export default function Auth({ navigation }) {
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  
  const BASE_URL = API_URL // IP to run the app on physical machine
  

  // 🔄 Animation setup
  const blob1 = useRef(new Animated.Value(0)).current
  const blob2 = useRef(new Animated.Value(0)).current
  const blob3 = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const animate = (anim, duration, toValue = 1, delay = 0) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue,
            duration,
            delay,
            useNativeDriver: true,
            easing: Animated.Easing ? Animated.Easing.linear : undefined,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration,
            useNativeDriver: true,
            easing: Animated.Easing ? Animated.Easing.linear : undefined,
          }),
        ])
      ).start()
    }

    animate(blob1, 7000, 1, 0)
    animate(blob2, 9000, 1, 2000)
    animate(blob3, 12000, 1, 4000)

    return () => {
      blob1.stopAnimation()
      blob2.stopAnimation()
      blob3.stopAnimation()
    }
  }, [blob1, blob2, blob3])

  const handleChange = (key, value) => {
    setFormData({ ...formData, [key]: value })
  }

  // 💥 Handle Signup & Login
  const handleSubmit = async () => {
    if (!formData.email || !formData.password || (!isLogin && !formData.name)) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.')
      return
    }

    if (!isLogin && formData.password !== formData.confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      if (isLogin) {
        // LOGIN
        console.log('=== ATTEMPTING LOGIN ===');
        console.log('API_URL:', API_URL);
        console.log('Login URL:', `${API_URL}/auth/login`);
        
        const res = await axios.post(`${API_URL}/auth/login`, {
          email: formData.email,
          password: formData.password,
        });
    
        const { token, user } = res.data;
        await AsyncStorage.setItem('token', token);
        console.log('Logged in user:', user);
    
        navigation.replace("AppNavigator");
        Alert.alert('Success', 'Login successful!');
    
      } else {
        // SIGNUP
        console.log('=== ATTEMPTING SIGNUP ===');
        console.log('Register URL:', `${API_URL}/auth/register`);
        
        const res = await axios.post(`${API_URL}/auth/register`, {
          name: formData.name,
          email: formData.email,
          password: formData.password,
        });
    
        const { token, user } = res.data;
        await AsyncStorage.setItem('token', token);
        console.log('New user registered:', user);
    
        Alert.alert('Success', 'Account created successfully!');
        navigation.replace("AppNavigator", {
          screen: "Profile",
          params: {
            screen: "ProfileCreation"
          }
        });
      }
    } catch (err) {
      console.error('Auth error:', err.response?.data || err.message)
      Alert.alert('Error', err.response?.data?.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // 🔵 Blobs animations (same as your version)
  const blob1Transform = { transform: [{ translateX: blob1.interpolate({ inputRange: [0, 0.33, 0.66, 1], outputRange: [0, 30, -20, 0], }), }, { translateY: blob1.interpolate({ inputRange: [0, 0.33, 0.66, 1], outputRange: [0, -50, 20, 0], }), }, { scale: blob1.interpolate({ inputRange: [0, 0.33, 0.66, 1], outputRange: [1, 1.1, 0.9, 1], }), },], }
  const blob2Transform = { transform: [{ translateX: blob2.interpolate({ inputRange: [0, 0.33, 0.66, 1], outputRange: [0, -40, 25, 0], }), }, { translateY: blob2.interpolate({ inputRange: [0, 0.33, 0.66, 1], outputRange: [0, -30, 45, 0], }), }, { scale: blob2.interpolate({ inputRange: [0, 0.33, 0.66, 1], outputRange: [1, 0.95, 1.08, 1], }), },], }
  const blob3Transform = { transform: [{ translateX: blob3.interpolate({ inputRange: [0, 0.33, 0.66, 1], outputRange: [0, 20, -25, 0], }), }, { translateY: blob3.interpolate({ inputRange: [0, 0.33, 0.66, 1], outputRange: [0, 40, -20, 0], }), }, { scale: blob3.interpolate({ inputRange: [0, 0.33, 0.66, 1], outputRange: [1, 1.08, 0.92, 1], }), },], }

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#EBF8FF', '#FFFFFF', '#DBEAFE']} start={[0, 0]} end={[1, 1]} style={StyleSheet.absoluteFill} />
      <Animated.View style={[styles.blob, styles.blob1, blob1Transform]} />
      <Animated.View style={[styles.blob, styles.blob2, blob2Transform]} />
      <Animated.View style={[styles.blob, styles.blob3, blob3Transform]} />

      <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={styles.wrapper}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.cardContainer}>
            <View style={styles.header}>
              <Text style={styles.title}>Cunyfriends</Text>
              <Text style={styles.subtitle}>Connect with fellow CUNY students</Text>
            </View>

            <View style={styles.card}>
              {/* Toggle */}
              <View style={styles.toggleRoot}>
                <TouchableOpacity onPress={() => setIsLogin(true)} activeOpacity={0.9} style={[styles.toggleBtn, isLogin ? styles.toggleActive : null]}>
                  <Text style={isLogin ? styles.toggleActiveText : styles.toggleText}>Login</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setIsLogin(false)} activeOpacity={0.9} style={[styles.toggleBtn, !isLogin ? styles.toggleActive : null]}>
                  <Text style={!isLogin ? styles.toggleActiveText : styles.toggleText}>Sign Up</Text>
                </TouchableOpacity>
              </View>

              {/* Form Fields */}
              <View style={styles.form}>
                {!isLogin && (
                  <View style={styles.field}>
                    <Text style={styles.label}>Full Name</Text>
                    <View style={styles.inputRow}>
                      <MaterialIcons name="person" size={20} color="#9CA3AF" style={styles.icon} />
                      <TextInput
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChangeText={(t) => handleChange('name', t)}
                        style={styles.input}
                      />
                    </View>
                  </View>
                )}

                <View style={styles.field}>
                  <Text style={styles.label}>Email Address</Text>
                  <View style={styles.inputRow}>
                    <MaterialIcons name="email" size={20} color="#9CA3AF" style={styles.icon} />
                    <TextInput
                      placeholder="Enter your email"
                      value={formData.email}
                      onChangeText={(t) => handleChange('email', t)}
                      style={styles.input}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>Password</Text>
                  <View style={[styles.inputRow, { alignItems: 'center' }]}>
                    <Feather name="lock" size={18} color="#9CA3AF" style={styles.icon} />
                    <TextInput
                      placeholder="Enter your password"
                      value={formData.password}
                      onChangeText={(t) => handleChange('password', t)}
                      style={[styles.input, { marginRight: 8 }]}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity onPress={() => setShowPassword((s) => !s)} style={styles.eyeBtn}>
                      <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color="#6B7280" />
                    </TouchableOpacity>
                  </View>
                </View>

                {!isLogin && (
                  <View style={styles.field}>
                    <Text style={styles.label}>Confirm Password</Text>
                    <View style={styles.inputRow}>
                      <Feather name="lock" size={18} color="#9CA3AF" style={styles.icon} />
                      <TextInput
                        placeholder="Confirm your password"
                        value={formData.confirmPassword}
                        onChangeText={(t) => handleChange('confirmPassword', t)}
                        style={styles.input}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                      />
                    </View>
                  </View>
                )}

                <TouchableOpacity style={[styles.submitBtn, loading && { opacity: 0.6 }]} onPress={handleSubmit} activeOpacity={0.9} disabled={loading}>
                  <Text style={styles.submitText}>{loading ? 'Please wait...' : isLogin ? 'Login' : 'Create Account'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  )
}




const BLOB_SIZE = Math.max(width, height) * 0.9

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  wrapper: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  cardContainer: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  header: {
    marginBottom: 18,
    alignItems: 'center',
  },
  title: {
    color: '#2563EB',
    fontSize: 34,
    fontWeight: '700',
  },
  subtitle: {
    color: '#6B7280',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  toggleRoot: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    padding: 4,
    marginBottom: 16,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  toggleActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  toggleActiveText: {
    color: '#2563EB',
    fontWeight: '600',
  },
  toggleText: {
    color: '#6B7280',
  },
  form: {
    marginTop: 6,
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    color: '#374151',
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 10,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    fontSize: 15,
    color: '#111827',
  },
  eyeBtn: {
    padding: 6,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    marginRight: 8,
  },
  rememberText: {
    color: '#6B7280',
    fontSize: 13,
  },
  forgot: {
    color: '#2563EB',
    fontSize: 13,
  },
  submitBtn: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 6,
  },
  submitText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  dividerRoot: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    marginHorizontal: 12,
    color: '#6B7280',
    fontSize: 13,
    backgroundColor: '#fff',
    paddingHorizontal: 4,
  },
  socialGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  socialBtn: {
    flex: 0.48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 12,
    borderRadius: 10,
  },
  socialText: {
    marginLeft: 8,
    color: '#374151',
    fontWeight: '600',
  },
  /* Blobs */
  blob: {
    position: 'absolute',
    width: BLOB_SIZE,
    height: BLOB_SIZE,
    borderRadius: BLOB_SIZE / 2,
    opacity: 0.22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 30,
  },
  blob1: {
    backgroundColor: '#BFDBFE', // blue-200
    top: -BLOB_SIZE * 0.45,
    left: -BLOB_SIZE * 0.2,
  },
  blob2: {
    backgroundColor: '#93C5FD', // blue-300
    top: -BLOB_SIZE * 0.3,
    right: -BLOB_SIZE * 0.25,
  },
  blob3: {
    backgroundColor: '#60A5FA', // blue-400
    bottom: -BLOB_SIZE * 0.45,
    left: width * 0.2,
  },
})
