import { useMemo, useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import AppHeader from '@/components/ui/AppHeader';
import Card from '@/components/ui/Card';
import PrimaryButton from '@/components/ui/PrimaryButton';
import SectionHeader from '@/components/sections/SectionHeader';
import HuskyMascot from '@/components/mascot/HuskyMascot';
import {
  createReminder as createReminderRemote,
  deleteReminder as deleteReminderRemote,
  updateReminder as updateReminderRemote,
} from '@/services/reminders';
import {
  TRAINING_PLANS,
  type ReminderFrequency,
  type ReminderType,
  useAppStore,
} from '@/state/appStore';

const reminderTypes: ReminderType[] = ['walk', 'vet-appointment', 'medication', 'grooming', 'other'];
const frequencies: ReminderFrequency[] = ['none', 'daily', 'weekly', 'monthly'];
const weekLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const atStartOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const toDateLabel = (date: Date) =>
  date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

const toTimeLabel = (date: Date) =>
  date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

const buildMonthMatrix = (month: Date) => {
  const firstOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
  const startWeekday = firstOfMonth.getDay();
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(firstOfMonth.getDate() - startWeekday);
  return Array.from({ length: 42 }).map((_, index) => {
    const day = new Date(gridStart);
    day.setDate(gridStart.getDate() + index);
    return day;
  });
};

const parseDateTimeLocal = (dateInput: string, timeInput: string) => {
  const parsed = new Date(`${dateInput}T${timeInput}:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const formatDateInput = (date: Date) => date.toISOString().slice(0, 10);
const formatTimeInput = (date: Date) => date.toISOString().slice(11, 16);

const occursOnDate = (
  reminderDateISO: string,
  recurrence: { frequency: ReminderFrequency; interval?: number; until?: string } | undefined,
  date: Date,
) => {
  const start = atStartOfDay(new Date(reminderDateISO));
  const target = atStartOfDay(date);
  if (start.getTime() === target.getTime()) return true;

  if (!recurrence || recurrence.frequency === 'none') return false;
  if (target.getTime() < start.getTime()) return false;

  if (recurrence.until) {
    const untilDate = atStartOfDay(new Date(recurrence.until));
    if (target.getTime() > untilDate.getTime()) return false;
  }

  const interval = Math.max(1, recurrence.interval ?? 1);
  const dayMs = 24 * 60 * 60 * 1000;
  const dayDiff = Math.floor((target.getTime() - start.getTime()) / dayMs);

  if (recurrence.frequency === 'daily') {
    return dayDiff % interval === 0;
  }
  if (recurrence.frequency === 'weekly') {
    return dayDiff % (7 * interval) === 0 && start.getDay() === target.getDay();
  }
  if (recurrence.frequency === 'monthly') {
    const monthDiff =
      (target.getFullYear() - start.getFullYear()) * 12 + (target.getMonth() - start.getMonth());
    return monthDiff >= 0 && monthDiff % interval === 0 && target.getDate() === start.getDate();
  }
  return false;
};

export function RemindersScreen() {
  const authUser = useAppStore((state) => state.authUser);
  const activePetId = useAppStore((state) => state.activePetId);
  const pets = useAppStore((state) => state.pets);
  const reminders = useAppStore((state) => state.reminders);
  const activeTrainingByPet = useAppStore((state) => state.activeTrainingByPet);
  const addReminderLocal = useAppStore((state) => state.addReminder);
  const upsertReminder = useAppStore((state) => state.upsertReminder);
  const updateReminderLocal = useAppStore((state) => state.updateReminder);
  const deleteReminderLocal = useAppStore((state) => state.deleteReminder);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [editingReminderId, setEditingReminderId] = useState<string | null>(null);

  const now = new Date();
  const [formState, setFormState] = useState({
    title: '',
    type: 'walk' as ReminderType,
    date: formatDateInput(now),
    time: formatTimeInput(now),
    frequency: 'none' as ReminderFrequency,
    interval: '1',
    until: '',
  });
  const [editState, setEditState] = useState({
    title: '',
    type: 'walk' as ReminderType,
    date: formatDateInput(now),
    time: formatTimeInput(now),
    frequency: 'none' as ReminderFrequency,
    interval: '1',
    until: '',
  });

  const petsById = pets.reduce<Record<string, string>>((acc, pet) => {
    acc[pet.id] = pet.name;
    return acc;
  }, {});

  const monthDays = useMemo(() => buildMonthMatrix(currentMonth), [currentMonth]);

  const remindersForPet = reminders.filter((item) => (activePetId ? item.petId === activePetId : true));

  const remindersForSelectedDate = remindersForPet.filter((item) =>
    occursOnDate(item.dateTimeISO, item.recurrence, selectedDate),
  );

  const activeTraining = activePetId ? activeTrainingByPet[activePetId] : undefined;
  const activePlan = TRAINING_PLANS.find((plan) => plan.id === activeTraining?.planId) ?? null;
  const planItemForSelectedDate = useMemo(() => {
    if (!activeTraining || !activePlan) return null;
    const start = atStartOfDay(new Date(activeTraining.startDateISO));
    const target = atStartOfDay(selectedDate);
    const diff = Math.floor((target.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
    if (diff < 0 || diff >= activePlan.durationDays) return null;
    const dayNum = diff + 1;
    const day = activePlan.days.find((d) => d.day === dayNum);
    if (!day) return null;
    return { dayNum, day };
  }, [activeTraining, activePlan, selectedDate]);

  const createReminder = async () => {
    if (!activePetId) return;
    if (!formState.title.trim()) return;
    const when = parseDateTimeLocal(formState.date, formState.time);
    if (!when) return;
    const payload = {
      petId: activePetId,
      title: formState.title.trim(),
      type: formState.type,
      dateTimeISO: when.toISOString(),
      recurrence:
        formState.frequency === 'none'
          ? undefined
          : {
              frequency: formState.frequency,
              interval: Math.max(1, Number(formState.interval) || 1),
              until: formState.until || undefined,
            },
    };
    if (authUser?.id) {
      try {
        const created = await createReminderRemote(authUser.id, payload);
        upsertReminder(created);
      } catch {
        return;
      }
    } else {
      addReminderLocal(payload);
    }
    setFormState((prev) => ({ ...prev, title: '' }));
  };

  const beginEdit = (reminderId: string) => {
    const target = reminders.find((item) => item.id === reminderId);
    if (!target) return;
    const when = new Date(target.dateTimeISO);
    setEditState({
      title: target.title,
      type: target.type,
      date: formatDateInput(when),
      time: formatTimeInput(when),
      frequency: target.recurrence?.frequency ?? 'none',
      interval: String(target.recurrence?.interval ?? 1),
      until: target.recurrence?.until ?? '',
    });
    setEditingReminderId(reminderId);
  };

  const saveEdit = async (reminderId: string) => {
    const when = parseDateTimeLocal(editState.date, editState.time);
    if (!when || !editState.title.trim()) return;
    const updates = {
      title: editState.title.trim(),
      type: editState.type,
      dateTimeISO: when.toISOString(),
      recurrence:
        editState.frequency === 'none'
          ? undefined
          : {
              frequency: editState.frequency,
              interval: Math.max(1, Number(editState.interval) || 1),
              until: editState.until || undefined,
            },
    };
    if (authUser?.id) {
      try {
        const updated = await updateReminderRemote(authUser.id, reminderId, updates);
        upsertReminder(updated);
      } catch {
        return;
      }
    } else {
      updateReminderLocal(reminderId, updates);
    }
    setEditingReminderId(null);
  };

  const removeReminder = async (reminderId: string) => {
    if (authUser?.id) {
      try {
        await deleteReminderRemote(authUser.id, reminderId);
      } catch {
        return;
      }
    }
    deleteReminderLocal(reminderId);
  };
  const confirmRemoveReminder = (reminderId: string) => {
    Alert.alert('Delete reminder?', 'This reminder entry will be removed from your calendar.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void removeReminder(reminderId);
        },
      },
    ]);
  };

  const dayCountForCell = (day: Date) =>
    remindersForPet.filter((item) => occursOnDate(item.dateTimeISO, item.recurrence, day)).length;

  return (
    <ScreenContainer scrollable>
      <AppHeader title="Reminders" subtitle="Calendar and agenda for your active pet context" />
      <Card className="border-sky-brand/20 bg-sky-brand/5">
        <Text className="text-[11px] font-semibold uppercase tracking-[1.4px] text-sky-brand">Calendar Utility</Text>
        <Text className="mt-1 text-xl font-bold text-slate-ink">Plan reminders with a visual month + agenda</Text>
      </Card>
      <SectionHeader
        title="Calendar"
        subtitle="Plan reminders and track training days"
      />

      <Card className="border-0">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            className="rounded-pill border-2 border-duo-border px-3 py-1"
            onPress={() =>
              setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
            }
          >
            <Text className="text-xs font-semibold text-slate-ink">Prev</Text>
          </TouchableOpacity>
          <Text className="text-base font-semibold text-slate-ink">
            {currentMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
          </Text>
          <TouchableOpacity
            className="rounded-pill border-2 border-duo-border px-3 py-1"
            onPress={() =>
              setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
            }
          >
            <Text className="text-xs font-semibold text-slate-ink">Next</Text>
          </TouchableOpacity>
        </View>

        <View className="mt-3 flex-row">
          {weekLabels.map((label) => (
            <Text key={label} className="flex-1 text-center text-xs font-semibold text-slate-muted">
              {label}
            </Text>
          ))}
        </View>
        <View className="mt-2 flex-row flex-wrap">
          {monthDays.map((day) => {
            const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
            const isSelected = atStartOfDay(day).getTime() === atStartOfDay(selectedDate).getTime();
            const dayCount = dayCountForCell(day);
            return (
              <TouchableOpacity
                key={day.toISOString()}
                className={`mb-1 w-[14.2%] items-center rounded-2xl px-1 py-2 ${
                  isSelected ? 'bg-sky-brand/15' : 'bg-transparent'
                }`}
                onPress={() => setSelectedDate(day)}
              >
                <Text className={`text-sm ${isCurrentMonth ? 'text-slate-ink' : 'text-slate-muted'}`}>
                  {day.getDate()}
                </Text>
                {dayCount > 0 ? (
                  <View className="mt-1 rounded-pill bg-sky-brand/20 px-2 py-0.5">
                    <Text className="text-[10px] font-semibold text-sky-brand">{dayCount}</Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>
      </Card>

      <SectionHeader title={`Agenda · ${toDateLabel(selectedDate)}`} />
      {planItemForSelectedDate ? (
        <Card className="border-0">
          <Text className="text-xs uppercase text-slate-muted">Training plan</Text>
          <Text className="text-base font-semibold text-slate-ink">
            Day {planItemForSelectedDate.dayNum} · {activePlan?.title}
          </Text>
          {planItemForSelectedDate.day.tasks.slice(0, 2).map((task) => (
            <Text key={task.id} className="mt-1 text-sm text-slate-muted">
              • {task.title} ({task.minutes} min)
            </Text>
          ))}
        </Card>
      ) : null}

      <View className="gap-3">
        {remindersForSelectedDate.map((reminder) => {
          const isEditing = editingReminderId === reminder.id;
          const when = new Date(reminder.dateTimeISO);
          return (
            <Card key={reminder.id} className="border-0">
              {isEditing ? (
                <View className="gap-2">
                  <TextInput
                    value={editState.title}
                    onChangeText={(value) => setEditState((prev) => ({ ...prev, title: value }))}
                    placeholder="Reminder title"
                    className="rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
                  />
                  <TextInput
                    value={editState.date}
                    onChangeText={(value) => setEditState((prev) => ({ ...prev, date: value }))}
                    placeholder="YYYY-MM-DD"
                    className="rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
                  />
                  <TextInput
                    value={editState.time}
                    onChangeText={(value) => setEditState((prev) => ({ ...prev, time: value }))}
                    placeholder="HH:mm"
                    className="rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
                  />
                  <View className="flex-row flex-wrap gap-2">
                    {frequencies.map((freq) => (
                      <TouchableOpacity
                        key={freq}
                        className={`rounded-pill px-3 py-1 ${
                          editState.frequency === freq ? 'bg-sky-brand/15' : 'border-2 border-duo-border'
                        }`}
                        onPress={() => setEditState((prev) => ({ ...prev, frequency: freq }))}
                      >
                        <Text className="text-xs font-semibold capitalize text-slate-ink">{freq}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  {editState.frequency !== 'none' ? (
                    <>
                      <TextInput
                        value={editState.interval}
                        onChangeText={(value) => setEditState((prev) => ({ ...prev, interval: value }))}
                        placeholder="Interval"
                        keyboardType="number-pad"
                        className="rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
                      />
                      <TextInput
                        value={editState.until}
                        onChangeText={(value) => setEditState((prev) => ({ ...prev, until: value }))}
                        placeholder="Until date (YYYY-MM-DD, optional)"
                        className="rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
                      />
                    </>
                  ) : null}
                  <View className="flex-row gap-2">
                    <PrimaryButton
                      className="flex-1"
                      label="Save"
                      onPress={() => {
                        void saveEdit(reminder.id);
                      }}
                    />
                    <TouchableOpacity
                      className="flex-1 rounded-2xl border-2 border-duo-border px-3 py-3"
                      onPress={() => setEditingReminderId(null)}
                    >
                      <Text className="text-center text-sm font-semibold text-slate-ink">Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View>
                  <Text className="text-sm font-semibold capitalize text-slate-ink">
                    {reminder.title} · {petsById[reminder.petId] ?? 'Pack'}
                  </Text>
                  <Text className="text-sm text-slate-muted">
                    {toDateLabel(when)} · {toTimeLabel(when)}
                  </Text>
                  <Text className="text-xs text-slate-muted">
                    {reminder.type}
                    {reminder.recurrence?.frequency && reminder.recurrence.frequency !== 'none'
                      ? ` · repeats ${reminder.recurrence.frequency}`
                      : ''}
                  </Text>
                  <View className="mt-2 flex-row gap-2 border-t border-duo-border pt-2">
                    <TouchableOpacity
                      className="rounded-pill border-2 border-duo-border bg-white px-3 py-2"
                      onPress={() => beginEdit(reminder.id)}
                    >
                      <Text className="text-xs font-semibold text-slate-ink">Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      className="rounded-pill border-2 border-duo-border bg-white px-3 py-2"
                      onPress={() => confirmRemoveReminder(reminder.id)}
                    >
                      <Text className="text-xs font-semibold text-slate-ink">Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </Card>
          );
        })}
        {remindersForSelectedDate.length === 0 ? (
          <Card variant="soft">
            <View className="flex-row items-center gap-3">
              <HuskyMascot expression="CURIOUS" size={52} />
              <View className="flex-1">
                <Text className="text-base font-semibold text-slate-ink">No adventures scheduled</Text>
                <Text className="mt-1 text-sm text-slate-muted">Bailey's ready when you add a reminder.</Text>
              </View>
            </View>
            <TouchableOpacity
              className="mt-3 rounded-2xl border-2 border-duo-border bg-white px-3 py-3"
              onPress={() => setFormState((prev) => ({ ...prev, date: formatDateInput(selectedDate) }))}
            >
              <Text className="text-center text-sm font-semibold text-slate-ink">Use selected date</Text>
            </TouchableOpacity>
          </Card>
        ) : null}
      </View>

      <SectionHeader title="Create Reminder" />
      <Card className="border-sky-brand/20">
        <View className="gap-2">
          <TextInput
            value={formState.title}
            onChangeText={(value) => setFormState((prev) => ({ ...prev, title: value }))}
            placeholder="Reminder title"
            className="rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={formState.date}
            onChangeText={(value) => setFormState((prev) => ({ ...prev, date: value }))}
            placeholder="YYYY-MM-DD"
            className="rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={formState.time}
            onChangeText={(value) => setFormState((prev) => ({ ...prev, time: value }))}
            placeholder="HH:mm"
            className="rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <View className="flex-row flex-wrap gap-2">
            {reminderTypes.map((type) => (
              <TouchableOpacity
                key={type}
                className={`rounded-pill px-3 py-1 ${
                  formState.type === type ? 'bg-sky-brand/15' : 'border-2 border-duo-border'
                }`}
                onPress={() => setFormState((prev) => ({ ...prev, type }))}
              >
                <Text className="text-xs font-semibold capitalize text-slate-ink">
                  {type.replace('-', ' ')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View className="flex-row flex-wrap gap-2">
            {frequencies.map((freq) => (
              <TouchableOpacity
                key={freq}
                className={`rounded-pill px-3 py-1 ${
                  formState.frequency === freq ? 'bg-sky-brand/15' : 'border-2 border-duo-border'
                }`}
                onPress={() => setFormState((prev) => ({ ...prev, frequency: freq }))}
              >
                <Text className="text-xs font-semibold capitalize text-slate-ink">{freq}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {formState.frequency !== 'none' ? (
            <>
              <TextInput
                value={formState.interval}
                onChangeText={(value) => setFormState((prev) => ({ ...prev, interval: value }))}
                placeholder="Interval"
                keyboardType="number-pad"
                className="rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
              />
              <TextInput
                value={formState.until}
                onChangeText={(value) => setFormState((prev) => ({ ...prev, until: value }))}
                placeholder="Until date (YYYY-MM-DD, optional)"
                className="rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
              />
            </>
          ) : null}
          <PrimaryButton
            label="Create reminder"
            onPress={() => {
              void createReminder();
            }}
          />
        </View>
      </Card>
    </ScreenContainer>
  );
}

export default RemindersScreen;


