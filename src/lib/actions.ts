'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { collection, addDoc, doc, updateDoc, deleteDoc, runTransaction, getDoc, arrayUnion, setDoc, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebase';
import type { Comment } from './types';

// Simulate AI processing time
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const tagSuggestionSchema = z.object({
  content: z.string().min(50, { message: 'Content must be at least 50 characters long.' }),
});

export async function suggestTags(prevState: any, formData: FormData) {
  const validatedFields = tagSuggestionSchema.safeParse({
    content: formData.get('content'),
  });

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors,
    };
  }

  await sleep(1500);

  // In a real application, this would call a GenAI flow.
  // const aiResponse = await runFlow(suggestTagsFlow, validatedFields.data.content);
  const mockAiTags = ['cloud security', 'threat intelligence', 'compliance', 'phishing', 'risk management'];
  
  return {
    tags: mockAiTags,
  };
}


const postSchema = z.object({
    title: z.string().min(1, "Title is required"),
    content: z.string().min(1, "Content is required"),
    category: z.string().min(1, "Category is required"),
    tags: z.string().optional(), // Comma separated, now optional
    imageUrl: z.string().url().optional().or(z.literal('')),
});


export async function createPost(formData: FormData) {
    const rawFormData = Object.fromEntries(formData.entries());
    const validatedFields = postSchema.safeParse(rawFormData);

    if (!validatedFields.success) {
        return {
            success: false,
            error: JSON.stringify(validatedFields.error.flatten().fieldErrors),
        };
    }

    try {
        const { tags, ...postData } = validatedFields.data;
        const newPostData: any = {
            ...postData,
            tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [],
            author: {
                name: 'Admin User',
                avatarUrl: 'https://placehold.co/100x100/E9EEF2/333?text=AU'
            },
            createdAt: new Date().toISOString(),
            reactions: {},
            commentsCount: 0,
        };
        
        if (!newPostData.imageUrl) {
            delete newPostData.imageUrl;
        } else if(newPostData.imageUrl === '') {
            delete newPostData.imageUrl;
        }

        await addDoc(collection(db, "posts"), newPostData);

    } catch (error) {
        console.error("Error creating post:", error);
        return { success: false, error: "Failed to create post." };
    }

    revalidatePath('/admin/posts');
    revalidatePath('/');
    return { success: true };
}

export async function updatePost(id: string, formData: FormData) {
    const rawFormData = Object.fromEntries(formData.entries());
    const validatedFields = postSchema.safeParse(rawFormData);

    if (!validatedFields.success) {
        return {
            success: false,
            error: JSON.stringify(validatedFields.error.flatten().fieldErrors),
        };
    }
    
    try {
        const postRef = doc(db, 'posts', id);
        const { tags, ...postData } = validatedFields.data;
        
        const dataToUpdate: Record<string, any> = { ...postData };
        if (tags !== undefined) {
          dataToUpdate.tags = tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [];
        }


        await updateDoc(postRef, dataToUpdate);
    } catch (error) {
        console.error("Error updating post:", error);
        return { success: false, error: "Failed to update post." };
    }
    
    revalidatePath(`/admin/posts/edit/${id}`);
    revalidatePath(`/posts/${id}`);
    revalidatePath('/admin/posts');
    return { success: true };
}

export async function deletePost(id: string) {
    try {
        await deleteDoc(doc(db, "posts", id));
    } catch (error) {
        console.error("Error deleting post:", error);
        return { success: false, error: "Failed to delete post." };
    }
    
    revalidatePath('/admin/posts');
    revalidatePath('/');
    return { success: true };
}

const commentSchema = z.object({
  text: z.string().min(1, "Comment cannot be empty."),
  postId: z.string(),
  parentId: z.string().optional(),
});

