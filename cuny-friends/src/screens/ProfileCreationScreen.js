import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, Alert, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "@env";

export default function ProfileCreationScreen({ navigation, route }) {
  const existingProfile = route?.params?.existingProfile;
  const isEditing = !!existingProfile;

  const [profile, setProfile] = useState({
    name: '',
    school: '',
    major: '',
    minor: '',
    interests: [],
    lookingFor: [],
    borough: '',
    profilePicture: null,
  });

  // Load existing profile data if editing
  useEffect(() => {
    if (existingProfile) {
      setProfile({
        name: existingProfile.name || '',
        school: existingProfile.school || '',
        major: existingProfile.major || '',
        minor: existingProfile.minor || '',
        interests: existingProfile.interests || [],
        lookingFor: existingProfile.lookingFor || [],
        borough: existingProfile.borough || '',
        profilePicture: existingProfile.profilePicture || null,
      });
    }
  }, [existingProfile]);

  const interestOptions = ['Basketball','Football', 'Fashion', 'Music', 'Technology', 'Art', 'Gaming', 'Study Groups', 'Food', 'Photography'];
  const lookingForOptions = ['Friend','Study Buddy', 'Club Member', 'Mentor', 'Project Partner'];
  const boroughOptions = ['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island','*Long Island/out of NYC'];
  const schools = ['Baruch College', 'Brooklyn College', 'City College', 'Hunter College', 'Queens College', 'Lehman College','Other'];

  const toggleInterest = (interest) => {
    setProfile(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const toggleLookingFor = (option) => {
    setProfile(prev => ({
      ...prev,
      lookingFor: prev.lookingFor.includes(option)
        ? prev.lookingFor.filter(i => i !== option)
        : [...prev.lookingFor, option]
    }));
  };

  // Request permissions and pick image
  const pickImage = async () => {
    // Request permission
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need camera roll permissions to select a photo.');
      return;
    }

    // Launch image picker
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5, // Compress to reduce size
    });

    if (!result.canceled) {
      setProfile(prev => ({ ...prev, profilePicture: result.assets[0].uri }));
    }
  };

  // Take photo with camera
  const takePhoto = async () => {
    // Request permission
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need camera permissions to take a photo.');
      return;
    }

    // Launch camera
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setProfile(prev => ({ ...prev, profilePicture: result.assets[0].uri }));
    }
  };

  // Show action sheet for image selection
  const selectImage = () => {
    Alert.alert(
      'Select Profile Picture',
      'Choose an option',
      [
        { text: 'Take Photo', onPress: takePhoto },
        { text: 'Choose from Library', onPress: pickImage },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleSave = async () => {
    console.log('🔴 BUTTON CLICKED - handleSave called!');
    console.log('🔴 Profile state:', profile);
    
    if (!profile.name || !profile.school || !profile.major) {
      console.log('🔴 Validation failed - missing fields');
      Alert.alert('Missing Information', 'Please fill required fields!');
      return;
    }
    
    console.log('🔴 Validation passed, proceeding to save...');
  
    try {
      const token = await AsyncStorage.getItem("token");
      
      console.log('=== SAVING PROFILE ===');
      console.log('API_URL:', API_URL);
      console.log('Full URL:', `${API_URL}/api/profile`);
      console.log('Profile data:', JSON.stringify(profile, null, 2));
      console.log('Token exists:', !!token);
      console.log('Token value:', token);

      if (!token) {
        Alert.alert("Error", "No authentication token found. Please login again.");
        return;
      }

      const res = await axios.post(`${API_URL}/api/profile`, profile, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      });

      console.log('Profile saved successfully:', JSON.stringify(res.data, null, 2));

      Alert.alert("Success", isEditing ? "Profile updated!" : "Profile created!");

      navigation.replace("ProfileView", {
        profile: res.data,
      });

    } catch (err) {
      console.error('=== PROFILE SAVE ERROR ===');
      console.error('Error type:', err.code);
      console.error('Status:', err.response?.status);
      console.error('Error data:', JSON.stringify(err.response?.data, null, 2));
      console.error('Error message:', err.message);
      console.error('Request config:', err.config?.url);
      
      let errorMessage = "Profile save failed";
      if (err.code === 'ECONNABORTED') {
        errorMessage = "Request timeout. Is your backend running?";
      } else if (err.response?.status === 401) {
        errorMessage = "Authentication failed. Please login again.";
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      }
      
      Alert.alert("Error", errorMessage);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{isEditing ? 'Edit Your Profile' : 'Create Your Profile'}</Text>
        <Text style={styles.subtitle}>
          {isEditing ? 'Update your information below' : "Let's help you connect with the CUNY community!"}
        </Text>

        {/* Profile Picture Section */}
        <View style={styles.section}>
          <Text style={styles.label}>Profile Picture</Text>
          <View style={styles.profilePictureContainer}>
            <TouchableOpacity style={styles.profilePictureWrapper} onPress={selectImage}>
              {profile.profilePicture ? (
                <Image source={{ uri: profile.profilePicture }} style={styles.profilePicture} />
              ) : (
                <View style={styles.profilePicturePlaceholder}>
                  <Ionicons name="camera" size={40} color="#9CA3AF" />
                  <Text style={styles.placeholderText}>Add Photo</Text>
                </View>
              )}
            </TouchableOpacity>
            {profile.profilePicture && (
              <TouchableOpacity 
                style={styles.changePhotoButton} 
                onPress={selectImage}
              >
                <Text style={styles.changePhotoText}>Change Photo</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Full Name *</Text>
          <TextInput
            style={styles.input}
            value={profile.name}
            onChangeText={(text) => setProfile({...profile, name: text})}
            placeholder="Enter your full name"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>CUNY School *</Text>
          <View style={styles.chipContainer}>
            {schools.map(school => (
              <TouchableOpacity
                key={school}
                style={[styles.chip, profile.school === school && styles.chipSelected]}
                onPress={() => setProfile({...profile, school})}
              >
                <Text style={[styles.chipText, profile.school === school && styles.chipTextSelected]}>
                  {school}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Major *</Text>
          <TextInput
            style={styles.input}
            value={profile.major}
            onChangeText={(text) => setProfile({...profile, major: text})}
            placeholder="e.g., Computer Science"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Minor (Optional)</Text>
          <TextInput
            style={styles.input}
            value={profile.minor}
            onChangeText={(text) => setProfile({...profile, minor: text})}
            placeholder="e.g., Business"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>My Interests</Text>
          <View style={styles.chipContainer}>
            {interestOptions.map(interest => (
              <TouchableOpacity
                key={interest}
                style={[styles.chip, profile.interests.includes(interest) && styles.chipSelected]}
                onPress={() => toggleInterest(interest)}
              >
                <Text style={[styles.chipText, profile.interests.includes(interest) && styles.chipTextSelected]}>
                  {interest}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Looking For</Text>
          <View style={styles.chipContainer}>
            {lookingForOptions.map(option => (
              <TouchableOpacity
                key={option}
                style={[styles.chip, profile.lookingFor.includes(option) && styles.chipSelected]}
                onPress={() => toggleLookingFor(option)}
              >
                <Text style={[styles.chipText, profile.lookingFor.includes(option) && styles.chipTextSelected]}>
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Borough</Text>
          <View style={styles.chipContainer}>
            {boroughOptions.map(borough => (
              <TouchableOpacity
                key={borough}
                style={[styles.chip, profile.borough === borough && styles.chipSelected]}
                onPress={() => setProfile({...profile, borough})}
              >
                <Text style={[styles.chipText, profile.borough === borough && styles.chipTextSelected]}>
                  {borough}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>
            {isEditing ? 'Update Profile' : 'Save Profile'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  profilePictureContainer: {
    alignItems: 'center',
  },
  profilePictureWrapper: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'hidden',
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#d1d5db',
  },
  profilePicture: {
    width: '100%',
    height: '100%',
  },
  profilePicturePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  },
  placeholderText: {
    marginTop: 8,
    fontSize: 14,
    color: '#9CA3AF',
  },
  changePhotoButton: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#003f87',
    borderRadius: 20,
  },
  changePhotoText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#1f2937',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  chipSelected: {
    backgroundColor: '#003f87',
    borderColor: '#003f87',
  },
  chipText: {
    fontSize: 14,
    color: '#6b7280',
  },
  chipTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#003f87',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 40,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});