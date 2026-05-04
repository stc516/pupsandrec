import { Image, Text, TouchableOpacity, View } from 'react-native';
import { PetAvatar } from '@/components/pets/PetAvatar';

export type Post = {
  id: string;
  petId?: string;
  petName: string;
  petBreed: string;
  petAvatar: string;
  mediaUrl: string;
  caption: string;
  tags: string[];
  timestamp: string;
  likes: number;
  comments: number;
};

type PostCardProps = {
  post: Post;
  onPressPet?: () => void;
  onPressCard?: () => void;
};

export function PostCard({ post, onPressPet, onPressCard }: PostCardProps) {
  const CardWrapper = onPressCard ? TouchableOpacity : View;

  return (
    <CardWrapper
      className="mb-6 overflow-hidden rounded-duo-lg border-2 border-duo-border bg-white pb-4 shadow-sm"
      activeOpacity={0.9}
      onPress={onPressCard}
    >
      {onPressPet ? (
        <TouchableOpacity
          className="flex-row items-center gap-3 px-4 py-4"
          onPress={onPressPet}
          activeOpacity={0.85}
        >
          <PetAvatar pet={{ breed: post.petBreed, avatar: post.petAvatar }} size={40} borderRadius={20} />
          <View className="flex-1">
            <Text className="font-semibold text-slate-ink">{post.petName}</Text>
            <Text className="mt-1 text-xs uppercase tracking-wide text-slate-muted">
              {post.timestamp}
            </Text>
          </View>
          <View className="rounded-pill bg-duo-card px-3 py-1">
            <Text className="text-[11px] font-semibold uppercase tracking-wide text-slate-muted">Post</Text>
          </View>
        </TouchableOpacity>
      ) : (
        <View className="flex-row items-center gap-3 px-4 py-4">
          <PetAvatar pet={{ breed: post.petBreed, avatar: post.petAvatar }} size={40} borderRadius={20} />
          <View className="flex-1">
            <Text className="font-semibold text-slate-ink">{post.petName}</Text>
            <Text className="mt-1 text-xs uppercase tracking-wide text-slate-muted">
              {post.timestamp}
            </Text>
          </View>
          <View className="rounded-pill bg-duo-card px-3 py-1">
            <Text className="text-[11px] font-semibold uppercase tracking-wide text-slate-muted">Post</Text>
          </View>
        </View>
      )}

      <Image source={{ uri: post.mediaUrl }} className="h-72 w-full" />

      <View className="px-4 pt-4">
        <Text className="text-base leading-6 text-slate-ink">{post.caption}</Text>
        {post.tags.length > 0 ? (
          <View className="mt-3 rounded-2xl bg-sky-brand/10 px-3 py-2">
            <Text className="text-sm font-medium text-sky-brand">#{post.tags.join(' #')}</Text>
          </View>
        ) : null}
        <View className="mt-4 flex-row items-center gap-4 border-t border-duo-border pt-3">
          <Text className="text-xs font-medium text-slate-muted">
            ❤️ {post.likes.toLocaleString()}
          </Text>
          <Text className="text-xs font-medium text-slate-muted">💬 {post.comments}</Text>
          <Text className="text-xs font-medium text-slate-muted">↗ Share</Text>
        </View>
      </View>
    </CardWrapper>
  );
}

export default PostCard;


