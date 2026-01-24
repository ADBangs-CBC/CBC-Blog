import type { Post, Comment } from './types';
import { fetchApi } from './api';

async function getPosts(): Promise<Post[]> {
    try {
        return await fetchApi('/posts');
    } catch (error) {
        console.error("Error fetching posts:", error);
        return [];
    }
}

async function getPost(id: string): Promise<Post | undefined> {
    try {
        return await fetchApi(`/posts/${id}`);
    } catch (error) {
        console.error("Error fetching post:", error);
        return undefined;
    }
}

async function getComments(postId: string): Promise<Comment[]> {
    try {
        return await fetchApi(`/posts/${postId}/comments`);
    } catch (error) {
        console.error("Error fetching comments:", error);
        return [];
    }
};

export { getPosts, getPost, getComments };
/* 
  Removed Firebase seeding and direct Firestore calls. 
  The frontend now fetches data from the Express backend via the fetchApi utility.
*/
