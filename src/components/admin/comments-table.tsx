'use client';

import { format } from 'date-fns';
import { MoreHorizontal, Trash2 } from 'lucide-react';
import type { Comment } from '@/lib/types';
import Link from 'next/link';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
    AlertDialog, 
    AlertDialogAction, 
    AlertDialogCancel, 
    AlertDialogContent, 
    AlertDialogDescription, 
    AlertDialogFooter, 
    AlertDialogHeader, 
    AlertDialogTitle, 
    AlertDialogTrigger 
} from '../ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { deleteComment } from '@/lib/actions';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Card, CardContent } from '../ui/card';

interface CommentRow extends Comment {
    postId: string;
    postTitle: string;
    parentId?: string;
}

interface CommentsTableProps {
    comments: CommentRow[];
}

export function CommentsTable({ comments }: CommentsTableProps) {
    const { toast } = useToast();

    const handleDelete = async (comment: CommentRow) => {
        const formData = new FormData();
        formData.append('commentId', comment.id);
        formData.append('postId', comment.postId);
        if (comment.parentId) {
            formData.append('parentId', comment.parentId);
        }

        const result = await deleteComment(formData);

        if (result.success) {
            toast({
                title: "Comment Deleted",
                description: "The comment has been successfully deleted.",
            });
        } else {
            toast({
                title: "Error",
                description: result.error,
                variant: 'destructive',
            })
        }
    };

  return (
    <>
      {/* Desktop View */}
      <div className="rounded-lg border hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Author</TableHead>
              <TableHead>Comment</TableHead>
              <TableHead>In Response To</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {comments.map((comment) => (
              <TableRow key={comment.id}>
                <TableCell>
                    <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={comment.author.avatarUrl} alt={comment.author.name} />
                            <AvatarFallback>{comment.author.name.substring(0,2)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{comment.author.name}</span>
                    </div>
                </TableCell>
                <TableCell>
                    <p className="max-w-xs truncate">{comment.text}</p>
                    {comment.parentId && <span className="text-xs text-muted-foreground">(reply)</span>}
                </TableCell>
                <TableCell>
                    <Link href={`/posts/${comment.postId}`} className="hover:underline text-primary">
                        {comment.postTitle}
                    </Link>
                </TableCell>
                <TableCell>{format(new Date(comment.createdAt), 'MMM d, yyyy')}</TableCell>
                <TableCell className="text-right">
                  <AlertDialog>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <AlertDialogTrigger asChild>
                            <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10">
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                        </AlertDialogTrigger>
                      </DropdownMenuContent>
                    </DropdownMenu>
                     <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the comment.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(comment)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                Delete
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile View */}
       <div className="grid gap-4 md:hidden">
            {comments.map((comment) => (
                 <Card key={comment.id}>
                    <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                             <div className="flex items-center gap-3 mb-2">
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={comment.author.avatarUrl} alt={comment.author.name} />
                                    <AvatarFallback>{comment.author.name.substring(0,2)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-semibold">{comment.author.name}</p>
                                    <p className="text-xs text-muted-foreground">{format(new Date(comment.createdAt), 'MMM d, yyyy')}</p>
                                </div>
                            </div>
                            <AlertDialog>
                                <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                    <span className="sr-only">Open menu</span>
                                    <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <AlertDialogTrigger asChild>
                                        <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10">
                                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                                        </DropdownMenuItem>
                                    </AlertDialogTrigger>
                                </DropdownMenuContent>
                                </DropdownMenu>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete this comment.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDelete(comment)} className="bg-destructive hover:bg-destructive/90">
                                            Delete
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                        <p className="text-sm my-2">{comment.text}</p>
                        <div className="text-xs text-muted-foreground">
                            Replying to: <Link href={`/posts/${comment.postId}`} className="text-primary hover:underline">{comment.postTitle}</Link>
                        </div>
                    </CardContent>
                 </Card>
            ))}
      </div>
    </>
  );
}
