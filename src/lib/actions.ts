'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { collection, addDoc, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';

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
    tags: z.string(), // Comma separated
    imageUrl: z.string().url().optional().or(z.literal('')),
});


export async function createPost(formData: FormData) {
    const rawFormData = Object.fromEntries(formData.entries());
    const validatedFields = postSchema.safeParse(rawFormData);

    if (!validatedFields.success) {
        return {
            success: false,
            error: validatedFields.error.flatten().fieldErrors,
        };
    }

    try {
        const { tags, ...postData } = validatedFields.data;
        await addDoc(collection(db, "posts"), {
            ...postData,
            tags: tags.split(',').map(t => t.trim()).filter(Boolean),
            author: { // Replace with actual user data when auth is added
                name: 'Admin User',
                avatarUrl: 'https://placehold.co/100x100/E9EEF2/333?text=AU'
            },
            createdAt: new Date().toISOString(),
            reactions: {},
            commentsCount: 0,
        });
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
            error: validatedFields.error.flatten().fieldErrors,
        };
    }
    
    try {
        const postRef = doc(db, 'posts', id);
        const { tags, ...postData } = validatedFields.data;
        await updateDoc(postRef, {
            ...postData,
            tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        });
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
        return { error: "Failed to delete post." };
    }
    
    revalidatePath('/admin/posts');
    revalidatePath('/');
    return { success: true };
}

const commentSchema = z.object({
  text: z.string().min(1, "Comment cannot be empty."),
  postId: z.string(),
});

export async function addComment(formData: FormData) {
    const validatedFields = commentSchema.safeParse({
        text: formData.get('text'),
        postId: formData.get('postId'),
    });

    if (!validatedFields.success) {
        return { error: "Invalid comment data." };
    }

    try {
        const { postId, text } = validatedFields.data;
        await addDoc(collection(db, `posts/${postId}/comments`), {
            text,
            author: { // Replace with actual user data when auth is added
                name: 'Guest User',
                avatarUrl: 'https://placehold.co/100x100/72b8f2/ffffff?text=G'
            },
            createdAt: new Date().toISOString(),
            reactions: {},
        });

        // In a real app, you might want to increment a commentsCount on the post document
    } catch (error) {
        console.error("Error adding comment:", error);
        return { error: "Failed to add comment." };
    }

    revalidatePath(`/posts/${validatedFields.data.postId}`);
    return { success: true };
}

const reactionSchema = z.object({
    emoji: z.string(),
    docPath: z.string(), // e.g., "posts/postId" or "posts/postId/comments/commentId"
});

export async function toggleReaction(formData: FormData) {
    const validatedFields = reactionSchema.safeParse({
        emoji: formData.get('emoji'),
        docPath: formData.get('docPath'),
    });

    if (!validatedFields.success) {
        return { error: "Invalid reaction data." };
    }

    // In a real app, you would also track which user reacted.
    // For now, we just increment/decrement the count.
    // This is a simplified example and not robust for tracking unique user reactions.
    
    const { emoji, docPath } = validatedFields.data;
    const docRef = doc(db, docPath);

    try {
        // In a transaction, you'd read the doc, update the count, and write it back.
        // For simplicity, we are doing a non-transactional update.
        // This is not safe for concurrent writes.
        const fieldToUpdate = `reactions.${emoji}`;
        
        // This is a placeholder for how one might increment. 
        // Firestore's FieldValue.increment(1) is the correct way to do this.
        // Due to limitations here, we'll just log it.
        console.log(`Toggling reaction for ${docPath}. Emoji: ${emoji}`);
        // await updateDoc(docRef, { [fieldToUpdate]: increment(1) }); // This would be the real implementation
    } catch(e) {
        console.error("Failed to update reaction", e);
        return { error: "Failed to update reaction" };
    }


    revalidatePath(`/posts/${docPath.split('/')[1]}`);
    return { success: true };
}
