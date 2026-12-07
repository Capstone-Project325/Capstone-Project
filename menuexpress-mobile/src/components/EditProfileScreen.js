import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

const GREEN = '#008000';
const API_URL = 'http://127.0.0.1:8000/api/auth';

export default function EditProfileScreen({
  user = {},
  onSave,
  onBack,
}) {
  const [fullName, setFullName] = useState(
    user.fullName || ''
  );

  const [phone, setPhone] = useState(
    user.phone || ''
  );

  const [birthday, setBirthday] = useState(
    user.birthday || ''
  );

  const [saving, setSaving] = useState(false);

  const showMessage = (title, message) => {
    if (Platform.OS === 'web') {
      window.alert(message);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleSave = async () => {
    if (saving) return;

    if (!fullName.trim()) {
      showMessage(
        'Full name required',
        'Please enter your full name.'
      );
      return;
    }

    if (
      phone.trim() &&
      phone.replace(/\D/g, '').length < 10
    ) {
      showMessage(
        'Invalid phone number',
        'Please enter a valid phone number.'
      );
      return;
    }

    if (
      birthday.trim() &&
      !/^\d{4}-\d{2}-\d{2}$/.test(birthday.trim())
    ) {
      showMessage(
        'Invalid birthday',
        'Use YYYY-MM-DD for your birthday.'
      );
      return;
    }

    setSaving(true);

    try {
      const csrfResponse = await fetch(
        `${API_URL}/csrf/`,
        {
          credentials: 'include',
        }
      );

      if (!csrfResponse.ok) {
        throw new Error('Unable to obtain CSRF token.');
      }

      const csrfData = await csrfResponse.json();

      const response = await fetch(
        `${API_URL}/profile/update/`,
        {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': csrfData.csrfToken,
          },
          body: JSON.stringify({
            fullName: fullName.trim(),
            email: user.email || '',
            phone: phone.trim(),
            birthday: birthday.trim() || null,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        showMessage(
          'Success',
          'Profile updated successfully.'
        );

        if (onSave) {
          onSave(data.user);
        } else {
          onBack?.();
        }
      } else {
        showMessage(
          'Update failed',
          data.error ||
            data.detail ||
            'Unable to update profile.'
        );
      }
    } catch (error) {
      showMessage(
        'Connection error',
        'Unable to connect to the server.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === 'ios'
          ? 'padding'
          : undefined
      }
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
        >
          <Ionicons
            name="chevron-back"
            size={21}
            color={GREEN}
          />

          <Text style={styles.backText}>
            Back to profile
          </Text>
        </TouchableOpacity>

        <Text style={styles.title}>
          Edit profile
        </Text>

        <Text style={styles.subtitle}>
          Keep your personal details up to date.
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Full name */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            Full name
          </Text>

          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder="Enter your full name"
            placeholderTextColor="#AAAAAA"
            autoCapitalize="words"
            autoComplete="name"
          />
        </View>

        {/* Email */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            Email
          </Text>

          <TextInput
            style={[
              styles.input,
              styles.disabledInput,
            ]}
            value={user.email || ''}
            editable={false}
          />

          <Text style={styles.helperText}>
            Your sign-in email cannot be changed here.
          </Text>
        </View>

        {/* Phone number */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            Phone number
          </Text>

          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="(555) 000-0000"
            placeholderTextColor="#AAAAAA"
            keyboardType="phone-pad"
            autoComplete="tel"
          />
        </View>

        {/* Birthday */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            Birthday (optional)
          </Text>

          <TextInput
            style={styles.input}
            value={birthday}
            onChangeText={setBirthday}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#AAAAAA"
            maxLength={10}
          />

          <Text style={styles.helperText}>
            Example: 2000-05-15
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.saveButton,
            saving && { opacity: 0.6 },
          ]}
          activeOpacity={0.8}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveButtonText}>
            {saving ? 'Saving...' : 'Save changes'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={onBack}
        >
          <Text style={styles.cancelText}>
            Cancel
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 28,
    backgroundColor: '#FFFFFF',
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 28,
  },

  backText: {
    fontSize: 15,
    color: GREEN,
    fontWeight: '500',
  },

  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: GREEN,
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 14,
    color: '#777777',
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 25,
  },

  inputGroup: {
    marginBottom: 22,
  },

  label: {
    fontSize: 15,
    color: GREEN,
    fontWeight: '500',
    marginBottom: 9,
  },

  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#E0E5DF',
    borderRadius: 9,
    backgroundColor: '#FAFCFA',
    paddingHorizontal: 15,
    fontSize: 16,
    color: GREEN,
  },

  disabledInput: {
    backgroundColor: '#EEEEEE',
    color: '#777777',
  },

  helperText: {
    fontSize: 12,
    color: '#888888',
    marginTop: 9,
  },

  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 30,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },

  saveButton: {
    backgroundColor: GREEN,
    borderRadius: 9,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },

  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  cancelButton: {
    alignItems: 'center',
    paddingTop: 17,
    paddingBottom: 5,
  },

  cancelText: {
    fontSize: 16,
    color: GREEN,
    fontWeight: '500',
  },
});