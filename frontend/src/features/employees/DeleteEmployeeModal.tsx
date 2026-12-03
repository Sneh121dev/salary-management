import { Button, Group, Modal, Text } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useDeleteEmployee } from '../../api/employees'
import type { Employee } from '../../api/types'

export function DeleteEmployeeModal({ employee, onClose }: { employee: Employee | null; onClose: () => void }) {
  const remove = useDeleteEmployee()

  async function confirm() {
    if (!employee) return
    try {
      await remove.mutateAsync(employee.id)
      notifications.show({ color: 'green', message: `${employee.full_name} was removed` })
      onClose()
    } catch (error) {
      notifications.show({ color: 'red', message: error instanceof Error ? error.message : 'Could not delete employee' })
    }
  }

  return (
    <Modal opened={employee !== null} onClose={onClose} title="Delete employee">
      <Text>
        Remove <strong>{employee?.full_name}</strong> and their salary record? This cannot be undone.
      </Text>
      <Group justify="flex-end" mt="lg">
        <Button variant="default" onClick={onClose}>
          Cancel
        </Button>
        <Button color="red" onClick={confirm} loading={remove.isPending}>
          Delete
        </Button>
      </Group>
    </Modal>
  )
}
