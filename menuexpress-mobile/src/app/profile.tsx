import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';

import ProfileScreen from '@/components/ProfileScreen';
import EditProfileScreen from '@/components/EditProfileScreen';
import ChangePasswordScreen from '@/components/ChangePasswordScreen';
import { useAuth } from '@/context/AuthContext';

export default function ProfileRoute() {
  const router = useRouter();
  const { setIsLoggedIn } = useAuth();

  const [user, setUser] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await fetch(
          'http://localhost:8000/api/auth/profile/',
          {
            credentials: 'include',
          }
        );

        if (response.ok) {
          const data = await response.json();
          setUser(data);
        } else if (
          response.status === 401 ||
          response.status === 403
        ) {
          setIsLoggedIn(false);
        } else {
          console.error(
            'Profile request failed:',
            response.status
          );
        }
      } catch (error) {
        console.error('Profile loading failed:', error);
      }
    };

    loadProfile();
  }, [setIsLoggedIn]);

  const handleNavigate = (destination: string) => {
    switch (destination) {
      case 'home':
      case 'order':
        router.push('/');
        break;

      case 'chatbot':
        router.push('/chatbot');
        break;

      case 'rewards':
        router.push('/rewards');
        break;

      case 'editProfile':
        setIsEditing(true);
        break;

      case 'changePassword':
        setIsChangingPassword(true);
        break;
    }
  };

  const handleChangePassword = async ({
    currentPassword,
    newPassword,
  }: {
    currentPassword: string;
    newPassword: string;
  }) => {
    const csrfResponse = await fetch(
      'http://localhost:8000/api/auth/csrf/',
      {
        credentials: 'include',
      }
    );

    if (!csrfResponse.ok) {
      throw new Error('Unable to get CSRF token.');
    }

    const csrfData = await csrfResponse.json();

    const response = await fetch(
      'http://localhost:8000/api/auth/change-password/',
      {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': csrfData.csrfToken,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      if (Platform.OS === 'web') {
        window.alert(
          data.error || 'Unable to change password.'
        );
      }

      throw new Error(
        data.error || 'Unable to change password.'
      );
    }

    if (Platform.OS === 'web') {
      window.alert('Password changed successfully!');
    } else {
      Alert.alert(
        'Success',
        'Password changed successfully!'
      );
    }

    setIsChangingPassword(false);
  };

  const handleLogout = async () => {
    try {
      const csrfResponse = await fetch(
        'http://localhost:8000/api/auth/csrf/',
        {
          credentials: 'include',
        }
      );

      if (!csrfResponse.ok) {
        throw new Error('Unable to get CSRF token.');
      }

      const csrfData = await csrfResponse.json();

      const response = await fetch(
        'http://localhost:8000/api/auth/signout/',
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'X-CSRFToken': csrfData.csrfToken,
          },
        }
      );

      if (response.ok) {
        setUser({});
        setIsLoggedIn(false);
      } else {
        throw new Error(
          `Logout failed: ${response.status}`
        );
      }
    } catch (error) {
      console.error('Logout failed:', error);

      if (Platform.OS === 'web') {
        window.alert('Unable to log out. Please try again.');
      } else {
        Alert.alert(
          'Error',
          'Unable to log out. Please try again.'
        );
      }
    }
  };

  if (isChangingPassword) {
    return (
      <ChangePasswordScreen
        onBack={() => setIsChangingPassword(false)}
        onUpdatePassword={handleChangePassword}
      />
    );
  }

  if (isEditing) {
    return (
      <EditProfileScreen
        user={user}
        onSave={(updatedUser: object) => {
          setUser(updatedUser);
          setIsEditing(false);
        }}
        onBack={() => setIsEditing(false)}
      />
    );
  }

  return (
    <ProfileScreen
      user={user}
      onNavigate={handleNavigate}
      onLogout={handleLogout}
    />
  );
}