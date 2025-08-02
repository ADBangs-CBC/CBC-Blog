import type { Post, Comment } from './types';
import { collection, getDocs, doc, getDoc, query, orderBy, writeBatch } from "firebase/firestore";
import { db } from './firebase';

const samplePosts: Omit<Post, 'id'>[] = [
  {
    title: 'The Rise of AI in Cybersecurity: A Double-Edged Sword',
    content: '<p>Artificial intelligence is rapidly transforming the cybersecurity landscape. On one hand, AI-powered tools can detect threats with unprecedented speed and accuracy. On the other, malicious actors are leveraging AI to create more sophisticated attacks. This post explores the dual impact of AI and what it means for the future of digital defense.</p><h2>The Good</h2><p>AI algorithms can analyze vast amounts of data to identify patterns and anomalies that might indicate a cyberattack. This proactive approach allows organizations to stay one step ahead of threats.</p><h2>The Bad</h2><p>Adversarial AI can be used to craft convincing phishing emails, generate malware that evades detection, and launch automated attacks at a massive scale. The race between defensive and offensive AI is on.</p>',
    author: { name: 'CTSO CyberBiz', avatarUrl: 'https://placehold.co/100x100/f272a2/ffffff?text=CT' },
    category: 'Cybersecurity Insights',
    tags: ['AI', 'Cybersecurity', 'Threat Intelligence'],
    imageUrl: 'https://placehold.co/1200x600/f272a2/ffffff',
    createdAt: new Date('2024-05-10T14:48:00.000Z').toISOString(),
    reactions: { '💡': 15, '👍': 32 },
    commentsCount: 2,
  },
  {
    title: 'Quantum Computing: The Next Frontier in Tech',
    content: '<p>Quantum computing promises to solve problems that are currently intractable for even the most powerful supercomputers. From drug discovery to financial modeling, the potential applications are boundless. This article provides a primer on quantum computing, explaining the basic principles of qubits and superposition, and discusses the latest breakthroughs in the field.</p>',
    author: { name: 'Admin', avatarUrl: 'https://placehold.co/100x100/f2a272/ffffff?text=A' },
    category: 'Tech Trends',
    tags: ['Quantum Computing', 'Innovation', 'Future Tech'],
    imageUrl: 'https://placehold.co/1200x600/f2a272/ffffff',
    createdAt: new Date('2024-05-12T09:00:00.000Z').toISOString(),
    reactions: { '🚀': 25, '❤️': 40 },
    commentsCount: 1,
  },
  {
    title: 'CyberBiz Clinic Ltd. Acquires Innovatech Solutions',
    content: '<p>We are thrilled to announce that CyberBiz Clinic Ltd. has acquired Innovatech Solutions, a leading provider of cloud security solutions. This strategic acquisition will enhance our service offerings and expand our global footprint. We welcome the talented team from Innovatech to the CyberBiz family and look forward to a future of shared success and innovation.</p>',
    author: { name: 'CEO CyberBiz', avatarUrl: 'https://placehold.co/100x100/72f2a2/ffffff?text=CE' },
    category: 'Company News',
    tags: ['Acquisition', 'Business', 'Growth'],
    imageUrl: 'https://placehold.co/1200x600/72f2a2/ffffff',
    createdAt: new Date('2024-05-15T11:20:00.000Z').toISOString(),
    reactions: { '🎉': 50 },
    commentsCount: 0,
  },
  {
    title: 'How to Secure Your Remote Workforce: A Step-by-Step Guide',
    content: '<p>With remote work becoming the new normal, ensuring the security of your distributed team is paramount. This guide provides actionable steps for implementing a robust remote work security policy, including tips on VPN usage, multi-factor authentication, and employee training.</p><h3>Key Steps:</h3><ul><li>Implement MFA everywhere</li><li>Use a business-grade VPN</li><li>Educate your employees on phishing</li><li>Secure home Wi-Fi networks</li></ul>',
    author: { name: 'CTSO CyberBiz', avatarUrl: 'https://placehold.co/100x100/72a2f2/ffffff?text=CT' },
    category: 'How-To Guides',
    tags: ['Remote Work', 'Security', 'MFA', 'VPN'],
    imageUrl: 'https://placehold.co/1200x600/72a2f2/ffffff',
    createdAt: new Date('2024-04-28T16:00:00.000Z').toISOString(),
    reactions: { '👍': 18 },
    commentsCount: 0,
  },
  {
    title: 'Case Study: How We Mitigated a DDoS Attack for a Major E-commerce Platform',
    content: '<p>This case study details our rapid response to a large-scale Distributed Denial of Service (DDoS) attack targeting a major e-commerce client during their peak sales season. Learn about the strategies and technologies we employed to neutralize the threat and restore service with minimal downtime.</p>',
    author: { name: 'Admin', avatarUrl: 'https://placehold.co/100x100/a272f2/ffffff?text=A' },
    category: 'Case Studies',
    tags: ['DDoS', 'Incident Response', 'E-commerce'],
    imageUrl: 'https://placehold.co/1200x600/a272f2/ffffff',
    createdAt: new Date('2024-04-20T13:10:00.000Z').toISOString(),
    reactions: { '🚀': 22, '👍': 30 },
    commentsCount: 0,
  },
   {
    title: 'Introducing ThreatGuard 2.0: Smarter, Faster, Stronger',
    content: '<p>We are excited to launch ThreatGuard 2.0! Our flagship security product now includes an AI-powered analytics engine, enhanced endpoint protection, and a redesigned dashboard for a more intuitive user experience. Discover the new features that make ThreatGuard 2.0 the ultimate cybersecurity solution for your business.</p>',
    author: { name: 'CMO CyberBiz', avatarUrl: 'https://placehold.co/100x100/f27272/ffffff?text=CM' },
    category: 'Product Updates',
    tags: ['Product Launch', 'ThreatGuard', 'Security Software'],
    imageUrl: 'https://placehold.co/1200x600/f27272/ffffff',
    createdAt: new Date('2024-05-01T18:00:00.000Z').toISOString(),
    reactions: { '🎉': 45, '❤️': 10 },
    commentsCount: 0,
  },
  {
    title: 'Community Spotlight: An Interview with a White Hat Hacker',
    content: '<p>In this month\'s Community Spotlight, we sit down with a renowned ethical hacker to discuss their journey into the world of cybersecurity, their most challenging penetration test, and their advice for aspiring security professionals. Get inspired by their story and gain valuable insights into the life of a white hat hacker.</p>',
    author: { name: 'CTSO CyberBiz', avatarUrl: 'https://placehold.co/100x100/e9f272/ffffff?text=CT' },
    category: 'Community Spotlight',
    tags: ['Interview', 'Ethical Hacking', 'Career'],
    imageUrl: 'https://placehold.co/1200x600/e9f272/ffffff',
    createdAt: new Date('2024-04-15T10:00:00.000Z').toISOString(),
    reactions: { '💡': 12, '👍': 28 },
    commentsCount: 0,
  },
];

