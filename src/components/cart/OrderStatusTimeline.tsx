import React, {memo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {useTheme} from '../../context/ThemeContext';

type Step = {
  id: string;
  label: string;
};

type OrderStatusTimelineProps = {
  steps: Step[];
  activeStepId: string;
};

const OrderStatusTimelineComponent: React.FC<OrderStatusTimelineProps> = ({
  steps,
  activeStepId,
}) => {
  const {theme} = useTheme();
  const palette = theme.colors;

  return (
    <View style={styles.container}>
      {steps.map((step, index) => {
        const active = step.id === activeStepId;
        const completed =
          steps.findIndex(s => s.id === activeStepId) > index;

        return (
          <View key={step.id} style={styles.stepRow}>
            <View style={styles.iconColumn}>
              <View
                style={[
                  styles.circle,
                  {
                    borderColor: active || completed ? palette.primary : palette.border,
                    backgroundColor: completed ? palette.primary : palette.surface,
                  },
                ]}>
                <Icon
                  name={completed ? 'check' : 'clock'}
                  size={14}
                  color={completed ? palette.surface : palette.textSecondary}
                />
              </View>
              {index < steps.length - 1 && (
                <View
                  style={[
                    styles.line,
                    {backgroundColor: completed ? palette.primary : palette.border},
                  ]}
                />
              )}
            </View>
            <View style={styles.labelColumn}>
              <Text
                style={[
                  styles.label,
                  {
                    color: active || completed ? palette.text : palette.textSecondary,
                    fontWeight: active ? '700' : '600',
                  },
                ]}>
                {step.label}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
};

export const OrderStatusTimeline = memo(OrderStatusTimelineComponent);

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
    gap: 8,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 12,
  },
  iconColumn: {
    alignItems: 'center',
  },
  circle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: {
    width: 2,
    flex: 1,
    marginTop: 4,
  },
  labelColumn: {
    flex: 1,
    justifyContent: 'center',
  },
  label: {
    fontSize: 14,
  },
});

