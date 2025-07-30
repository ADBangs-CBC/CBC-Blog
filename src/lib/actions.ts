'use server';

import { z } from 'zod';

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
});


export async function createPost(formData: FormData) {
    const rawFormData = Object.fromEntries(formData.entries());
    const validatedFields = postSchema.safeParse(rawFormData);

    if (!validatedFields.success) {
        return {
            error: validatedFields.error.flatten().fieldErrors,
        };
    }

    await sleep(1000);
    console.log("Creating post:", validatedFields.data);

    // This would redirect to the new post or the posts list
    // redirect('/admin/posts');
    return { success: true };
}

export async function updatePost(id: string, formData: FormData) {
    const rawFormData = Object.fromEntries(formData.entries());
    const validatedFields = postSchema.safeParse(rawFormData);

    if (!validatedFields.success) {
        return {
            error: validatedFields.error.flatten().fieldErrors,
        };
    }
    
    await sleep(1000);
    console.log(`Updating post ${id}:`, validatedFields.data);
    
    // redirect(`/admin/posts`);
    return { success: true };
}

export async function deletePost(id: string) {
    await sleep(500);
    console.log(`Deleting post ${id}`);
    
    // revalidatePath('/admin/posts');
    return { success: true };
}