const sampleComments: Record<string, Omit<Comment, 'id' | 'replies'>[]> = {
    'The Rise of AI in Cybersecurity: A Double-Edged Sword': [
        {
            author: { name: 'John Smith', avatarUrl: 'https://placehold.co/100x100/72b8f2/ffffff?text=JS' },
            text: 'Great overview! The adversarial AI part is particularly concerning.',
            createdAt: new Date('2024-05-10T15:00:00.000Z').toISOString(),
            reactions: { '👍': 5 },
        },
        {
            author: { name: 'Jane Doe', avatarUrl: 'https://placehold.co/100x100/f2b872/ffffff?text=JD' },
            text: 'It really feels like an arms race. How can smaller companies keep up?',
            createdAt: new Date('2024-05-11T10:30:00.000Z').toISOString(),
            reactions: { '💡': 3 },
        }
    ],
    'Quantum Computing: The Next Frontier in Tech': [
         {
            author: { name: 'Charlie Brown', avatarUrl: 'https://placehold.co/100x100/b872f2/ffffff?text=CB' },
            text: 'Mind-bending stuff! When do you think we\'ll see quantum computers in mainstream use?',
            createdAt: new Date('2024-05-12T11:00:00.000Z').toISOString(),
            reactions: { '💡': 7 },
        }
    ]
};


async function seedDatabase() {
    const postsCol = collection(db, 'posts');
    const q = query(postsCol);
    const querySnapshot = await getDocs(q);
    
    // If posts already exist, don't seed.
    if (!querySnapshot.empty) {
        console.log("Database already contains posts. Skipping seed.");
        return;
    }

    console.log("No posts found, seeding database...");
    const batch = writeBatch(db);

    for (const postData of samplePosts) {
        const postRef = doc(postsCol);
        batch.set(postRef, postData);
        
        const commentsForPost = sampleComments[postData.title];
        if (commentsForPost) {
            const commentsCol = collection(postRef, 'comments');
            for (const commentData of commentsForPost) {
                const commentRef = doc(commentsCol);
                const newComment: Comment = {
                    ...commentData,
                    id: commentRef.id,
                    replies: []
                }
                batch.set(commentRef, newComment);
            }
        }
    }
    
    await batch.commit();
    console.log("Database seeded successfully.");
}

async function getPosts(): Promise<Post[]> {
    await seedDatabase();
    const postsCol = collection(db, 'posts');
    let postSnapshot = await getDocs(query(postsCol, orderBy("createdAt", "desc")));
    
    // Sometimes after seeding, the first query is empty. This is a workaround.
    if (postSnapshot.empty) {
        console.log("Initial fetch empty, retrying...");
        await new Promise(resolve => setTimeout(resolve, 1000)); // wait 1s
        postSnapshot = await getDocs(query(postsCol, orderBy("createdAt", "desc")));
    }
    
    const postList = postSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
    return postList;
}

async function getPost(id: string): Promise<Post | undefined> {
    const postRef = doc(db, 'posts', id);
    const postSnap = await getDoc(postRef);

    if (!postSnap.exists()) {
        return undefined;
    }

    return { id: postSnap.id, ...postSnap.data() } as Post;
}

async function getComments(postId: string): Promise<Comment[]> {
    const commentsCol = collection(db, `posts/${postId}/comments`);
    const q = query(commentsCol, orderBy("createdAt", "asc"));
    const commentSnapshot = await getDocs(q);
    const commentList = commentSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comment));
    return commentList;
};

export { getPosts, getPost, getComments };
