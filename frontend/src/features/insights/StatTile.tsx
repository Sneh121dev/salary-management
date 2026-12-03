import { Paper, Text } from '@mantine/core'
import { useId } from 'react'

export function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  const id = useId()
  return (
    <Paper withBorder p="md" radius="md" role="region" aria-labelledby={id}>
      <Text id={id} size="xs" c="dimmed" tt="uppercase" fw={600}>
        {label}
      </Text>
      <Text fz={28} fw={700} mt={4} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </Text>
      {hint && (
        <Text size="xs" c="dimmed">
          {hint}
        </Text>
      )}
    </Paper>
  )
}
