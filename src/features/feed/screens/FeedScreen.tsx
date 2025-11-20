import { FlatList } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import PostCard, { Post } from '@/components/cards/PostCard';
import SectionHeader from '@/components/sections/SectionHeader';
import { useAppStore } from '@/state/appStore';
import type { MainTabParamList } from '@/navigation/types';

export function FeedScreen() {
  const navigation = useNavigation<NavigationProp<MainTabParamList>>();
  const pets = useAppStore((state) => state.pets);

  const posts: Post[] = [
    {
      id: 'post-forest',
      petId: 'bailey',
      petName: pets.find((pet) => pet.id === 'bailey')?.name ?? 'Bailey',
      petAvatar:
        pets.find((pet) => pet.id === 'bailey')?.avatar ??
        'https://images.unsplash.com/photo-1548192759-98c07c6632ce?auto=format&fit=crop&w=900&q=80',
      mediaUrl:
        'https://images.unsplash.com/photo-1514986888952-8cd320577b68?auto=format&fit=crop&w=900&q=80',
      caption: 'Sunrise patrol at Forest Park 🌲',
      tags: ['forestpark', 'sunrise', 'trailteam'],
      timestamp: '2h ago',
      likes: 120,
      comments: 8,
    },
    {
      id: 'post-beach',
      petId: 'meiomi',
      petName: pets.find((pet) => pet.id === 'meiomi')?.name ?? 'Meiomi',
      petAvatar:
        pets.find((pet) => pet.id === 'meiomi')?.avatar ??
        'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=900&q=80',
      mediaUrl:
        'https://images.unsplash.com/photo-1499781350541-7783f6c6a0c8?auto=format&fit=crop&w=900&q=80',
      caption: 'Beach zoomies unlocked 🏖️',
      tags: ['zoomies', 'pupsandrec', 'beachdash'],
      timestamp: 'Yesterday',
      likes: 98,
      comments: 5,
    },
  ];

  return (
    <ScreenContainer>
      <SectionHeader
        title="Community Feed"
        subtitle="Bailey & Meiomi are trending explorers"
        actionLabel="New Post"
        onActionPress={() => {}}
      />
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const petId = item.petId;
          const handlePressPet =
            typeof petId === 'string'
              ? () =>
                  navigation.navigate('Pets', {
                    screen: 'PetDetail',
                    params: { petId },
                  })
              : undefined;

          return <PostCard post={item} onPressPet={handlePressPet} />;
        }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
      />
    </ScreenContainer>
  );
}

export default FeedScreen;


