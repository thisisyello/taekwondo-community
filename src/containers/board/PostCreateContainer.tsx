import PostEditorPage from "../../pages/board/PostEditorPage";
import { createPost } from "../../services/board";

export default function PostCreateContainer() {
  return <PostEditorPage mode="create" onSubmitPost={createPost} />;
}
