'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { fetchApi, fetchApiFormData } from './api';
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
        const { authorName, ...rest } = validatedFields.data;
        const postData = {
            ...rest,
            author: {
                name: authorName,
                avatarUrl: `https://placehold.co/100x100/E9EEF2/333?text=${authorName.substring(0,2).toUpperCase()}`
            }
        };

        const apiFormData = new FormData();
        apiFormData.append('data', JSON.stringify(postData));
        if (validatedFields.data.imageFile) {
            apiFormData.append('imageFile', validatedFields.data.imageFile);
        }

        await fetchApiFormData('/posts', apiFormData);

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
        const { authorName, ...rest } = validatedFields.data;
        const postData = {
            ...rest,
            author: {
                name: authorName,
                avatarUrl: `https://placehold.co/100x100/E9EEF2/333?text=${authorName.substring(0,2).toUpperCase()}`
            }
        };

        const apiFormData = new FormData();
        apiFormData.append('data', JSON.stringify(postData));
        if (validatedFields.data.imageFile) {
            apiFormData.append('imageFile', validatedFields.data.imageFile);
        }

        await fetchApiFormData(`/posts/${id}`, apiFormData, 'PATCH');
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
        await fetchApi(`/posts/${id}`, { method: 'DELETE' });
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
        
        await fetchApi(`/posts/${postId}/comments`, {
            method: 'POST',
            body: JSON.stringify({
                text,
                parentId,
                author: {
                    name: 'Guest User',
                    avatarUrl: 'https://placehold.co/100x100/72b8f2/ffffff?text=G'
                }
            })
        });

    } catch (error) {
        console.error("Error adding comment:", error);
        return { success: false, error: "Failed to add comment." };
    }

    revalidatePath(`/posts/${validatedFields.data.postId}`);
    return { success: true };
}

export async function toggleReaction(formData: FormData) {
    const emoji = formData.get('emoji');
    const docPath = formData.get('docPath');

    if (!emoji || !docPath) {
        return { success: false, error: "Invalid reaction data." };
    }
    
    try {
        await fetchApi('/posts/reactions', {
            method: 'POST',
            body: JSON.stringify({ emoji, docPath })
        });
    } catch(e) {
        console.error("Failed to update reaction", e);
        return { success: false, error: "Failed to update reaction" };
    }

    const pathParts = (docPath as string).split('/');
    if (pathParts.length >= 2) {
      revalidatePath(`/posts/${pathParts[1]}`);
    }
    
    return { success: true };
}

export async function deleteComment(formData: FormData) {
    const commentId = formData.get('commentId');
    const postId = formData.get('postId');

    if (!commentId || !postId) {
        return { success: false, error: "Invalid comment data." };
    }

    try {
        // Note: Express backend needs a delete comment route if we want to be thorough.
        // For now, let's assume we might need to add it or use a generic delete.
        // I'll add a specific comment delete route in postRoutes.ts next.
        await fetchApi(`/posts/${postId}/comments/${commentId}`, { method: 'DELETE' });
    } catch (error) {
        console.error("Error deleting comment:", error);
        return { success: false, error: "Failed to delete comment." };
    }

    revalidatePath(`/admin/comments`);
    revalidatePath(`/posts/${postId}`);
    return { success: true };
}