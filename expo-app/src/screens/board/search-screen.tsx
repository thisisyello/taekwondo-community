import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BoardError from '@/components/board/board-error';
import BoardLoading from '@/components/board/board-loading';
import PostItem from '@/components/board/post-item';
import PostSearchForm from '@/components/board/post-search-form';
import PostSortMenu from '@/components/board/post-sort-menu';
import TopBar from '@/components/layout/top-bar';
import { AuthColors as colors } from '@/constants/auth-theme';
import { useBoardPosts } from '@/hooks/use-board-posts';
import { usePostChanges } from '@/hooks/use-post-changes';
import { SEARCH_TARGET_OPTIONS, type Post, type PostSortType, type SearchTarget } from '@/types/board';
import { addRecentSearch } from '@/utils/recent-searches';

export default function SearchScreen() {
  const router = useRouter();
  const [input, setInput] = useState(''), [keyword, setKeyword] = useState('');
  const [target, setTarget] = useState<SearchTarget>('all');
  const [sort, setSort] = useState<PostSortType>('latest');
  const [recent, setRecent] = useState<string[]>([]);
  const [submission, setSubmission] = useState(0);
  const list = useRef<FlatList<Post>>(null), hasScrolled = useRef(false);
  const { revision } = usePostChanges();
  const { data, isLoading, error, retry, hasMore, isLoadingMore, loadMoreError, loadMore } = useBoardPosts({ keyword, target, sort }, Boolean(keyword));
  const posts = data?.posts ?? [];
  const targetLabel = SEARCH_TARGET_OPTIONS.find((option) => option.type === target)?.label;
  useEffect(() => {
    hasScrolled.current = false;
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [keyword, target, sort, submission, revision]);
  const submit = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    Keyboard.dismiss();
    hasScrolled.current = false;
    if (trimmed === keyword) retry();
    setKeyword(trimmed); setInput(trimmed);
    setSubmission((count) => count + 1);
    setRecent((previous) => addRecentSearch(previous, trimmed));
  };

  return <SafeAreaView style={styles.screen} testID="search-screen">
    <TopBar title="검색" showSearchButton={false} onBack={() => { if (router.canGoBack()) router.back(); else router.replace('/'); }} />
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}>
      <View style={styles.controls}>
        <PostSearchForm keyword={input} target={target} onChangeKeyword={setInput} onChangeTarget={setTarget}
          onSubmit={() => submit(input)} onClear={() => { setInput(''); setKeyword(''); hasScrolled.current = false; }} />
      </View>
      <FlatList ref={list} testID="search-list" style={styles.flex} contentContainerStyle={styles.content} data={keyword ? posts : []}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" keyExtractor={(post) => post.id}
        renderItem={({ item }) => <View style={styles.item}><PostItem post={item} /></View>}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        onScroll={(event) => { if (event.nativeEvent.contentOffset.y > 0) hasScrolled.current = true; }} scrollEventThrottle={100}
        onEndReached={() => { if (hasMore && hasScrolled.current && !isLoadingMore && !loadMoreError) loadMore(); }} onEndReachedThreshold={0.15}
        ListHeaderComponent={keyword ? <View style={styles.header}>
          <Text role="status" style={styles.summary}>{targetLabel}에서 “{keyword}” 검색{isLoading ? ' 중…' : error ? '' : ` 결과 ${data?.totalCount ?? posts.length}건${data?.totalCount == null && hasMore ? ' 이상' : ''}`}</Text>
          <View style={styles.toolbar}>
            <Text style={styles.muted}>검색 결과</Text>
            <PostSortMenu value={sort} onChange={setSort} />
          </View>
        </View> : undefined}
        ListEmptyComponent={!keyword ? <View style={styles.recent}>
          <Text role="heading" aria-level={2} style={styles.heading}>최근 검색어</Text>
          {recent.length ? recent.map((value) => <Pressable key={value} accessibilityRole="button" accessibilityLabel={`최근 검색어: ${value}`} onPress={() => submit(value)} style={styles.recentItem}>
            <SymbolView name={{ ios: 'clock', android: 'history', web: 'history' }} size={18} tintColor={colors.muted} />
            <Text style={styles.recentLabel} numberOfLines={1}>{value}</Text>
          </Pressable>) : <Text style={styles.muted}>아직 검색어가 없습니다.</Text>}
        </View> : isLoading ? <BoardLoading /> : error ? <BoardError message={error} onRetry={retry} /> : <Text style={styles.empty}>검색 결과가 없습니다.</Text>}
        ListFooterComponent={!keyword || isLoading || error ? undefined : isLoadingMore ? <View style={styles.moreLoading}><BoardLoading more /></View>
          : loadMoreError ? <BoardError message={loadMoreError} onRetry={loadMore} more /> : <View style={styles.footer}>
            {hasMore ? <Pressable accessibilityRole="button" onPress={loadMore} style={styles.more}>
              <Text style={styles.muted}>더 보기</Text>
              <SymbolView name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }} size={18} tintColor={colors.muted} />
            </Pressable> : posts.length > 0 ? <Text role="status" style={styles.muted}>모든 검색 결과를 확인했습니다.</Text> : null}
          </View>}
      />
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface }, flex: { flex: 1, minHeight: 0, backgroundColor: colors.background },
  controls: { width: '100%', maxWidth: 768, alignSelf: 'center' },
  content: { width: '100%', maxWidth: 768, alignSelf: 'center', paddingBottom: 32 },
  header: { padding: 16, gap: 12 },
  summary: { fontSize: 14, lineHeight: 24, color: colors.text, fontWeight: '600', flexShrink: 1 },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 22 },
  item: { paddingHorizontal: 16 }, separator: { height: 12 },
  empty: { color: colors.muted, textAlign: 'center', padding: 24, paddingVertical: 48 },
  recent: { padding: 20, gap: 12 }, heading: { color: colors.text, fontSize: 16, lineHeight: 24, fontWeight: '700' },
  recentItem: { minHeight: 44, flexDirection: 'row', gap: 12, alignItems: 'center' },
  recentLabel: { color: colors.text, fontSize: 14, lineHeight: 22, flex: 1, minWidth: 0 },
  moreLoading: { paddingTop: 12 }, footer: { padding: 20, alignItems: 'center' },
  more: { minHeight: 44, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
});
