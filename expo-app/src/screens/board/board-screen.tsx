import { SymbolView } from 'expo-symbols';
import { Link } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BoardFilter from '@/components/board/board-filter';
import BoardError from '@/components/board/board-error';
import BoardLoading from '@/components/board/board-loading';
import PostItem from '@/components/board/post-item';
import PostSortMenu from '@/components/board/post-sort-menu';
import TopBar from '@/components/layout/top-bar';
import { AuthColors as colors } from '@/constants/auth-theme';
import { useBoardPosts } from '@/hooks/use-board-posts';
import { usePostChanges } from '@/hooks/use-post-changes';
import type { BoardFilterType, Post, PostSortType } from '@/types/board';

export default function BoardScreen() {
  const [conditions, setConditions] = useState<{ board: BoardFilterType; sort: PostSortType }>({ board: 'all', sort: 'latest' });
  const list = useRef<FlatList<Post>>(null);
  const hasScrolled = useRef(false);
  const { revision } = usePostChanges();
  useEffect(() => {
    hasScrolled.current = false;
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [revision]);
  const { data, isLoading, error, isLoadingMore, loadMoreError, hasMore, loadMore, retry } = useBoardPosts(conditions);
  const posts = data?.posts ?? [];

  const changeConditions = (change: { board?: BoardFilterType; sort?: PostSortType }) => {
    if ((change.board === undefined || change.board === conditions.board) &&
      (change.sort === undefined || change.sort === conditions.sort)) return;
    hasScrolled.current = false;
    list.current?.scrollToOffset({ offset: 0, animated: false });
    setConditions((previous) => ({ ...previous, ...change }));
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.screen} testID="board-screen">
      <TopBar />
      <View style={styles.body}>
        <FlatList
          ref={list}
          testID="board-list"
          style={styles.list}
          contentContainerStyle={styles.content}
          data={posts}
          keyExtractor={(post) => post.id}
          renderItem={({ item }) => <View style={styles.item}><PostItem post={item} /></View>}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          onScroll={(event) => { if (event.nativeEvent.contentOffset.y > 0) hasScrolled.current = true; }}
          scrollEventThrottle={100}
          onEndReached={() => { if (hasMore && hasScrolled.current && !isLoadingMore && !loadMoreError) loadMore(); }}
          onEndReachedThreshold={0.15}
          ListHeaderComponent={
            <View>
              <View style={styles.filters}>
                <BoardFilter value={conditions.board} onChange={(board) => changeConditions({ board })} />
              </View>
              <View style={styles.toolbar}>
                <Text style={styles.total}>{data?.totalCount != null ? `게시글 ${data.totalCount}개` : '게시글'}</Text>
                <PostSortMenu value={conditions.sort} onChange={(sort) => changeConditions({ sort })} />
              </View>
            </View>
          }
          ListEmptyComponent={isLoading ? <BoardLoading /> : error ? <BoardError message={error} onRetry={retry} /> : <Text style={styles.empty}>게시글이 없습니다.</Text>}
          ListFooterComponent={
            isLoading || error ? undefined : isLoadingMore ? <View style={styles.moreLoading}><BoardLoading more /></View> : loadMoreError ? <BoardError message={loadMoreError} onRetry={loadMore} more /> : <View style={styles.footer}>
              {hasMore ? <Pressable accessibilityRole="button" onPress={loadMore} style={styles.more}>
                <Text style={styles.moreText}>더 보기</Text>
                <SymbolView name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }} size={18} tintColor={colors.muted} />
              </Pressable> : posts.length > 0 ? <Text role="status" style={styles.end}>모든 게시글을 확인했습니다.</Text> : null}
            </View>
          }
        />
        <View pointerEvents="box-none" style={styles.floatingArea}>
          <Link href={{ pathname: '/posts/new', params: { board: conditions.board === 'all' ? 'free' : conditions.board } }} asChild>
          <Pressable accessibilityRole="button" accessibilityLabel="글쓰기" style={styles.write}>
            <SymbolView name={{ ios: 'square.and.pencil', android: 'edit_square', web: 'edit_square' }} size={19} tintColor="#ffffff" />
            <Text style={styles.writeLabel}>글쓰기</Text>
          </Pressable>
          </Link>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  body: { flex: 1, minHeight: 0, backgroundColor: colors.background },
  list: { flex: 1 },
  content: { width: '100%', maxWidth: 768, alignSelf: 'center', paddingBottom: 92 },
  filters: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  toolbar: { paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  total: { fontSize: 13, lineHeight: 20, color: colors.muted },
  item: { paddingHorizontal: 16 },
  separator: { height: 12 },
  footer: { paddingHorizontal: 16, paddingTop: 20, alignItems: 'center' },
  moreLoading: { paddingTop: 12 },
  more: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 20 },
  moreText: { fontSize: 13, lineHeight: 20, fontWeight: '600', color: colors.muted },
  end: { fontSize: 13, lineHeight: 20, color: colors.muted, paddingVertical: 12 },
  empty: { color: colors.muted, textAlign: 'center', paddingVertical: 48 },
  floatingArea: { position: 'absolute', bottom: 16, maxWidth: 768, width: '100%', alignSelf: 'center', alignItems: 'flex-end', paddingHorizontal: 20 },
  write: { minHeight: 48, paddingHorizontal: 18, borderRadius: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.primary },
  writeLabel: { color: '#ffffff', fontSize: 14, lineHeight: 22, fontWeight: '700' },
});
