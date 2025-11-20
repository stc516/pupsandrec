import type { ReactNode } from 'react';
import { View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type ScreenContainerProps = {
  children: ReactNode;
  padded?: boolean;
  scrollable?: boolean;
};

const surfaceClassName = 'flex-1 bg-slate-surface dark:bg-slate-900';
const contentClassName = 'px-4 py-6 gap-4';

export function ScreenContainer({
  children,
  padded = true,
  scrollable = false,
}: ScreenContainerProps) {
  if (scrollable) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} className={surfaceClassName}>
        <ScrollView
          className="flex-1"
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
        >
          <View className={padded ? contentClassName : 'flex-1'}>{children}</View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className={surfaceClassName}>
      <View className={padded ? contentClassName : 'flex-1'}>{children}</View>
    </SafeAreaView>
  );
}

