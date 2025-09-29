// src/components/Navbar.jsx
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Group,
  Button,
  Burger,
  Drawer,
  Stack,
  Avatar,
  Menu,
  Text,
  Container,
  UnstyledButton,
  rem
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import {
  IconPlane,
  IconLogout,
  IconUser,
  IconSettings,
  IconHeart
} from '@tabler/icons-react';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [opened, { toggle, close }] = useDisclosure(false);

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/destinations', label: 'Destinations' },
    { path: '/flights', label: 'Flights' },
    { path: '/hotels', label: 'Hotels' },
    ...(user ? [{ path: '/trips', label: 'My Trips' }] : [])
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const displayName =
    user?.name || user?.displayName || user?.email?.split('@')[0] || 'User';
  const avatarSrc = user?.avatar || user?.photoURL || null;

  return (
    <Container size="xl" h="100%">
      <Group justify="space-between" h="100%">
        {/* Logo */}
        <Group>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <Group gap="xs">
              <IconPlane size={32} color="#228be6" />
              <Text size="xl" fw={700} c="dark">
                TravelAI
              </Text>
            </Group>
          </Link>
        </Group>

        {/* Desktop Navigation */}
        <Group gap="lg" visibleFrom="md">
          {navLinks.map((link) => (
            <Link key={link.path} to={link.path} style={{ textDecoration: 'none' }}>
              <Text
                fw={500}
                c={location.pathname === link.path ? 'blue' : 'dark'}
                style={{
                  borderBottom:
                    location.pathname === link.path ? '2px solid #228be6' : 'none',
                  paddingBottom: rem(4)
                }}
              >
                {link.label}
              </Text>
            </Link>
          ))}
        </Group>

        {/* User Menu */}
        <Group visibleFrom="md">
          {user ? (
            <Menu shadow="md" width={200}>
              <Menu.Target>
                <UnstyledButton>
                  <Group gap="sm">
                    <Avatar src={avatarSrc} size="sm" radius="xl">
                      {displayName.charAt(0).toUpperCase()}
                    </Avatar>
                    <Text fw={500}>{displayName}</Text>
                  </Group>
                </UnstyledButton>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Label>Account</Menu.Label>
                <Menu.Item
                  leftSection={<IconUser size={14} />}
                  component={Link}
                  to="/profile"
                >
                  Profile
                </Menu.Item>
                <Menu.Item leftSection={<IconHeart size={14} />}>Saved Trips</Menu.Item>
                <Menu.Item leftSection={<IconSettings size={14} />}>Settings</Menu.Item>
                <Menu.Divider />
                <Menu.Item
                  leftSection={<IconLogout size={14} />}
                  onClick={handleLogout}
                  color="red"
                >
                  Logout
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          ) : (
            <Group gap="sm">
              <Button variant="subtle" component={Link} to="/login">
                Login
              </Button>
              <Button component={Link} to="/signup">
                Sign Up
              </Button>
            </Group>
          )}
        </Group>

        {/* Mobile Menu */}
        <Burger opened={opened} onClick={toggle} hiddenFrom="md" />
        <Drawer opened={opened} onClose={close} title="Navigation" padding="md" size="sm">
          <Stack gap="md">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                style={{ textDecoration: 'none' }}
                onClick={close}
              >
                <Text fw={500} c={location.pathname === link.path ? 'blue' : 'dark'}>
                  {link.label}
                </Text>
              </Link>
            ))}

            {user ? (
              <Group
                justify="space-between"
                mt="md"
                pt="md"
                style={{ borderTop: '1px solid #e9ecef' }}
              >
                <Group gap="sm">
                  <Avatar src={avatarSrc} size="sm" radius="xl">
                    {displayName.charAt(0).toUpperCase()}
                  </Avatar>
                  <Text fw={500}>{displayName}</Text>
                </Group>
                <Button variant="light" color="red" size="xs" onClick={handleLogout}>
                  Logout
                </Button>
              </Group>
            ) : (
              <Stack
                gap="sm"
                mt="md"
                pt="md"
                style={{ borderTop: '1px solid #e9ecef' }}
              >
                <Button variant="subtle" component={Link} to="/login" onClick={close}>
                  Login
                </Button>
                <Button component={Link} to="/signup" onClick={close}>
                  Sign Up
                </Button>
              </Stack>
            )}
          </Stack>
        </Drawer>
      </Group>
    </Container>
  );
};

export default Navbar;
