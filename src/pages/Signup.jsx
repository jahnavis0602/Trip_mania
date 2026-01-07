import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
} from "@mantine/core";
import {
  IconPlane,
  IconMail,
  IconLock,
  IconUser,
  IconBrandGoogle,
  IconCheck,
  IconX,
} from "@tabler/icons-react";
import { useAuth } from "../contexts/AuthContext";

const Signup = () => {
  const navigate = useNavigate();
  const { signup, signInWithGoogle, getCurrentUserToken } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [error, setError] = useState("");

  const getPasswordStrength = (password = "") => {
    const checks = {
      length: password.length >= 8,
      lowercase: /[a-z]/.test(password),
      uppercase: /[A-Z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };
    const strength = Object.values(checks).filter(Boolean).length;
    return { strength: (strength / 5) * 100, checks };
  };

  const passwordStrength = getPasswordStrength(formData.password);

  const handleInputChange = (field) => (e) => {
    const value = e?.currentTarget?.value ?? "";
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleCheckboxChange = (e) => {
    const checked = e?.currentTarget?.checked ?? false;
    setAgreedToTerms(checked);
  };

  const createOrUpdateProfile = async (token) => {
    try {
      const res = await fetch("http://localhost:3001/api/users/profile", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firebaseUid: formData.uid || "", // ensure UID exists
          email: formData.email,
          displayName: formData.name,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        console.error("Profile creation failed:", data?.error);
      }
    } catch (err) {
      console.error("Profile creation request failed:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError("Please fill all fields");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (!agreedToTerms) {
      setError("You must agree to terms and privacy policy");
      return;
    }

    setIsLoading(true);
    try {
      const userCredential = await signup(formData.email, formData.password, formData.name);
      const token = await getCurrentUserToken(); // safe token fetch
      if (token) {
        await createOrUpdateProfile(token);
      }
      navigate("/");
    } catch (err) {
      console.error("Signup error:", err);
      setError(err.message || "Signup failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setError("");
    try {
      await signInWithGoogle();
      const token = await getCurrentUserToken();
      if (token) {
        await createOrUpdateProfile(token);
      }
      navigate("/");
    } catch (err) {
      console.error("Google signup error:", err);
      setError(err.message || "Google signup failed");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const getPasswordColor = () => {
    if (passwordStrength.strength < 40) return "red";
    if (passwordStrength.strength < 80) return "yellow";
    return "green";
  };

  return (
    <Container size="xs" py={80}>
      <Stack gap="xl">
        <Center>
          <Link to="/" style={{ textDecoration: "none" }}>
            <Group gap="xs">
              <ThemeIcon size={40} radius="xl" variant="gradient" gradient={{ from: "blue", to: "cyan" }}>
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
          {error && <Text color="red" mb="sm" size="sm">{error}</Text>}

          <form onSubmit={handleSubmit}>
            <Stack gap="md">
              <TextInput
                label="Full Name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleInputChange("name")}
                leftSection={<IconUser size={16} />}
                required
              />
              <TextInput
                label="Email Address"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleInputChange("email")}
                leftSection={<IconMail size={16} />}
                required
              />

              <Stack gap="xs">
                <PasswordInput
                  label="Password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleInputChange("password")}
                  leftSection={<IconLock size={16} />}
                  required
                />
                {formData.password && (
                  <Stack gap="xs">
                    <Progress value={passwordStrength.strength} color={getPasswordColor()} size="sm" />
                    <Group gap="xs" wrap="wrap">
                      {Object.entries(passwordStrength.checks).map(([key, valid]) => (
                        <Text key={key} size="xs" color={valid ? "green" : "red"}>
                          {valid ? <IconCheck size={12} /> : <IconX size={12} />}{" "}
                          {key.charAt(0).toUpperCase() + key.slice(1)}
                        </Text>
                      ))}
                    </Group>
                  </Stack>
                )}
              </Stack>

              <PasswordInput
                label="Confirm Password"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleInputChange("confirmPassword")}
                leftSection={<IconLock size={16} />}
                error={
                  formData.confirmPassword && formData.password !== formData.confirmPassword
                    ? "Passwords do not match"
                    : null
                }
                required
              />

              <Checkbox
                checked={agreedToTerms}
                onChange={handleCheckboxChange}
                label={
                  <Text size="sm">
                    I agree to the{" "}
                    <Anchor component={Link} to="/terms">
                      Terms of Service
                    </Anchor>{" "}
                    and{" "}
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

          <Text align="center" mt="md">
            Already have an account?{" "}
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
