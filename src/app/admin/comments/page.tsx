
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminCommentsPage() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Comments Management</CardTitle>
                <CardDescription>
                    This feature is coming soon. Here you will be able to manage all comments on your blog posts.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-center py-16">
                    <p className="text-muted-foreground">Stay tuned for updates!</p>
                </div>
            </CardContent>
        </Card>
    );
}
