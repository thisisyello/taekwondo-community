import { useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import AppLayout from "./components/layout/AppLayout";
import AuthRouteBoundary from "./components/auth/AuthRouteBoundary";
import RequireAuth from "./components/auth/RequireAuth";
import GuestOnlyRoute from "./components/auth/GuestOnlyRoute";
import AuthNotice from "./components/common/AuthNotice";
import BoardListContainer from "./containers/board/BoardListContainer";
import PostCreateContainer from "./containers/board/PostCreateContainer";
import PostDetailContainer from "./containers/board/PostDetailContainer";
import PostEditContainer from "./containers/board/PostEditContainer";
import ChatsPage from "./pages/chat/ChatsPage";
import DojangPage from "./pages/dojang/DojangPage";
import HomePage from "./pages/home/HomePage";
import LoginPage from "./pages/auth/LoginPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import AuthCallbackPage from "./pages/auth/AuthCallbackPage";
import MyPage from "./pages/account/MyPage";
import ProfileEditPage from "./pages/account/ProfileEditPage";
import SearchPage from "./pages/board/SearchPage";
import SignupPage from "./pages/auth/SignupPage";
import { useToast } from "./hooks/useToast";
import { useAuth } from "./hooks/useAuth";
import { getLoginReturnTo } from "./utils/authRoutes";
import type { BoardFilterType, PostSortType } from "./types/board";

export default function App() {
  const location = useLocation();
  const {
    currentUser,
    isLoading: isAuthLoading,
    error: authError,
    recoveryUserId,
    retry: retryAuth,
    signIn,
    signUp,
    signOut,
    updateProfile,
  } = useAuth();
  const showToast = useToast();
  const [selectedBoardType, setSelectedBoardType] =
    useState<BoardFilterType>("all");
  const [postSortType, setPostSortType] = useState<PostSortType>("latest");
  const returnTo = getLoginReturnTo(location.state?.from);

  const isAuthPending = isAuthLoading || authError !== null;
  const viewerId = isAuthPending ? null : currentUser?.id ?? null;
  const handleLogout = () => {
    void signOut().catch(() => showToast("로그아웃하지 못했습니다. 다시 시도해주세요."));
  };
  const authNotice = authError ? <AuthNotice message={authError} onRetry={retryAuth} onLogout={handleLogout} /> : null;

  return (
    <AuthRouteBoundary isLoading={isAuthLoading} error={authError} onRetry={retryAuth} onLogout={handleLogout}>
      <Routes>
        <Route path="/forgot-password" element={<ForgotPasswordPage currentUser={authError ? null : currentUser} isAuthLoading={isAuthLoading} />} />
        <Route
          path="/reset-password"
          element={<ResetPasswordPage recoveryUserId={recoveryUserId} />}
        />
        <Route
          path="/login"
          element={
            <GuestOnlyRoute currentUser={currentUser} redirectTo={returnTo}>
              <LoginPage onLogin={signIn} returnTo={returnTo} />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <GuestOnlyRoute currentUser={currentUser}>
              <SignupPage onSignup={signUp} />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/auth/callback"
          element={<AuthCallbackPage isLoggedIn={currentUser !== null} />}
        />
        <Route
          path="/"
          element={
            <AppLayout title="태권도 커뮤니티" showSearchButton authNotice={authNotice}>
              <BoardListContainer
                viewerId={viewerId}
                isAuthPending={isAuthPending}
                selectedBoardType={selectedBoardType}
                onSelectBoardType={setSelectedBoardType}
                postSortType={postSortType}
                onChangePostSortType={setPostSortType}
              />
            </AppLayout>
          }
        />
        <Route
          path="/search"
          element={
            <AppLayout title="검색" showBackButton authNotice={authNotice}>
              <SearchPage viewerId={viewerId} />
            </AppLayout>
          }
        />
        <Route
          path="/dojang"
          element={
            <AppLayout title="찾기" authNotice={authNotice}>
              <DojangPage />
            </AppLayout>
          }
        />
        <Route
          path="/home"
          element={
            <AppLayout title="홈">
              <HomePage isLoggedIn={currentUser !== null} />
            </AppLayout>
          }
        />
        <Route
          path="/chats"
          element={
            <RequireAuth currentUser={currentUser}>
              {() => (
                <AppLayout title="채팅" showBackButton>
                  <ChatsPage />
                </AppLayout>
              )}
            </RequireAuth>
          }
        />
        <Route
          path="/me"
          element={
            <RequireAuth currentUser={currentUser}>
              {(user) => (
                <AppLayout title="내정보" showBackButton>
                  <MyPage currentUser={user} onLogout={signOut} />
                </AppLayout>
              )}
            </RequireAuth>
          }
        />
        <Route
          path="/me/edit"
          element={
            <RequireAuth currentUser={currentUser}>
              {(user) => (
                <AppLayout title="회원정보 수정" showBackButton>
                  <ProfileEditPage key={user.id} currentUser={user} onSave={updateProfile} />
                </AppLayout>
              )}
            </RequireAuth>
          }
        />
        <Route
          path="/posts/new"
          element={
            <RequireAuth currentUser={currentUser}>
              {() => (
                <AppLayout title="글쓰기" showBackButton>
                  <PostCreateContainer />
                </AppLayout>
              )}
            </RequireAuth>
          }
        />
        <Route
          path="/posts/:postId"
          element={
            <AppLayout title="게시글" showBackButton authNotice={authNotice}>
              <PostDetailContainer currentUserId={viewerId} isAuthPending={isAuthPending} />
            </AppLayout>
          }
        />
        <Route
          path="/posts/:postId/edit"
          element={
            <RequireAuth currentUser={currentUser}>
              {(user) => (
                <AppLayout title="글 수정" showBackButton>
                  <PostEditContainer currentUserId={user.id} />
                </AppLayout>
              )}
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthRouteBoundary>
  );
}
