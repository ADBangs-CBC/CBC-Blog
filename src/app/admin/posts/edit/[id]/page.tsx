import { notFound } from 'next/navigation';
import { PostForm } from '@/components/admin/post-form';
import { getPost } from '@/lib/mock-data';

export default function EditPostPage({ params }: { params: { id: string } }) {
  const post = getPost(params.id);

  if (!post) {
    notFound();
  }

  return (
    <PostForm post={post} />
  );
}
