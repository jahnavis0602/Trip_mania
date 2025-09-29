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
  Divider,
  Progress,
  Alert
} from '@mantine/core';
import { IconPlane, IconMail, IconLock, IconUser, IconBrandGoogle, IconCheck, IconX } from '@tabler/icons-react';
import { useAuth } from '../contexts/AuthContext';

const Signup = () => {
  const navigate = useNavigate();
  const { signup, signInWithGoogle } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Password strength checker
  const getPasswordStrength = (password) => {
    let strength = 0;
    const checks = {
      length: password.length >= 8,
      lowercase: /[a-z]/.test(password),
      uppercase: /[A-Z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };

    strength = Object.values(checks).filter(Boolean).length;
    return { strength: (strength / 5) * 100, checks };
  };

  const passwordStrength = getPasswordStrength(formData.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      return;
    }

    if (!agreedToTerms) {
      return;
    }

    setIsLoading(true);

    try {
      await signup(formData.email, formData.password, formData.name);
      navigate('/');
    } catch (error) {
      console.error('Signup error:', error);
    } finally {
      setIsLoading(false);
    }
  };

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

  const getPasswordColor = () => {
    if (passwordStrength.strength < 40) return 'red';
    if (passwordStrength.strength < 80) return 'yellow';
    return 'green';
  };

  return (
    <Container size="xs" py={80}>
      <Stack gap="xl">
        <Center>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <Group gap="xs">
              <ThemeIcon size={40} radius="xl" variant="gradient" gradient={{ from: 'blue', to: 'cyan' }}>
                <IconPlane size={24} />
              </ThemeIcon>
              <Text size="xl" fw={700} c="dark">
                TravelAI
              </Text>
            </Group>
          </Link>
        </Center>

        <Stack align="center" gap="sm">
          <Title order={2}>Create your account</Title>
          <Text c="dimmed">Start your journey with us today</Text>
        </Stack>

        <Paper shadow="xl" p="xl" radius="lg">
          <form onSubmit={handleSubmit}>
            <Stack gap="md">
              <TextInput
                label="Full Name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.currentTarget.value }))}
                leftSection={<IconUser size={16} />}
                required
              />

              <TextInput
                label="Email Address"
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.currentTarget.value }))}
                leftSection={<IconMail size={16} />}
                required
              />

              <Stack gap="xs">
                <PasswordInput
                  label="Password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.currentTarget.value }))}
                  leftSection={<IconLock size={16} />}
                  required
                />
                
                {formData.password && (
                  <Stack gap="xs">
                    <Progress value={passwordStrength.strength} color={getPasswordColor()} size="sm" />
                    <Group gap="xs">
                      <Text size="xs" c={passwordStrength.checks.length ? 'green' : 'red'}>
                        {passwordStrength.checks.length ? <IconCheck size={12} /> : <IconX size={12} />}
                        8+ characters
                      </Text>
                      <Text size="xs" c={passwordStrength.checks.lowercase ? 'green' : 'red'}>
                        {passwordStrength.checks.lowercase ? <IconCheck size={12} /> : <IconX size={12} />}
                        Lowercase
                      </Text>
                      <Text size="xs" c={passwordStrength.checks.uppercase ? 'green' : 'red'}>
                        {passwordStrength.checks.uppercase ? <IconCheck size={12} /> : <IconX size={12} />}
                        Uppercase
                      </Text>
                      <Text size="xs" c={passwordStrength.checks.number ? 'green' : 'red'}>
                        {passwordStrength.checks.number ? <IconCheck size={12} /> : <IconX size={12} />}
                        Number
                      </Text>
                    </Group>
                  </Stack>
                )}
              </Stack>

              <PasswordInput
                label="Confirm Password"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.currentTarget.value }))}
                leftSection={<IconLock size={16} />}
                error={formData.confirmPassword && formData.password !== formData.confirmPassword ? 'Passwords do not match' : null}
                required
              />

              <Checkbox
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.currentTarget.checked)}
                label={
                  <Text size="sm">
                    I agree to the{' '}
                    <Anchor component={Link} to="/terms">
                      Terms of Service
                    </Anchor>{' '}
                    and{' '}
                    <Anchor component={Link} to="/privacy">
                      Privacy Policy
                    </Anchor>
                  </Text>
                }
                required
              />

              <Button
                type="submit"
                loading={isLoading}
                size="lg"
                fullWidth
                disabled={!agreedToTerms || formData.password !== formData.confirmPassword}
              >
                Create Account
              </Button>
            </Stack>
          </form>

          <Divider label="Or continue with" labelPosition="center" my="lg" />

          <Button
            variant="outline"
            leftSection={<IconBrandGoogle size={16} />}
            onClick={handleGoogleSignIn}
            loading={isGoogleLoading}
            size="lg"
            fullWidth
          >
            Sign up with Google
          </Button>

          <Text ta="center" mt="md">
            Already have an account?{' '}
            <Anchor component={Link} to="/login" fw={500}>
              Sign in
            </Anchor>
          </Text>
        </Paper>
      </Stack>
    </Container>
  );
};

export default Signup;