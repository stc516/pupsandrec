import React, { useEffect, useRef } from 'react';
import { Animated, Text, TouchableOpacity, View } from 'react-native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import SectionHeader from '@/components/sections/SectionHeader';
import {
  TRAINING_PLANS,
  useAppStore,
} from '@/state/appStore';
import HuskyMascot from '@/components/mascot/HuskyMascot';

const calculateCurrentDay = (startDateISO: string) => {
  const start = new Date(startDateISO);
  const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const diff = Math.floor((today - startDay) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff + 1);
};

const calculateStreak = (completedDayNumbers: number[]) => {
  if (completedDayNumbers.length === 0) return 0;
  const sorted = [...completedDayNumbers].sort((a, b) => a - b);
  let expected = 1;
  let streak = 0;
  for (const day of sorted) {
    if (day === expected) {
      streak += 1;
      expected += 1;
    } else if (day > expected) {
      break;
    }
  }
  return streak;
};

export function TrainingScreen() {
  const {
    pets,
    activePetId,
    activeTrainingByPet,
    startTrainingPlan,
    toggleTrainingTask,
    completeTrainingDay,
    resetTrainingPlan,
    restartTrainingPlan,
  } = useAppStore();
  const activePet = pets.find((pet) => pet.id === activePetId) ?? pets[0];
  const activeTraining = activePet ? activeTrainingByPet[activePet.id] : undefined;
  const activePlan = TRAINING_PLANS.find((plan) => plan.id === activeTraining?.planId) ?? null;
  const currentDay = activeTraining ? calculateCurrentDay(activeTraining.startDateISO) : 1;
  const todayPlanDay = activePlan
    ? activePlan.days.find((day) => day.day === Math.min(currentDay, activePlan.durationDays)) ?? activePlan.days[0]
    : null;

  const taskIdsForToday = todayPlanDay?.tasks.map((task) => task.id) ?? [];
  const tasksComplete =
    taskIdsForToday.length > 0 &&
    taskIdsForToday.every((taskId) => activeTraining?.completedTaskIds.includes(taskId));
  const completedDays = activeTraining?.completedDayNumbers.length ?? 0;
  const progressPercent = activePlan
    ? Math.min(100, Math.round((completedDays / activePlan.durationDays) * 100))
    : 0;
  const streak = calculateStreak(activeTraining?.completedDayNumbers ?? []);
  const planFinished = activePlan ? completedDays >= activePlan.durationDays : false;

  const pulseScale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (streak <= 0) {
      pulseScale.setValue(1);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseScale, { toValue: 1.07, duration: 650, useNativeDriver: true }),
        Animated.timing(pulseScale, { toValue: 1, duration: 650, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [streak, pulseScale]);

  if (!activePet) {
    return (
      <ScreenContainer>
        <Text className="text-xl font-semibold text-slate-ink">Select a pet to start training.</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable>
      <SectionHeader
        title="Training"
        subtitle={`${activePet.name}'s plan and daily tasks`}
      />

      {activePlan ? (
        <View className="rounded-duo-lg border-2 border-duo-border bg-white p-4 shadow-sm">
          <View className="flex-row items-start justify-between">
            <View className="flex-1 pr-3">
              <Text className="text-xs uppercase text-slate-muted">Active plan</Text>
              <Text className="text-lg font-semibold text-slate-ink">{activePlan.title}</Text>
              <Text className="text-sm text-slate-muted">
                Day {Math.min(currentDay, activePlan.durationDays)} of {activePlan.durationDays}
              </Text>
            </View>
            <View className="rounded-pill bg-sky-brand/10 px-3 py-1">
              <Text className="text-xs font-semibold uppercase text-sky-brand">{activePlan.difficulty}</Text>
            </View>
          </View>

          <View className="mt-3 h-2 rounded-pill bg-duo-card">
            <View className="h-2 rounded-pill bg-sky-brand" style={{ width: `${progressPercent}%` }} />
          </View>
          <View className="mt-3 flex-row justify-between">
            <Text className="text-sm text-slate-muted">Progress: {progressPercent}%</Text>
            <View className="flex-row items-center gap-2">
              <HuskyMascot expression={streak > 0 ? 'EXCITED' : 'SAD'} size={32} />
              <Animated.View style={{ transform: [{ scale: pulseScale }] }}>
                <Text
                  className="text-sm font-bold"
                  style={{ color: '#FF6B3D', fontFamily: 'Fredoka One' }}
                >
                  🔥 {streak}d
                </Text>
              </Animated.View>
            </View>
          </View>

          {todayPlanDay ? (
            <View className="mt-4 gap-2">
              <Text className="text-sm font-semibold text-slate-ink">
                Today focus: {todayPlanDay.focus}
              </Text>
              {todayPlanDay.tasks.map((task) => {
                const checked = Boolean(activeTraining?.completedTaskIds.includes(task.id));
                return (
                  <TouchableOpacity
                    key={task.id}
                    className="rounded-2xl border-2 border-duo-border px-3 py-3"
                    onPress={() => toggleTrainingTask(activePet.id, task.id)}
                    activeOpacity={0.8}
                  >
                    <Text className="text-sm font-semibold text-slate-ink">
                      {checked ? '✓' : '○'} {task.title}
                    </Text>
                    <Text className="text-xs text-slate-muted">{task.minutes} min</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : null}

          <View className="mt-4 flex-row gap-2">
            <TouchableOpacity
              className={`flex-1 rounded-2xl px-3 py-3 ${tasksComplete ? 'bg-slate-ink' : 'bg-slate-muted'}`}
              onPress={() => {
                if (!todayPlanDay) return;
                completeTrainingDay(activePet.id, todayPlanDay.day, taskIdsForToday);
              }}
              disabled={!tasksComplete || planFinished}
            >
              <Text className="text-center text-sm font-semibold text-white">Complete day</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 rounded-2xl border-2 border-duo-border bg-white px-3 py-3"
              onPress={() => resetTrainingPlan(activePet.id)}
            >
              <Text className="text-center text-sm font-semibold text-slate-ink">Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 rounded-2xl border-2 border-duo-border bg-white px-3 py-3"
              onPress={() => restartTrainingPlan(activePet.id)}
            >
              <Text className="text-center text-sm font-semibold text-slate-ink">Restart</Text>
            </TouchableOpacity>
          </View>
          {planFinished ? (
            <Text className="mt-3 text-sm font-semibold text-sky-brand">Plan complete 🎉</Text>
          ) : null}
        </View>
      ) : null}

      <SectionHeader title="Prebuilt Plans" subtitle="Start quickly with a guided routine" />
      <View className="gap-3">
        {TRAINING_PLANS.map((plan) => (
          <View key={plan.id} className="rounded-duo-lg border-2 border-duo-border bg-white p-4 shadow-sm">
            <View className="flex-row items-start justify-between">
              <View className="flex-1 pr-3">
                <Text className="text-base font-semibold text-slate-ink">{plan.title}</Text>
                <Text className="text-sm text-slate-muted">{plan.description}</Text>
                <Text className="mt-1 text-xs text-slate-muted">
                  {plan.durationDays} days · {plan.days[0]?.tasks.length ?? 0} tasks/day
                </Text>
              </View>
              <View className="rounded-pill bg-sky-brand/10 px-3 py-1">
                <Text className="text-xs font-semibold uppercase text-sky-brand">{plan.difficulty}</Text>
              </View>
            </View>
            <TouchableOpacity
              className="mt-3 rounded-2xl bg-slate-ink px-3 py-3"
              onPress={() => startTrainingPlan(activePet.id, plan.id)}
            >
              <Text className="text-center text-sm font-semibold text-white">
                {activePlan?.id === plan.id ? 'Restart this plan' : 'Start plan'}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </ScreenContainer>
  );
}

export default TrainingScreen;
