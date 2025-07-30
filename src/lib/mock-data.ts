import type { Post, Comment, User, Category } from './types';
import { collection, getDocs, doc, getDoc, query, orderBy, limit } from "firebase/firestore";
import { db } from './firebase';

export async function getPosts(): Promise<Post[]> {
    const postsCol = collection(db, 'posts');
    const q = query(postsCol, orderBy("createdAt", "desc"));
    const postSnapshot = await getDocs(q);
    const postList = postSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
    return postList;
}

export async function getPost(id: string): Promise<Post | undefined> {
    const postRef = doc(db, 'posts', id);
    const postSnap = await getDoc(postRef);

    if (!postSnap.exists()) {
        return undefined;
    }

    return { id: postSnap.id, ...postSnap.data() } as Post;
}

export async function getComments(postId: string): Promise<Comment[]> {
    const commentsCol = collection(db, `posts/${postId}/comments`);
    const q = query(commentsCol, orderBy("createdAt", "asc"));
    const commentSnapshot = await getDocs(q);
    const commentList = commentSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comment));
    return commentList;
};
