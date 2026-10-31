import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { formatCoordinates } from '@repo/client';
import type { GeoPoint } from '@repo/contracts';

import { Text } from '@/components/design-system/text';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useCurrentLocation } from '@/hooks/use-current-location';

interface LocationFieldProps {
  value: GeoPoint | null | undefined;
  onChange: (value: GeoPoint | null) => void;
}

export function LocationField({ value, onChange }: LocationFieldProps) {
  const { t } = useTranslation('tasks');
  const location = useCurrentLocation();

  return (
    <View className="gap-1.5">
      <Label>{t('fields.location')}</Label>
      {value ? (
        <View className="flex-row items-center justify-between">
          <Text variant="caption" tone="muted">
            {formatCoordinates(value)}
          </Text>
          <Button variant="ghost" size="sm" onPress={() => onChange(null)}>
            <Text>{t('location.remove')}</Text>
          </Button>
        </View>
      ) : (
        <Button
          variant="outline"
          disabled={location.status === 'locating'}
          onPress={() => void location.locate().then((point) => point && onChange(point))}
        >
          <Text>{t('location.attach')}</Text>
        </Button>
      )}
      {location.status === 'denied' && (
        <Text variant="caption" tone="destructive">
          {t('location.denied')}
        </Text>
      )}
    </View>
  );
}