export async function addComment(formData: FormData) {
    const validatedFields = commentSchema.safeParse({
        text: formData.get('text'),
        postId: formData.get('postId'),
        parentId: formData.get('parentId'),
    });

    if (!validatedFields.success) {
        return { success: false, error: "Invalid comment data." };
    }

    try {
        const { postId, parentId, text } = validatedFields.data;
        const postRef = doc(db, 'posts', postId);
        
        const newComment: Comment = {
            id: doc(collection(db, '_')).id,
            text,
            author: {
                name: 'Guest User',
                avatarUrl: 'https://placehold.co/100x100/72b8f2/ffffff?text=G'
            },
            createdAt: new Date().toISOString(),
            reactions: {},
            replies: [],
        };

        if (parentId) {
            // This is a reply. Update the parent comment's `replies` array.
            const commentRef = doc(db, `posts/${postId}/comments`, parentId);
            await updateDoc(commentRef, {
                replies: arrayUnion(newComment)
            });
        } else {
            // This is a top-level comment. Create a new document.
            const newCommentRef = doc(collection(db, `posts/${postId}/comments`), newComment.id);
            await setDoc(newCommentRef, newComment);
        }

        // Update comment count on the post
        await runTransaction(db, async (transaction) => {
            const postDoc = await transaction.get(postRef);
            if (!postDoc.exists()) {
                throw "Post does not exist!";
            }
            const newCommentsCount = (postDoc.data().commentsCount || 0) + 1;
            transaction.update(postRef, { commentsCount: newCommentsCount });
        });

    } catch (error) {
        console.error("Error adding comment:", error);
        return { success: false, error: "Failed to add comment." };
    }

    revalidatePath(`/posts/${validatedFields.data.postId}`);
    return { success: true };
}

const reactionSchema = z.object({
    emoji: z.string(),
    docPath: z.string(), // e.g., "posts/postId" or "posts/postId/comments/commentId"
    isReply: z.boolean(),
    replyId: z.string().optional(),
    commentId: z.string().optional(),
});

export async function toggleReaction(formData: FormData) {
    const rawData = {
        emoji: formData.get('emoji'),
        docPath: formData.get('docPath'),
        isReply: formData.get('isReply') === 'true',
        replyId: formData.get('replyId'),
        commentId: formData.get('commentId')
    };
    const validatedFields = reactionSchema.safeParse(rawData);


    if (!validatedFields.success) {
        console.error("Invalid reaction data:", validatedFields.error.flatten());
        return { success: false, error: "Invalid reaction data." };
    }
    
    const { emoji, docPath, isReply, replyId, commentId } = validatedFields.data;
    
    try {
        if (isReply) {
             if (!replyId || !commentId) {
                return { success: false, error: "Missing reply or comment ID for reply reaction." };
            }
            const commentRef = doc(db, `posts/${docPath.split('/')[1]}/comments`, commentId);
            await runTransaction(db, async (transaction) => {
                const commentSnap = await transaction.get(commentRef);
                if (!commentSnap.exists()) throw `Comment ${commentId} not found!`;
                
                const commentData = commentSnap.data() as Comment;
                const replies = commentData.replies || [];
                const replyIndex = replies.findIndex(r => r.id === replyId);

                if (replyIndex === -1) throw `Reply ${replyId} not found!`;

                const reply = replies[replyIndex];
                const currentReactions = reply.reactions || {};
                const newCount = (currentReactions[emoji] || 0) + 1;
                
                // Update the reaction count for the specific reply
                replies[replyIndex].reactions[emoji] = newCount;
                
                // Update the entire replies array in the document
                transaction.update(commentRef, { replies });
            });
        } else {
             const docRef = doc(db, docPath);
             await runTransaction(db, async (transaction) => {
                const docSnapshot = await transaction.get(docRef);
                if (!docSnapshot.exists()) {
                    throw "Document does not exist!";
                }

                const currentReactions = docSnapshot.data().reactions || {};
                const newCount = (currentReactions[emoji] || 0) + 1;

                transaction.update(docRef, {
                    [`reactions.${emoji}`]: newCount,
                });
            });
        }

    } catch(e) {
        console.error("Failed to update reaction", e);
        return { success: false, error: "Failed to update reaction" };
    }

    revalidatePath(`/posts/${docPath.split('/')[1]}`);
    return { success: true };
}