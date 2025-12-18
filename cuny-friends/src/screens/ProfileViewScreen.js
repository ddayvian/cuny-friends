import React from 'react';
import { View, Text, ScrollView, StyleSheet, SafeAreaView, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileViewScreen({ route, navigation }) {
  const { profile } = route.params || { profile: {} };

  const handleEdit = () => {
    navigation.navigate('ProfileCreation', { existingProfile: profile });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.profileHeader}>
          {profile.profilePicture ? (
            <Image 
              source={{ uri: profile.profilePicture }} 
              style={styles.profileImage}
            />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{profile.name?.charAt(0).toUpperCase() || 'U'}</Text>
            </View>
          )}
          <Text style={styles.profileName}>{profile.name}</Text>
          <Text style={styles.profileSchool}>
            {profile.school ? `${profile.school} Student` : 'CUNY Student'}
          </Text>
          
          {/* Edit Button */}
          <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
            <Ionicons name="pencil" size={18} color="#fff" />
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {profile.major && (
          <View style={styles.profileSection}>
            <Text style={styles.profileSectionTitle}>📚 Academic Info</Text>
            <Text style={styles.profileText}>Major: {profile.major}</Text>
            {profile.minor && <Text style={styles.profileText}>Minor: {profile.minor}</Text>}
          </View>
        )}

        {profile.interests?.length > 0 && (
          <View style={styles.profileSection}>
            <Text style={styles.profileSectionTitle}>💡 Interests</Text>
            <View style={styles.chipContainer}>
              {profile.interests.map((interest, index) => (
                <View key={`${interest}-${index}`} style={styles.chipDisplay}>
                  <Text style={styles.chipDisplayText}>{interest}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {profile.lookingFor?.length > 0 && (
          <View style={styles.profileSection}>
            <Text style={styles.profileSectionTitle}>🔍 Looking For</Text>
            <View style={styles.chipContainer}>
              {profile.lookingFor.map((item, index) => (
                <View key={`${item}-${index}`} style={styles.chipDisplay}>
                  <Text style={styles.chipDisplayText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {profile.borough && (
          <View style={styles.profileSection}>
            <Text style={styles.profileSectionTitle}>📍 Location</Text>
            <Text style={styles.profileText}>{profile.borough}</Text>
          </View>
        )}

        {profile.clubs && profile.clubs.length > 0 && (
          <View style={styles.profileSection}>
            <Text style={styles.profileSectionTitle}>🎉 My Clubs</Text>
            {profile.clubs.map((club, index) => (
              <View key={club._id || index} style={styles.clubItem}>
                <View style={styles.clubIconSmall}>
                  <Ionicons name="people" size={16} color="#003f87" />
                </View>
                <View style={styles.clubDetails}>
                  <Text style={styles.clubItemName}>{club.name}</Text>
                  <Text style={styles.clubItemCategory}>{club.category} • {club.school}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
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
  profileHeader: {
    alignItems: 'center',
    marginBottom: 30,
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#003f87',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 15,
    borderWidth: 3,
    borderColor: '#003f87',
  },
  avatarText: {
    fontSize: 40,
    color: '#fff',
    fontWeight: 'bold',
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 5,
  },
  profileSchool: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 15,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#003f87',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 10,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  profileSection: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  profileSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  profileText: {
    fontSize: 16,
    color: '#4b5563',
    marginBottom: 8,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chipDisplay: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#0284c7',
  },
  chipDisplayText: {
    color: '#0369a1',
    fontSize: 14,
    fontWeight: '500',
  },
  clubItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  clubIconSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EBF5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  clubDetails: {
    flex: 1,
  },
  clubItemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  clubItemCategory: {
    fontSize: 13,
    color: '#6b7280',
  },
});