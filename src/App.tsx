import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router";
import AppLayout from "./components/layout/AppLayout";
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
import MyPage from "./pages/account/MyPage";
import ProfileEditPage from "./pages/account/ProfileEditPage";
import SearchPage from "./pages/board/SearchPage";
import SignupPage from "./pages/auth/SignupPage";
import { useToast } from "./hooks/useToast";
import { useAuth } from "./hooks/useAuth";
import { isPostId } from "./utils/boardData";
import { isPublicRoute } from "./utils/authRoutes";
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
  const requestedPath: unknown = location.state?.from;
  const detailId =
    typeof requestedPath === "string"
      ? /^\/posts\/([^/]+)(?:\/edit)?$/.exec(requestedPath)?.[1]
      : undefined;
  const returnTo =
    typeof requestedPath === "string" &&
    (["/dojang", "/home", "/chats", "/me", "/me/edit", "/posts/new"].includes(requestedPath) ||
      (detailId && isPostId(detailId)))
      ? requestedPath
      : "/";

  const isAuthPending = isAuthLoading || authError !== null;
  const viewerId = isAuthPending ? null : currentUser?.id ?? null;
  const handleLogout = () => {
    void signOut().catch(() => showToast("로그아웃하지 못했습니다. 다시 시도해주세요."));
  };
  const authNotice = authError ? <AuthNotice message={authError} onRetry={retryAuth} onLogout={handleLogout} /> : null;

  if (!isPublicRoute(location.pathname) && isAuthLoading) {
    return <LoadingState message="로그인 정보를 확인하고 있습니다." />;
  }
  if (authError && !isPublicRoute(location.pathname) && location.pathname !== "/reset-password") {
    return (
      <section className="flex min-h-svh flex-col items-center justify-center gap-4 bg-kta-bg px-4 text-center">
        <p role="alert" className="text-sm text-kta-red">
          {authError}
        </p>
        <button
          className="rounded-kta-sm bg-kta-navy px-4 py-3 text-sm font-bold text-white"
          onClick={retryAuth}
        >
          다시 시도
        </button>
        <button
          className="text-sm font-semibold text-kta-muted"
          onClick={() => {
            void signOut().catch(() =>
              showToast("로그아웃하지 못했습니다. 다시 시도해주세요."),
            );
          }}
        >
          로그아웃
        </button>
      </section>
    );
  }

  return (
    <Routes>
      <Route path="/forgot-password" element={<ForgotPasswordPage currentUser={authError ? null : currentUser} isAuthLoading={isAuthLoading} />} />
      <Route
        path="/reset-password"
        element={<ResetPasswordPage recoveryUserId={recoveryUserId} />}
      />
      <Route
        path="/login"
        element={
          currentUser ? (
            <Navigate to={returnTo} replace />
          ) : (
            <LoginPage onLogin={signIn} returnTo={returnTo} />
          )
        }
      />
      <Route
        path="/signup"
        element={
          currentUser ? (
            <Navigate to="/" replace />
          ) : (
            <SignupPage onSignup={signUp} />
          )
        }
      />
      <Route
        path="/auth/callback"
        element={
          currentUser ? (
            <Navigate to="/" replace />
          ) : (
            <section className="flex min-h-svh flex-col items-center justify-center gap-4 bg-kta-bg px-4 text-center">
              <p className="text-sm text-kta-muted">
                인증 링크가 만료되었거나 인증을 완료하지 못했습니다.
              </p>
              <Link className="text-sm font-bold text-kta-navy" to="/login">
                로그인으로 돌아가기
              </Link>
            </section>
          )
        }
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
          currentUser ? (
            <AppLayout title="채팅" showBackButton>
              <ChatsPage />
            </AppLayout>
          ) : (
            <LoginRequiredRedirect />
          )
        }
      />
      <Route
        path="/me"
        element={
          currentUser ? (
            <AppLayout title="내정보" showBackButton>
              <MyPage currentUser={currentUser} onLogout={signOut} />
            </AppLayout>
          ) : (
            <LoginRequiredRedirect />
          )
        }
      />
      <Route
        path="/me/edit"
        element={
          currentUser ? (
            <AppLayout title="회원정보 수정" showBackButton>
              <ProfileEditPage key={currentUser.id} currentUser={currentUser} onSave={updateProfile} />
            </AppLayout>
          ) : (
            <LoginRequiredRedirect />
          )
        }
      />
      <Route
        path="/posts/new"
        element={
          currentUser ? (
            <AppLayout title="글쓰기" showBackButton>
              <PostCreateContainer />
            </AppLayout>
          ) : (
            <LoginRequiredRedirect />
          )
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
          currentUser ? (
            <AppLayout title="글 수정" showBackButton>
              <PostEditContainer currentUserId={currentUser.id} />
            </AppLayout>
          ) : (
            <LoginRequiredRedirect />
          )
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function LoadingState({ message }: { message: string }) {
  return (
    <p role="status" className="px-4 py-10 text-center text-sm text-kta-muted">
      {message}
    </p>
  );
}

function LoginRequiredRedirect() {
  const location = useLocation();
  const showToast = useToast();
  useEffect(() => {
    showToast("로그인이 필요한 서비스입니다.");
  }, [showToast]);
  return <Navigate to="/login" replace state={{ from: location.pathname }} />;
}
