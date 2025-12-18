import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, RefreshControl, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@env';

export default function ClubsScreen({ navigation }) {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userClubs, setUserClubs] = useState([]);
  const [userId, setUserId] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [selectedClub, setSelectedClub] = useState(null);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(false);
  
  // New club form data
  const [clubForm, setClubForm] = useState({
    name: '',
    description: '',
    school: '',
    category: '',
    meetingInfo: '',
    contactEmail: '',
  });

  const createCategories = ['Academic', 'Sports', 'Arts', 'Technology', 'Social', 'Cultural', 'Service', 'Other'];
  const schools = ['Baruch College', 'Brooklyn College', 'City College', 'Hunter College', 'Queens College', 'Lehman College', 'Other'];

  useEffect(() => {
    fetchClubs();
    fetchUserProfile();
  }, []);

  const fetchClubs = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/clubs`);
      setClubs(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Fetch clubs error:', err);
      Alert.alert('Error', 'Failed to load clubs');
      setLoading(false);
    }
  };

  const fetchUserProfile = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const res = await axios.get(`${API_URL}/api/profile/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUserClubs(res.data.clubs?.map(club => club._id) || []);
      setUserId(res.data.user);
    } catch (err) {
      console.error('Fetch profile error:', err);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchClubs();
    await fetchUserProfile();
    setRefreshing(false);
  };

  const handleCreateClub = async () => {
    if (!clubForm.name || !clubForm.description || !clubForm.school || !clubForm.category) {
      Alert.alert('Missing Fields', 'Please fill in all required fields (Name, Description, School, Category)');
      return;
    }

    setCreating(true);

    try {
      const token = await AsyncStorage.getItem('token');

      await axios.post(`${API_URL}/api/clubs`, clubForm, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      Alert.alert('Success', 'Club created successfully!');
      
      setClubForm({
        name: '',
        description: '',
        school: '',
        category: '',
        meetingInfo: '',
        contactEmail: '',
      });
      
      setShowCreateModal(false);
      fetchClubs();
      fetchUserProfile();
    } catch (err) {
      console.error('Create club error:', err);
      Alert.alert('Error', err.response?.data?.message || 'Failed to create club');
    } finally {
      setCreating(false);
    }
  };

  const handleEditClub = async () => {
    if (!clubForm.name || !clubForm.description || !clubForm.school || !clubForm.category) {
      Alert.alert('Missing Fields', 'Please fill in all required fields');
      return;
    }

    setEditing(true);

    try {
      const token = await AsyncStorage.getItem('token');

      await axios.put(`${API_URL}/api/clubs/${selectedClub._id}`, clubForm, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      Alert.alert('Success', 'Club updated successfully!');
      
      setShowEditModal(false);
      setSelectedClub(null);
      fetchClubs();
    } catch (err) {
      console.error('Update club error:', err);
      Alert.alert('Error', err.response?.data?.message || 'Failed to update club');
    } finally {
      setEditing(false);
    }
  };

  const openEditModal = (club) => {
    setSelectedClub(club);
    setClubForm({
      name: club.name,
      description: club.description,
      school: club.school,
      category: club.category,
      meetingInfo: club.meetingInfo || '',
      contactEmail: club.contactEmail || '',
    });
    setShowEditModal(true);
  };

  const openMembersModal = async (club) => {
    try {
      const res = await axios.get(`${API_URL}/api/clubs/${club._id}`);
      setSelectedClub(res.data);
      setShowMembersModal(true);
    } catch (err) {
      console.error('Fetch club details error:', err);
      Alert.alert('Error', 'Failed to load club members');
    }
  };

  const handleJoinClub = async (clubId) => {
    try {
      const token = await AsyncStorage.getItem('token');
      await axios.post(`${API_URL}/api/clubs/${clubId}/join`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      Alert.alert('Success', 'You joined the club!');
      fetchClubs();
      fetchUserProfile();
    } catch (err) {
      console.error('Join club error:', err);
      Alert.alert('Error', err.response?.data?.message || 'Failed to join club');
    }
  };

  const handleLeaveClub = async (clubId) => {
    Alert.alert(
      'Leave Club',
      'Are you sure you want to leave this club?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('token');
              await axios.post(`${API_URL}/api/clubs/${clubId}/leave`, {}, {
                headers: { Authorization: `Bearer ${token}` }
              });
              
              Alert.alert('Success', 'You left the club');
              fetchClubs();
              fetchUserProfile();
            } catch (err) {
              console.error('Leave club error:', err);
              Alert.alert('Error', 'Failed to leave club');
            }
          }
        }
      ]
    );
  };

  const handleDeleteClub = async (clubId) => {
    Alert.alert(
      'Delete Club',
      'Are you sure you want to delete this club? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('token');
              await axios.delete(`${API_URL}/api/clubs/${clubId}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              
              Alert.alert('Success', 'Club deleted');
              fetchClubs();
              fetchUserProfile();
            } catch (err) {
              console.error('Delete club error:', err);
              Alert.alert('Error', 'Failed to delete club');
            }
          }
        }
      ]
    );
  };

  const renderClubCard = (club) => {
    const isMember = userClubs.includes(club._id);
    const isCreator = userId && club.creator?._id === userId;

    return (
      <View key={club._id} style={styles.clubCard}>
        <View style={styles.clubHeader}>
          <View style={styles.clubIconContainer}>
            <Ionicons name="people" size={24} color="#003f87" />
          </View>
          <View style={styles.clubInfo}>
            <Text style={styles.clubName}>{club.name}</Text>
            <Text style={styles.clubSchool}>{club.school}</Text>
          </View>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{club.category}</Text>
          </View>
        </View>

        <Text style={styles.clubDescription} numberOfLines={3}>
          {club.description}
        </Text>

        {club.meetingInfo && (
          <View style={styles.meetingInfo}>
            <Ionicons name="time-outline" size={16} color="#6b7280" />
            <Text style={styles.meetingInfoText}>{club.meetingInfo}</Text>
          </View>
        )}

        <View style={styles.clubFooter}>
          <TouchableOpacity 
            style={styles.memberCount}
            onPress={() => openMembersModal(club)}
          >
            <Ionicons name="people-outline" size={16} color="#003f87" />
            <Text style={styles.memberCountText}>
              {club.members?.length || 0} members
            </Text>
          </TouchableOpacity>

          <View style={styles.actionButtons}>
            {isCreator && (
              <>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => openEditModal(club)}
                >
                  <Ionicons name="pencil" size={16} color="#003f87" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteClub(club._id)}
                >
                  <Ionicons name="trash-outline" size={16} color="#dc2626" />
                </TouchableOpacity>
              </>
            )}
            
            {isMember ? (
              <TouchableOpacity
                style={[styles.actionButton, styles.leaveButton]}
                onPress={() => handleLeaveClub(club._id)}
              >
                <Text style={styles.leaveButtonText}>Leave</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleJoinClub(club._id)}
              >
                <Text style={styles.actionButtonText}>Join</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  const renderClubForm = (isEditing = false) => (
    <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
      <View style={styles.formSection}>
        <Text style={styles.formLabel}>Club Name *</Text>
        <TextInput
          style={styles.formInput}
          value={clubForm.name}
          onChangeText={(text) => setClubForm({ ...clubForm, name: text })}
          placeholder="e.g., Computer Science Club"
          placeholderTextColor="#9CA3AF"
        />
      </View>

      <View style={styles.formSection}>
        <Text style={styles.formLabel}>Description *</Text>
        <TextInput
          style={[styles.formInput, styles.textArea]}
          value={clubForm.description}
          onChangeText={(text) => setClubForm({ ...clubForm, description: text })}
          placeholder="Tell us about your club..."
          placeholderTextColor="#9CA3AF"
          multiline
          numberOfLines={4}
        />
      </View>

      <View style={styles.formSection}>
        <Text style={styles.formLabel}>School *</Text>
        <View style={styles.chipContainer}>
          {schools.map(school => (
            <TouchableOpacity
              key={school}
              style={[
                styles.formChip,
                clubForm.school === school && styles.formChipSelected
              ]}
              onPress={() => setClubForm({ ...clubForm, school })}
            >
              <Text style={[
                styles.formChipText,
                clubForm.school === school && styles.formChipTextSelected
              ]}>
                {school}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.formSection}>
        <Text style={styles.formLabel}>Category *</Text>
        <View style={styles.chipContainer}>
          {createCategories.map(category => (
            <TouchableOpacity
              key={category}
              style={[
                styles.formChip,
                clubForm.category === category && styles.formChipSelected
              ]}
              onPress={() => setClubForm({ ...clubForm, category })}
            >
              <Text style={[
                styles.formChipText,
                clubForm.category === category && styles.formChipTextSelected
              ]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.formSection}>
        <Text style={styles.formLabel}>Meeting Info (Optional)</Text>
        <TextInput
          style={styles.formInput}
          value={clubForm.meetingInfo}
          onChangeText={(text) => setClubForm({ ...clubForm, meetingInfo: text })}
          placeholder="e.g., Tuesdays at 3 PM in Room 401"
          placeholderTextColor="#9CA3AF"
        />
      </View>

      <View style={styles.formSection}>
        <Text style={styles.formLabel}>Contact Email (Optional)</Text>
        <TextInput
          style={styles.formInput}
          value={clubForm.contactEmail}
          onChangeText={(text) => setClubForm({ ...clubForm, contactEmail: text })}
          placeholder="club@email.com"
          placeholderTextColor="#9CA3AF"
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <TouchableOpacity
        style={[styles.submitButton, (creating || editing) && styles.submitButtonDisabled]}
        onPress={isEditing ? handleEditClub : handleCreateClub}
        disabled={creating || editing}
      >
        <Text style={styles.submitButtonText}>
          {creating || editing ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update Club' : 'Create Club')}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading clubs...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>CUNY Clubs</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add-circle" size={28} color="#003f87" />
        </TouchableOpacity>
      </View>

      {/* Clubs List */}
      <ScrollView
        style={styles.clubsList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {clubs.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={64} color="#d1d5db" />
            <Text style={styles.emptyStateTitle}>No clubs yet</Text>
            <Text style={styles.emptyStateText}>Be the first to create a club!</Text>
          </View>
        ) : (
          clubs.map(club => renderClubCard(club))
        )}
      </ScrollView>

      {/* Create Club Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Ionicons name="close" size={28} color="#1f2937" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Create Club</Text>
            <View style={{ width: 28 }} />
          </View>
          {renderClubForm(false)}
        </View>
      </Modal>

      {/* Edit Club Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowEditModal(false)}>
              <Ionicons name="close" size={28} color="#1f2937" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Edit Club</Text>
            <View style={{ width: 28 }} />
          </View>
          {renderClubForm(true)}
        </View>
      </Modal>

      {/* Members Modal */}
      <Modal
        visible={showMembersModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowMembersModal(false)}
      >
        <View style={styles.membersModalOverlay}>
          <View style={styles.membersModalContent}>
            <View style={styles.membersModalHeader}>
              <Text style={styles.membersModalTitle}>Club Members</Text>
              <TouchableOpacity onPress={() => setShowMembersModal(false)}>
                <Ionicons name="close" size={24} color="#1f2937" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.membersList}>
              {selectedClub?.members && selectedClub.members.length > 0 ? (
                selectedClub.members.map((member, index) => (
                  <View key={member._id || index} style={styles.memberItem}>
                    <View style={styles.memberAvatar}>
                      <Text style={styles.memberAvatarText}>
                        {member.name?.charAt(0).toUpperCase() || 'U'}
                      </Text>
                    </View>
                    <View style={styles.memberInfo}>
                      <Text style={styles.memberName}>{member.name || 'User'}</Text>
                      <Text style={styles.memberEmail}>{member.email}</Text>
                    </View>
                    {selectedClub.creator?._id === member._id && (
                      <View style={styles.creatorBadge}>
                        <Text style={styles.creatorBadgeText}>Creator</Text>
                      </View>
                    )}
                  </View>
                ))
              ) : (
                <Text style={styles.noMembersText}>No members yet</Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  },
  createButton: {
    padding: 4,
  },
  clubsList: {
    flex: 1,
    marginTop: 16,
  },
  clubCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  clubHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  clubIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EBF5FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  clubInfo: {
    flex: 1,
  },
  clubName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 2,
  },
  clubSchool: {
    fontSize: 14,
    color: '#6b7280',
  },
  categoryBadge: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 12,
    color: '#4b5563',
    fontWeight: '600',
  },
  clubDescription: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
    marginBottom: 8,
  },
  meetingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  meetingInfoText: {
    fontSize: 13,
    color: '#6b7280',
    marginLeft: 6,
  },
  clubFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  memberCount: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  memberCountText: {
    fontSize: 14,
    color: '#003f87',
    marginLeft: 6,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  editButton: {
    padding: 8,
    backgroundColor: '#EBF5FF',
    borderRadius: 8,
  },
  deleteButton: {
    padding: 8,
    backgroundColor: '#fee',
    borderRadius: 8,
  },
  actionButton: {
    backgroundColor: '#003f87',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  leaveButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#dc2626',
  },
  leaveButtonText: {
    color: '#dc2626',
    fontSize: 14,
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
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  modalScroll: {
    flex: 1,
    padding: 20,
  },
  formSection: {
    marginBottom: 24,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#1f2937',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  formChip: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  formChipSelected: {
    backgroundColor: '#003f87',
    borderColor: '#003f87',
  },
  formChipText: {
    fontSize: 14,
    color: '#6b7280',
  },
  formChipTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#003f87',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 40,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  membersModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  membersModalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  membersModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  membersModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  membersList: {
    padding: 20,
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  memberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#003f87',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  memberAvatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  memberEmail: {
    fontSize: 14,
    color: '#6b7280',
  },
  creatorBadge: {
    backgroundColor: '#EBF5FF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  creatorBadgeText: {
    fontSize: 12,
    color: '#003f87',
    fontWeight: '600',
  },
  noMembersText: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 14,
    marginTop: 20,
  },
});