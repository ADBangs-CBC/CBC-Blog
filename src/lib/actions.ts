
'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { collection, addDoc, doc, updateDoc, deleteDoc, runTransaction, getDoc, arrayUnion, setDoc, DocumentReference, writeBatch } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from './firebase';
import type { Comment, Post } from './types';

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
    authorName: z.string().min(1, "Author name is required"),
    tags: z.string().optional(),
    imageUrl: z.string().url().optional().or(z.literal('')),
    imageFile: z.instanceof(File).optional(),
}).refine(data => data.imageUrl || data.imageFile, {
    message: "Either imageUrl or imageFile must be provided.",
    path: ["imageUrl"],
});


async function handleImageUpload(imageFile: File): Promise<string> {
    const storageRef = ref(storage, `posts_images/${Date.now()}_${imageFile.name}`);
    await uploadBytes(storageRef, imageFile);
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
}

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
        const { tags, authorName, imageFile, ...postData } = validatedFields.data;

        let imageUrl = postData.imageUrl;
        if (imageFile) {
            imageUrl = await handleImageUpload(imageFile);
        }

        const newPostData: Omit<Post, 'id'> = {
            ...postData,
            imageUrl: imageUrl || '',
            tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [],
            author: {
                name: authorName,
                avatarUrl: `https://placehold.co/100x100/E9EEF2/333?text=${authorName.substring(0,2).toUpperCase()}`
            },
            createdAt: new Date().toISOString(),
            reactions: {},
            commentsCount: 0,
        };
        
        if (!newPostData.imageUrl) {
           delete (newPostData as Partial<typeof newPostData>).imageUrl;
        }

        const postsCollection = collection(db, 'posts');
        await addDoc(postsCollection, newPostData);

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
        const { tags, authorName, imageFile, ...postData } = validatedFields.data;
        
        const dataToUpdate: Partial<Post> = { 
            ...postData,
            author: {
                name: authorName,
                avatarUrl: `https://placehold.co/100x100/E9EEF2/333?text=${authorName.substring(0,2).toUpperCase()}`
            }
        };

        if (imageFile) {
            dataToUpdate.imageUrl = await handleImageUpload(imageFile);
        } else if (postData.imageUrl) {
            dataToUpdate.imageUrl = postData.imageUrl;
        }

        if (tags !== undefined) {
          dataToUpdate.tags = tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [];
        }

        await updateDoc(postRef, dataToUpdate as any);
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

export async function addComment(prevState: any, formData: FormData) {
    const validatedFields = commentSchema.safeParse({
        text: formData.get('text'),
        postId: formData.get('postId'),
        parentId: formData.get('parentId') || undefined,
    });

    if (!validatedFields.success) {
        return { success: false, error: "Invalid comment data." };
    }

    try {
        const { postId, parentId, text } = validatedFields.data;
        const postRef = doc(db, 'posts', postId);
        
        const newCommentData: Omit<Comment, 'id' | 'replies'> = {
            text,
            author: {
                name: 'Guest User',
                avatarUrl: 'https://placehold.co/100x100/72b8f2/ffffff?text=G'
            },
            createdAt: new Date().toISOString(),
            reactions: {},
        };

        if (parentId) {
            const commentRef = doc(db, `posts/${postId}/comments`, parentId);
            const newReply: Comment = {
                ...newCommentData,
                id: doc(collection(db, '_')).id, // Generate a new unique ID for the reply
                replies: [],
            }
            await updateDoc(commentRef, {
                replies: arrayUnion(newReply)
            });
        } else {
            const commentsCollection = collection(db, `posts/${postId}/comments`);
            const newCommentRef = doc(commentsCollection);
            const newComment: Comment = {
                ...newCommentData,
                id: newCommentRef.id,
                replies: [],
            }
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
    docPath: z.string(),
});


export async function toggleReaction(formData: FormData) {
    const rawData = Object.fromEntries(formData.entries());
    const validatedFields = reactionSchema.safeParse(rawData);

    if (!validatedFields.success) {
        return { success: false, error: "Invalid reaction data." };
    }
    
    const { emoji, docPath } = validatedFields.data;
    
    try {
        const docRef = doc(db, docPath);
        await runTransaction(db, async (transaction) => {
            const docSnapshot = await transaction.get(docRef);
            if (!docSnapshot.exists()) {
                throw "Document does not exist!";
            }

            const currentReactions = docSnapshot.data().reactions || {};
            const currentCount = currentReactions[emoji] || 0;
            
            const newCount = currentCount + 1;

            transaction.update(docRef, {
                [`reactions.${emoji}`]: newCount,
            });
        });

    } catch(e) {
        console.error("Failed to update reaction", e);
        return { success: false, error: "Failed to update reaction" };
    }

    const pathParts = docPath.split('/');
    if (pathParts.length >= 2) {
      revalidatePath(`/posts/${pathParts[1]}`);
    }
    
    return { success: true };
}


const deleteCommentSchema = z.object({
  commentId: z.string(),
  postId: z.string(),
  parentId: z.string().optional(),
});

export async function deleteComment(formData: FormData) {
    const validatedFields = deleteCommentSchema.safeParse({
        commentId: formData.get('commentId'),
        postId: formData.get('postId'),
        parentId: formData.get('parentId') || undefined,
    });

    if (!validatedFields.success) {
        return { success: false, error: "Invalid comment data." };
    }

    const { commentId, postId, parentId } = validatedFields.data;
    const postRef = doc(db, 'posts', postId);
    let deletedCount = 1; // Start with 1 for the comment itself

    try {
        if (parentId) {
            // It's a reply, so we need to update the parent comment's `replies` array.
            const parentCommentRef = doc(db, 'posts', postId, 'comments', parentId);
            await runTransaction(db, async (transaction) => {
                const parentDoc = await transaction.get(parentCommentRef);
                if (!parentDoc.exists()) {
                    throw "Parent comment not found";
                }
                const parentData = parentDoc.data();
                const initialReplies = parentData.replies || [];
                const replyToDelete = initialReplies.find((r: Comment) => r.id === commentId);
                
                if (replyToDelete) {
                    deletedCount += (replyToDelete.replies || []).length; // This logic is flawed if we have nested replies, but currently we dont.
                }

                const updatedReplies = initialReplies.filter((reply: Comment) => reply.id !== commentId);
                transaction.update(parentCommentRef, { replies: updatedReplies });
            });
        } else {
            // It's a top-level comment. We can delete the document.
            const commentRef = doc(db, 'posts', postId, 'comments', commentId);
            const commentSnap = await getDoc(commentRef);
            if(commentSnap.exists()) {
                const commentData = commentSnap.data();
                deletedCount += (commentData.replies || []).length;
            }
            await deleteDoc(commentRef);
        }

        // Update comment count on the post
        await runTransaction(db, async (transaction) => {
            const postDoc = await transaction.get(postRef);
            if (!postDoc.exists()) {
                throw "Post does not exist!";
            }
            const currentCount = postDoc.data().commentsCount || 0;
            const newCommentsCount = Math.max(0, currentCount - deletedCount);
            transaction.update(postRef, { commentsCount: newCommentsCount });
        });

    } catch (error) {
        console.error("Error deleting comment:", error);
        return { success: false, error: "Failed to delete comment." };
    }

    revalidatePath(`/admin/comments`);
    revalidatePath(`/posts/${postId}`);
    return { success: true };
}

    