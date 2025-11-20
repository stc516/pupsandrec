import { Image, Text, TouchableOpacity, View } from 'react-native';

export type Post = {
  id: string;
  petId?: string;
  petName: string;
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
      className="mb-6 rounded-card bg-white pb-4 shadow-sm"
      activeOpacity={0.9}
      onPress={onPressCard}
    >
      {onPressPet ? (
        <TouchableOpacity
          className="flex-row items-center gap-3 px-4 py-3"
          onPress={onPressPet}
          activeOpacity={0.85}
        >
          <Image source={{ uri: post.petAvatar }} className="h-10 w-10 rounded-full" />
          <View className="flex-1">
            <Text className="font-semibold text-slate-ink">{post.petName}</Text>
            <Text className="text-xs uppercase tracking-wide text-slate-muted">
              {post.timestamp}
            </Text>
          </View>
          <Text className="text-slate-muted">•••</Text>
        </TouchableOpacity>
      ) : (
        <View className="flex-row items-center gap-3 px-4 py-3">
          <Image source={{ uri: post.petAvatar }} className="h-10 w-10 rounded-full" />
          <View className="flex-1">
            <Text className="font-semibold text-slate-ink">{post.petName}</Text>
            <Text className="text-xs uppercase tracking-wide text-slate-muted">
              {post.timestamp}
            </Text>
          </View>
          <Text className="text-slate-muted">•••</Text>
        </View>
      )}

      <Image source={{ uri: post.mediaUrl }} className="h-72 w-full" />

      <View className="px-4 pt-4">
        <Text className="text-base text-slate-ink">{post.caption}</Text>
        <Text className="mt-2 text-sm text-sky-brand">#{post.tags.join(' #')}</Text>
        <View className="mt-3 flex-row gap-4">
          <Text className="text-xs text-slate-muted">
            ❤️ {post.likes.toLocaleString()}
          </Text>
          <Text className="text-xs text-slate-muted">💬 {post.comments}</Text>
        </View>
      </View>
    </CardWrapper>
  );
}

export default PostCard;


