'use client';

import { useTransition, useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Sparkles, Loader2, X } from 'lucide-react';

import { suggestTags, createPost, updatePost } from '@/lib/actions';
import { CATEGORIES, type Post } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const postFormSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters.'),
  content: z.string().min(50, 'Content must be at least 50 characters.'),
  category: z.string({ required_error: 'Please select a category.' }),
  imageUrl: z.string().url('Please enter a valid URL.').optional().or(z.literal('')),
});

type PostFormValues = z.infer<typeof postFormSchema>;

interface PostFormProps {
  post?: Post;
}

export function PostForm({ post }: PostFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [tags, setTags] = useState<string[]>(post?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isAiPending, startAiTransition] = useTransition();
  const [aiState, suggestTagsAction] = useActionState(suggestTags, { tags: [] });
  
  const form = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: {
      title: post?.title || '',
      content: post?.content || '',
      category: post?.category || '',
      imageUrl: post?.imageUrl || '',
    },
  });

  useEffect(() => {
    if (aiState.tags && aiState.tags.length > 0) {
      setTags(prev => [...new Set([...prev, ...aiState.tags])]);
    }
  }, [aiState.tags]);
  
  useEffect(() => {
    if (aiState.error) {
       toast({
        title: 'AI Suggestion Error',
        description: 'Could not generate tags. Please try again.',
        variant: 'destructive',
      });
    }
  }, [aiState.error, toast]);

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const newTag = tagInput.trim();
      if (newTag && !tags.includes(newTag)) {
        setTags([...tags, newTag]);
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };
  
  async function onSubmit(data: PostFormValues) {
    setIsSubmitting(true);
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      // Zod transforms empty optional strings to "", so we check for that
      if (value !== undefined && value !== null && value !== '') {
        formData.append(key, value as string);
      }
    });
    formData.append('tags', tags.join(','));

    try {
      const result = post ? await updatePost(post.id, formData) : await createPost(formData);
      
      if (result?.success) {
        toast({
          title: post ? 'Post Updated!' : 'Post Created!',
          description: `Your post "${data.title}" has been saved.`,
        });
        router.push('/admin/posts');
        router.refresh(); // reloads the page with new data
      } else {
          toast({
              title: 'Error',
              description: result.error as string || 'Something went wrong. Please try again.',
              variant: 'destructive',
          });
      }
    } catch (error) {
        console.error("Form submission error:", error);
        toast({
            title: 'Error',
            description: 'An unexpected error occurred.',
            variant: 'destructive',
        });
    } finally {
        setIsSubmitting(false);
    }
  }

  const handleSuggestTags = () => {
    startAiTransition(() => {
        const formData = new FormData();
        formData.append('content', form.getValues('content'));
        suggestTagsAction(formData);
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">{post ? 'Edit Post' : 'Create New Post'}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter post title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Content</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Write your blog post here..." rows={15} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end">
                <Button 
                    type="button" 
                    variant="outline"
                    size="sm"
                    onClick={handleSuggestTags}
                    disabled={isAiPending}
                >
                    {isAiPending ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <Sparkles className="mr-2 h-4 w-4" />
                    )}
                    Suggest Tags with AI
                </Button>
            </div>
             <FormItem>
                <FormLabel>Tags</FormLabel>
                <div className="flex flex-wrap gap-2 p-2 border rounded-md min-h-[40px]">
                    {tags.map(tag => (
                        <div key={tag} className="flex items-center gap-1 bg-secondary text-secondary-foreground rounded-md px-2 py-1 text-sm">
                            {tag}
                            <button type="button" onClick={() => removeTag(tag)} className="rounded-full hover:bg-muted">
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    ))}
                    <FormControl>
                        <input 
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={handleTagKeyDown}
                            placeholder={tags.length === 0 ? "Add tags (press Enter)" : ""}
                            className="bg-transparent outline-none flex-1 min-w-[100px]"
                        />
                    </FormControl>
                </div>
            </FormItem>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CATEGORIES.map(cat => (
                            <SelectItem key={cat.name} value={cat.name}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="imageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Header Image URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://example.com/image.png" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>

            <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => router.push('/admin/posts')}>
                    Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isSubmitting ? 'Saving...' : 'Save Post'}
                </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
