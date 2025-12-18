import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@env';

export default function MatchesScreen() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasProfile, setHasProfile] = useState(true);

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      
      const res = await axios.get(`${API_URL}/api/matches`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMatches(res.data);
      setHasProfile(true);
      setLoading(false);
    } catch (err) {
      console.error('Fetch matches error:', err);
      
      if (err.response?.status === 404) {
        setHasProfile(false);
      } else {
        Alert.alert('Error', 'Failed to load matches');
      }
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMatches();
    setRefreshing(false);
  };

  const getMatchColor = (percentage) => {
    if (percentage >= 70) return '#10b981'; // green
    if (percentage >= 50) return '#f59e0b'; // orange
    return '#6b7280'; // gray
  };

  const renderMatchBadge = (label, matched) => {
    if (!matched) return null;
    
    return (
      <View style={styles.matchBadge}>
        <Ionicons name="checkmark-circle" size={14} color="#10b981" />
        <Text style={styles.matchBadgeText}>{label}</Text>
      </View>
    );
  };

  const renderMatchCard = (match) => {
    const { profile, score, matchDetails, matchPercentage } = match;

    return (
      <View key={profile._id} style={styles.matchCard}>
        {/* Match Percentage Circle */}
        <View style={styles.matchHeader}>
          <View style={styles.profileImageSection}>
            {profile.profilePicture ? (
              <Image source={{ uri: profile.profilePicture }} style={styles.profileImage} />
            ) : (
              <View style={styles.profileImagePlaceholder}>
                <Text style={styles.profileImageText}>
                  {profile.name?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.matchInfo}>
            <Text style={styles.matchName}>{profile.name}</Text>
            <Text style={styles.matchSchool}>{profile.school}</Text>
            <Text style={styles.matchMajor}>{profile.major}</Text>
          </View>

          <View style={[styles.matchPercentageCircle, { borderColor: getMatchColor(matchPercentage) }]}>
            <Text style={[styles.matchPercentageText, { color: getMatchColor(matchPercentage) }]}>
              {matchPercentage}%
            </Text>
            <Text style={styles.matchLabel}>Match</Text>
          </View>
        </View>

        {/* Match Details */}
        <View style={styles.matchDetailsSection}>
          <Text style={styles.matchDetailsTitle}>What you have in common:</Text>
          
          <View style={styles.matchBadgesContainer}>
            {renderMatchBadge('Same School', matchDetails.school)}
            {renderMatchBadge('Same Major', matchDetails.major)}
            {renderMatchBadge('Same Minor', matchDetails.minor)}
            {renderMatchBadge('Same Borough', matchDetails.borough)}
            {matchDetails.interests > 0 && (
              <View style={styles.matchBadge}>
                <Ionicons name="checkmark-circle" size={14} color="#10b981" />
                <Text style={styles.matchBadgeText}>
                  {matchDetails.interests} Shared Interest{matchDetails.interests > 1 ? 's' : ''}
                </Text>
              </View>
            )}
            {matchDetails.lookingFor > 0 && (
              <View style={styles.matchBadge}>
                <Ionicons name="checkmark-circle" size={14} color="#10b981" />
                <Text style={styles.matchBadgeText}>
                  {matchDetails.lookingFor} Shared Goal{matchDetails.lookingFor > 1 ? 's' : ''}
                </Text>
              </View>
            )}
          </View>

          {/* Interests */}
          {profile.interests && profile.interests.length > 0 && (
            <View style={styles.interestsSection}>
              <Text style={styles.interestsSectionTitle}>Interests:</Text>
              <View style={styles.interestsContainer}>
                {profile.interests.slice(0, 5).map((interest, index) => (
                  <View key={index} style={styles.interestChip}>
                    <Text style={styles.interestChipText}>{interest}</Text>
                  </View>
                ))}
                {profile.interests.length > 5 && (
                  <View style={styles.interestChip}>
                    <Text style={styles.interestChipText}>+{profile.interests.length - 5}</Text>
                  </View>
                )}
              </View>
            </View>
          )}

          {/* Looking For */}
          {profile.lookingFor && profile.lookingFor.length > 0 && (
            <View style={styles.lookingForSection}>
              <Text style={styles.lookingForTitle}>Looking for:</Text>
              <Text style={styles.lookingForText}>
                {profile.lookingFor.join(', ')}
              </Text>
            </View>
          )}
        </View>

        {/* Connect Button */}
        <TouchableOpacity style={styles.connectButton}>
          <Ionicons name="person-add" size={18} color="#fff" />
          <Text style={styles.connectButtonText}>Connect</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Finding your matches...</Text>
      </View>
    );
  }

  if (!hasProfile) {
    return (
      <View style={styles.noProfileContainer}>
        <Ionicons name="person-circle-outline" size={80} color="#d1d5db" />
        <Text style={styles.noProfileTitle}>Complete Your Profile</Text>
        <Text style={styles.noProfileText}>
          Create your profile to start finding students who match your interests!
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Your Matches</Text>
        <Text style={styles.headerSubtitle}>
          {matches.length} student{matches.length !== 1 ? 's' : ''} found
        </Text>
      </View>

      {/* Matches List */}
      <ScrollView
        style={styles.matchesList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {matches.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color="#d1d5db" />
            <Text style={styles.emptyStateTitle}>No matches yet</Text>
            <Text style={styles.emptyStateText}>
              Check back later as more students join!
            </Text>
          </View>
        ) : (
          matches.map(match => renderMatchCard(match))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 12,
  },
  noProfileContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 40,
  },
  noProfileTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 16,
    marginBottom: 8,
  },
  noProfileText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  matchesList: {
    flex: 1,
    padding: 20,
  },
  matchCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  matchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileImageSection: {
    marginRight: 16,
  },
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
    borderColor: '#003f87',
  },
  profileImagePlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#003f87',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImageText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  matchInfo: {
    flex: 1,
  },
  matchName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  matchSchool: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 2,
  },
  matchMajor: {
    fontSize: 14,
    color: '#4b5563',
    fontWeight: '500',
  },
  matchPercentageCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  matchPercentageText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  matchLabel: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: -2,
  },
  matchDetailsSection: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 16,
  },
  matchDetailsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4b5563',
    marginBottom: 12,
  },
  matchBadgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  matchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  matchBadgeText: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '600',
  },
  interestsSection: {
    marginBottom: 12,
  },
  interestsSectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4b5563',
    marginBottom: 8,
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  interestChip: {
    backgroundColor: '#EBF5FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  interestChipText: {
    fontSize: 12,
    color: '#003f87',
    fontWeight: '500',
  },
  lookingForSection: {
    marginTop: 8,
  },
  lookingForTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4b5563',
    marginBottom: 4,
  },
  lookingForText: {
    fontSize: 13,
    color: '#6b7280',
  },
  connectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#003f87',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
    gap: 8,
  },
  connectButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
});