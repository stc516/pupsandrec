import { useMemo, useState } from 'react';
import { Alert, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTabScreenBottomPadding } from '@/hooks/useTabScreenBottomPadding';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import PostCard, { Post } from '@/components/cards/PostCard';
import { PetSwitcher } from '@/components/pets/PetSwitcher';
import AppHeader from '@/components/ui/AppHeader';
import Card from '@/components/ui/Card';
import PrimaryButton from '@/components/ui/PrimaryButton';
import SectionHeader from '@/components/sections/SectionHeader';
import HuskyMascot from '@/components/mascot/HuskyMascot';
import {
  createFeedPost as createFeedPostRemote,
  deleteFeedPost as deleteFeedPostRemote,
  updateFeedPost as updateFeedPostRemote,
} from '@/services/feed';
import { useAppStore } from '@/state/appStore';
import type { MainTabParamList } from '@/navigation/types';

export function FeedScreen() {
  const navigation = useNavigation<NavigationProp<MainTabParamList>>();
  const pets = useAppStore((state) => state.pets);
  const authUser = useAppStore((state) => state.authUser);
  const activePetId = useAppStore((state) => state.activePetId);
  const petContextMode = useAppStore((state) => state.petContextMode);
  const feedPosts = useAppStore((state) => state.feedPosts);
  const addFeedPostLocal = useAppStore((state) => state.addFeedPost);
  const upsertFeedPost = useAppStore((state) => state.upsertFeedPost);
  const updateFeedPostLocal = useAppStore((state) => state.updateFeedPost);
  const deleteFeedPostLocal = useAppStore((state) => state.deleteFeedPost);
  const setActivePet = useAppStore((state) => state.setActivePet);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    petId: activePetId || pets[0]?.id || '',
    caption: '',
    mediaUrl: '',
    activityType: '',
  });
  const listBottomPad = useTabScreenBottomPadding(24);

  const fallbackMedia =
    'https://images.unsplash.com/photo-1514986888952-8cd320577b68?auto=format&fit=crop&w=900&q=80';
  const activePetName = pets.find((pet) => pet.id === activePetId)?.name ?? 'Selected pet';
  const petMap = useMemo(
    () =>
      pets.reduce<Record<string, { name: string; avatar: string; breed: string }>>((acc, pet) => {
        acc[pet.id] = { name: pet.name, avatar: pet.avatar, breed: pet.breed };
        return acc;
      }, {}),
    [pets],
  );

  const filteredFeedPosts = useMemo(
    () =>
      [...feedPosts]
        .filter((post) =>
          petContextMode === 'all'
            ? true
            : Boolean(
                activePetId &&
                  (post.petId === activePetId || Boolean(post.petIds?.includes(activePetId))),
              ),
        )
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [activePetId, feedPosts, petContextMode],
  );

  const posts: Post[] = filteredFeedPosts.map((post) => {
    const primaryPetId = post.petId ?? post.petIds?.[0];
    const pet = primaryPetId ? petMap[primaryPetId] : undefined;
    const hasJournalLink = Boolean(post.journalEntryId);
    return {
      id: post.id,
      petId: primaryPetId,
      petName: pet?.name ?? 'Pack Post',
      petBreed: pet?.breed ?? 'Dog',
      petAvatar: pet?.avatar ?? '',
      mediaUrl: post.media[0] ?? fallbackMedia,
      caption: post.caption,
      tags: [
        ...(post.activityType ? [post.activityType] : []),
        ...(hasJournalLink ? ['journal-linked'] : []),
      ],
      timestamp: new Date(post.createdAt).toLocaleString(),
      likes: 0,
      comments: 0,
    };
  });

  const resetComposer = () => {
    setForm({
      petId: activePetId || pets[0]?.id || '',
      caption: '',
      mediaUrl: '',
      activityType: '',
    });
    setEditingId(null);
    setError(null);
  };
  const startCreate = () => {
    resetComposer();
    setIsComposerOpen(true);
  };
  const startEdit = (postId: string) => {
    const target = feedPosts.find((post) => post.id === postId);
    if (!target) return;
    const fallbackPetId = activePetId || pets[0]?.id || '';
    setForm({
      petId: target.petId ?? target.petIds?.[0] ?? fallbackPetId,
      caption: target.caption,
      mediaUrl: target.media[0] ?? '',
      activityType: target.activityType ?? '',
    });
    setEditingId(postId);
    setError(null);
    setIsComposerOpen(true);
  };
  const savePost = async () => {
    const petId = form.petId || activePetId || pets[0]?.id || '';
    if (!petId) {
      setError('Add a pet first so feed posts can be associated.');
      return;
    }
    const caption = form.caption.trim();
    if (!caption) {
      setError('Caption is required.');
      return;
    }
    const media = form.mediaUrl.trim() ? [form.mediaUrl.trim()] : [];
    const activityType = form.activityType.trim() || null;

    if (editingId) {
      if (authUser?.id) {
        try {
          const updated = await updateFeedPostRemote(authUser.id, editingId, {
            petId,
            caption,
            media,
            activityType,
          });
          upsertFeedPost(updated);
        } catch {
          setError('Could not update feed post in Supabase.');
          return;
        }
      } else {
        updateFeedPostLocal(editingId, {
          petId,
          caption,
          media,
          activityType,
        });
      }
    } else {
      const payload = {
        userId: authUser?.id,
        petId,
        petIds: undefined,
        journalEntryId: null,
        caption,
        media,
        activityType,
        createdAt: new Date().toISOString(),
      };
      if (authUser?.id) {
        try {
          const created = await createFeedPostRemote(authUser.id, payload);
          upsertFeedPost(created);
        } catch {
          setError('Could not create feed post in Supabase.');
          return;
        }
      } else {
        addFeedPostLocal(payload);
      }
    }
    setIsComposerOpen(false);
    resetComposer();
  };
  const removePost = async (postId: string) => {
    if (authUser?.id) {
      try {
        await deleteFeedPostRemote(authUser.id, postId);
      } catch {
        setError('Could not delete feed post from Supabase.');
        return;
      }
    }
    deleteFeedPostLocal(postId);
    if (editingId === postId) {
      resetComposer();
      setIsComposerOpen(false);
    }
  };
  const confirmRemovePost = (postId: string) => {
    Alert.alert('Delete feed post?', 'This feed post will be removed from your feed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void removePost(postId);
        },
      },
    ]);
  };

  return (
    <ScreenContainer>
      <AppHeader title="Feed" subtitle="Share and manage moments" />
      <PetSwitcher />
      <Card className="border-sky-brand/20 bg-sky-brand/5">
        <Text className="text-[11px] font-semibold uppercase tracking-[1.4px] text-sky-brand">Community</Text>
        <Text className="mt-1 text-xl font-bold text-slate-ink">A social stream for your pet life</Text>
        <Text className="mt-1 text-sm text-slate-muted">
          Publish updates, link activities, and keep context by pet.
        </Text>
      </Card>
      <SectionHeader
        title="Community Feed"
        subtitle={
          petContextMode === 'all'
            ? 'Global feed across your pets'
            : `Filtered for ${activePetName}`
        }
        actionLabel="New Post"
        onActionPress={startCreate}
      />
      {isComposerOpen ? (
        <Card className="mb-4 border-sky-brand/20">
          <Text className="text-base font-semibold text-slate-ink">
            {editingId ? 'Edit feed post' : 'Create feed post'}
          </Text>
          <TextInput
            value={form.caption}
            onChangeText={(value) => setForm((prev) => ({ ...prev, caption: value }))}
            placeholder="Caption"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={form.mediaUrl}
            onChangeText={(value) => setForm((prev) => ({ ...prev, mediaUrl: value }))}
            placeholder="Media URL (optional)"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <TextInput
            value={form.activityType}
            onChangeText={(value) => setForm((prev) => ({ ...prev, activityType: value }))}
            placeholder="Activity type (optional)"
            className="mt-2 rounded-2xl border-2 border-duo-border px-3 py-2 text-slate-ink"
          />
          <View className="mt-2 flex-row flex-wrap gap-2">
            {pets.map((pet) => (
              <TouchableOpacity
                key={pet.id}
                className={`rounded-pill px-3 py-1 ${
                  form.petId === pet.id ? 'bg-sky-brand/15' : 'border-2 border-duo-border'
                }`}
                onPress={() => setForm((prev) => ({ ...prev, petId: pet.id }))}
              >
                <Text className="text-xs font-semibold text-slate-ink">{pet.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {error ? <Text className="mt-2 text-xs text-rose-500">{error}</Text> : null}
          <View className="mt-3 flex-row gap-2">
            <PrimaryButton
              label={editingId ? 'Save feed post' : 'Create feed post'}
              className="flex-1"
              onPress={savePost}
            />
            <TouchableOpacity
              className="flex-1 rounded-2xl border-2 border-duo-border px-3 py-3"
              onPress={() => {
                setIsComposerOpen(false);
                resetComposer();
              }}
            >
              <Text className="text-center text-sm font-semibold text-slate-ink">Cancel</Text>
            </TouchableOpacity>
          </View>
        </Card>
      ) : null}
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const petId = item.petId;
          const handlePressPet =
            typeof petId === 'string'
              ? () => {
                  setActivePet(petId);
                  navigation.navigate('Pack', {
                    screen: 'PetDetail',
                    params: { petId },
                  });
                }
              : undefined;

          return (
            <View className="mb-2">
              <PostCard post={item} onPressPet={handlePressPet} />
              <View className="-mt-2 mb-4 flex-row gap-2 px-2">
                <TouchableOpacity
                  className="rounded-pill border-2 border-duo-border bg-white px-3 py-2"
                  onPress={() => startEdit(item.id)}
                >
                  <Text className="text-xs font-semibold text-slate-ink">Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className="rounded-pill border-2 border-duo-border bg-white px-3 py-2"
                  onPress={() => confirmRemovePost(item.id)}
                >
                  <Text className="text-xs font-semibold text-slate-ink">Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: listBottomPad }}
        ListEmptyComponent={
          <Card variant="soft">
            <View className="flex-row items-center gap-3">
              <HuskyMascot expression="CURIOUS" size={52} />
              <View className="flex-1">
                <Text className="text-base font-semibold text-slate-ink">No adventures yet</Text>
                <Text className="mt-1 text-sm text-slate-muted">
                  Bailey's ready when you are! Share a moment from your walk.
                </Text>
              </View>
            </View>
            <PrimaryButton label="Create feed post" className="mt-3" onPress={startCreate} />
          </Card>
        }
      />
    </ScreenContainer>
  );
}

export default FeedScreen;


