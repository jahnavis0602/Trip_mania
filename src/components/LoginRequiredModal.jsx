import React from "react";
import { Modal, Text, Button, Group, Stack } from "@mantine/core";
import { useNavigate } from "react-router-dom";

const LoginRequiredModal = ({ opened, onClose }) => {
  const navigate = useNavigate();

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Login Required"
      centered
      size="sm"
      overlayProps={{ opacity: 0.25, blur: 3 }}
      radius="md"
    >
      <Stack>
        <Text size="md">
          You must be logged in to use the AI Trip Planner.  
          Please login or create an account to continue.
        </Text>

        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>

          <Button
            color="blue"
            onClick={() => {
              navigate("/login");
            }}
          >
            Continue to Login
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};

export default LoginRequiredModal;
