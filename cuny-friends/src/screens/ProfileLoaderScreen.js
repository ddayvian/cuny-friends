import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, Text, TouchableOpacity, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { API_URL } from "@env";

export default function ProfileLoaderScreen({ navigation }) {
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token = await AsyncStorage.getItem("token");

        console.log('=== LOADING PROFILE ===');
        console.log('API_URL:', API_URL);
        console.log('Token:', token ? token.substring(0, 20) + '...' : 'NO TOKEN FOUND');

        if (!token) {
          console.log('No token, going to ProfileCreation');
          navigation.replace("ProfileCreation");
          return;
        }

        const res = await axios.get(`${API_URL}/api/profile/me`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          timeout: 5000,
        });

        console.log('Profile response:', res.data);

        if (res.data && res.data._id) {
          navigation.replace("ProfileView", { profile: res.data });
        } else {
          console.log('No profile found, going to creation');
          navigation.replace("ProfileCreation");
        }

      } catch (err) {
        console.error('=== PROFILE LOAD ERROR ===');
        console.error('Status:', err.response?.status);
        console.error('Error:', err.response?.data || err.message);
        
        if (err.response?.status === 404) {
          console.log('404: Profile not found, creating new');
          navigation.replace("ProfileCreation");
        } else if (err.response?.status === 401) {
          console.log('401: Token invalid, going to creation');
          navigation.replace("ProfileCreation");
        } else {
          setError(err.message);
        }
      }
    };

    loadProfile();
  }, []);

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Error loading profile:</Text>
        <Text style={styles.errorDetail}>{error}</Text>
        <TouchableOpacity 
          style={styles.button}
          onPress={() => navigation.replace("ProfileCreation")}
        >
          <Text style={styles.buttonText}>Create Profile</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#003f87" />
      <Text style={styles.loadingText}>Loading your profile...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    color: '#6b7280',
    fontSize: 16,
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#dc2626',
    marginBottom: 10,
  },
  errorDetail: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#003f87',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});