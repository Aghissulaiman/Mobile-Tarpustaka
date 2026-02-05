import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Image, Modal } from 'react-native';
import { User, Mail, Lock, BookOpen, GraduationCap, IdCard, Shield, Edit2, Save, X, Camera } from 'lucide-react-native';

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  const [profileData, setProfileData] = useState({
    username: "By-Aghis_Studio",
    email: "by-aghis_studio@gmail.com",
    password: "aghis97531",
    kelas: "11",
    jurusan: "RPL 5",
    nipd: "847623923",
    role: "admin"
  });

  const [editData, setEditData] = useState({ ...profileData });

  const handleSave = () => {
    setProfileData({ ...editData });
    setIsEditing(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  const handleCancel = () => {
    setEditData({ ...profileData });
    setIsEditing(false);
  };

  const InfoItem = ({ icon: Icon, label, value, editable = false, isPassword = false }) => (
    <View style={styles.infoItem}>
      <View style={styles.infoLeft}>
        <View style={styles.iconBox}>
          <Icon size={20} color="#0077ff" />
        </View>
        <View style={styles.infoTextContainer}>
          <Text style={styles.infoLabel}>{label}</Text>
          {isEditing && editable ? (
            <TextInput
              style={styles.input}
              value={editData[value]}
              onChangeText={(text) => setEditData({ ...editData, [value]: text })}
              secureTextEntry={isPassword}
              placeholder={`Masukkan ${label}`}
            />
          ) : (
            <Text style={styles.infoValue}>
              {isPassword ? '••••••••' : profileData[value]}
            </Text>
          )}
        </View>
      </View>
      {!editable && (
        <View style={styles.lockBadge}>
          <Lock size={14} color="#6b7280" />
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}


      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Picture */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <Image
              source={{ uri: 'https://i.pinimg.com/736x/53/b8/9e/53b89e9cf7cd6ed10f6d94d803a75dcf.jpg' }}
              style={styles.avatar}
            />
            <TouchableOpacity style={styles.cameraButton} activeOpacity={0.7}>
              <Camera size={18} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={styles.profileName}>{profileData.username}</Text>
          <View style={styles.roleBadge}>
            <Shield size={14} color="#fff" />
            <Text style={styles.roleText}>{profileData.role.toUpperCase()}</Text>
          </View>
        </View>

        {/* Profile Info */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Informasi Pribadi</Text>
            <Text style={styles.cardSubtitle}>Data yang bisa diedit</Text>
          </View>
          
          <InfoItem icon={User} label="Username" value="username" editable={true} />
          <View style={styles.divider} />
          <InfoItem icon={Mail} label="Email" value="email" editable={true} />
        </View>

        {/* Academic Info */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Informasi Akademik</Text>
            <Text style={styles.cardSubtitle}>Data tidak dapat diubah</Text>
          </View>
          
          <InfoItem icon={BookOpen} label="Kelas" value="kelas" editable={false} />
          <View style={styles.divider} />
          <InfoItem icon={GraduationCap} label="Jurusan" value="jurusan" editable={false} />
          <View style={styles.divider} />
          <InfoItem icon={IdCard} label="NIPD" value="nipd" editable={false} />
        </View>

        {/* Security Info */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Keamanan</Text>
            <Text style={styles.cardSubtitle}>Informasi sensitif</Text>
          </View>
          
          <InfoItem icon={Lock} label="Password" value="password" editable={false} isPassword={true} />
          <View style={styles.divider} />
          <InfoItem icon={Shield} label="Role" value="role" editable={false} />
        </View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          {!isEditing ? (
            <TouchableOpacity 
              style={styles.editButton}
              onPress={() => setIsEditing(true)}
              activeOpacity={0.8}
            >
              <Edit2 size={20} color="#fff" />
              <Text style={styles.editButtonText}>Edit Profil</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.editActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={handleCancel}
                activeOpacity={0.8}
              >
                <X size={20} color="#ef4444" />
                <Text style={styles.cancelButtonText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.saveButton}
                onPress={handleSave}
                activeOpacity={0.8}
              >
                <Save size={20} color="#fff" />
                <Text style={styles.saveButtonText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.bottomSpace} />
      </ScrollView>

      {/* Success Modal */}
      <Modal
        visible={showSuccess}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.successOverlay}>
          <View style={styles.successCard}>
            <View style={styles.successIcon}>
              <Save size={32} color="#fff" />
            </View>
            <Text style={styles.successTitle}>Berhasil!</Text>
            <Text style={styles.successMessage}>Profil Anda telah diperbarui</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f4ff',
  },
  header: {
    backgroundColor: '#0077ff',
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#bfdbfe',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: '#fff',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#0077ff',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0077ff',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  cardHeader: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#9ca3af',
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1f2937',
  },
  input: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1f2937',
    borderBottomWidth: 2,
    borderBottomColor: '#0077ff',
    paddingVertical: 4,
  },
  lockBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#f3f4f6',
    marginLeft: 68,
  },
  actionContainer: {
    marginTop: 8,
    marginBottom: 16,
  },
  editButton: {
    backgroundColor: '#0077ff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
    elevation: 2,
    shadowColor: '#0077ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  editActions: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#ef4444',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#10b981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
    elevation: 2,
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  bottomSpace: {
    height: 24,
  },
  // Success Modal
  successOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    maxWidth: 280,
    width: '80%',
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#10b981',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  successMessage: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
});