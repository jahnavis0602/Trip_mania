// src/pages/Login.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextInput,
  PasswordInput,
  Button,
  Title,
  Text,
  Anchor,
  Stack,
  Group,
  Checkbox,
  Center,
  ThemeIcon,
  Divider
} from '@mantine/core';
import {
  IconPlane,
  IconMail,
  IconLock,
  IconBrandGoogle
} from '@tabler/icons-react';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login, signInWithGoogle, resetPassword } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  // Handle email/password login
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(formData.email, formData.password);
      navigate('/');
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Google sign-in
  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      await signInWithGoogle();
      navigate('/');
    } catch (error) {
      console.error('Google sign in error:', error);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  // Handle password reset
  const handlePasswordReset = async () => {
    if (!resetEmail) return;
    try {
      await resetPassword(resetEmail);
      setShowResetPassword(false);
      setResetEmail('');
    } catch (error) {
      console.error('Password reset error:', error);
    }
  };

  // Safe change handler
  const handleChange = (setter) => (e) => {
    const value = e?.target?.value ?? e; // fallback if Mantine sends string instead of event
    setter(value);
  };

  return (
    <Container size="xs" py={80}>
      <Stack gap="xl">
        {/* Logo */}
        <Center>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <Group gap="xs">
              <ThemeIcon
                size={40}
                radius="xl"
                variant="gradient"
                gradient={{ from: 'blue', to: 'cyan' }}
              >
                <IconPlane size={24} />
              </ThemeIcon>
              <Text size="xl" fw={700} c="dark">
                TravelAI
              </Text>
            </Group>
          </Link>
        </Center>

        {/* Title */}
        <Stack align="center" gap="sm">
          <Title order={2}>Welcome back</Title>
          <Text c="dimmed">Sign in to your account</Text>
        </Stack>

        <Paper shadow="xl" p="xl" radius="lg">
          {showResetPassword ? (
            // Reset password form
            <Stack gap="md">
              <Title order={3} size="lg">
                Reset Password
              </Title>
              <Text size="sm" c="dimmed">
                Enter your email address and we&apos;ll send you a link to reset
                your password.
              </Text>
              <TextInput
                label="Email Address"
                placeholder="Enter your email"
                value={resetEmail}
                onChange={handleChange(setResetEmail)}
                leftSection={<IconMail size={16} />}
                required
              />
              <Group justify="space-between">
                <Button
                  variant="subtle"
                  onClick={() => setShowResetPassword(false)}
                >
                  Back to Login
                </Button>
                <Button onClick={handlePasswordReset} disabled={!resetEmail}>
                  Send Reset Link
                </Button>
              </Group>
            </Stack>
          ) : (
            <>
              {/* Login form */}
              <form onSubmit={handleSubmit}>
                <Stack gap="md">
                  <TextInput
                    label="Email Address"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        email: e?.target?.value ?? e
                      }))
                    }
                    leftSection={<IconMail size={16} />}
                    required
                  />

                  <PasswordInput
                    label="Password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        password: e?.target?.value ?? e
                      }))
                    }
                    leftSection={<IconLock size={16} />}
                    required
                  />

                  <Group justify="space-between">
                    <Checkbox label="Remember me" />
                    <Anchor
                      size="sm"
                      onClick={() => setShowResetPassword(true)}
                      style={{ cursor: 'pointer' }}
                    >
                      Forgot password?
                    </Anchor>
                  </Group>

                  <Button type="submit" loading={isLoading} size="lg" fullWidth>
                    Sign In
                  </Button>
                </Stack>
              </form>

              {/* Divider */}
              <Divider label="Or continue with" labelPosition="center" my="lg" />

              {/* Google sign in */}
              <Button
                variant="outline"
                leftSection={<IconBrandGoogle size={16} />}
                onClick={handleGoogleSignIn}
                loading={isGoogleLoading}
                size="lg"
                fullWidth
              >
                Sign in with Google
              </Button>

              {/* Signup link */}
              <Text ta="center" mt="md">
                Don&apos;t have an account?{' '}
                <Anchor component={Link} to="/signup" fw={500}>
                  Sign up
                </Anchor>
              </Text>
            </>
          )}
        </Paper>
      </Stack>
    </Container>
  );
};

export default Login;
