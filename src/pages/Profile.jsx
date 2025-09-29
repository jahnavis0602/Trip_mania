// src/pages/Profile.jsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { databaseService } from '../services/databaseService';
import {
  TextInput,
  Button,
  Avatar,
  Group,
  Stack,
  Title,
  Paper,
  LoadingOverlay
} from '@mantine/core';
import { notifications } from '@mantine/notifications';

const Profile = () => {
  const { user, setUser } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    avatar: ''
  });
  const [loading, setLoading] = useState(false);

  // Load user profile
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        avatar: user.avatar || ''
      });
    }
  }, [user]);

  // Handle input changes
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  // Save profile updates
  const handleSave = async () => {
    if (!user) return;
    setLoading(true);

    try {
      await databaseService.updateUserProfile(user.id, {
        displayName: formData.name,
        photoURL: formData.avatar
      });

      // Update local AuthContext immediately
      setUser((prev) => ({
        ...prev,
        name: formData.name,
        avatar: formData.avatar
      }));

      notifications.show({
        title: 'Profile Updated',
        message: 'Your profile was updated successfully',
        color: 'green'
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      notifications.show({
        title: 'Update Failed',
        message: 'Could not update profile. Please try again.',
        color: 'red'
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <Paper shadow="sm" p="md">
        <Title order={3}>No user logged in</Title>
      </Paper>
    );
  }

  return (
    <Paper shadow="sm" p="xl" radius="md" withBorder>
      <LoadingOverlay visible={loading} />
      <Stack spacing="lg">
        <Group position="center">
          <Avatar
            src={formData.avatar || null}
            alt={formData.name}
            size={100}
            radius={50}
          />
        </Group>

        <TextInput
          label="Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Your name"
          required
        />

        <TextInput
          label="Email"
          name="email"
          value={formData.email}
          disabled
        />

        <TextInput
          label="Profile Picture URL"
          name="avatar"
          value={formData.avatar}
          onChange={handleChange}
          placeholder="https://example.com/photo.jpg"
        />

        <Button onClick={handleSave} fullWidth>
          Save Changes
        </Button>
      </Stack>
    </Paper>
  );
};

export default Profile;
