import type { Post, Comment, User, Category } from './types';

const users: { [key: string]: User } = {
  jane: { name: 'Jane Doe', avatarUrl: 'https://placehold.co/100x100/E9EEF2/333?text=JD' },
  john: { name: 'John Smith', avatarUrl: 'https://placehold.co/100x100/E9EEF2/333?text=JS' },
  alex: { name: 'Alex Ray', avatarUrl: 'https://placehold.co/100x100/E9EEF2/333?text=AR' },
};

const comments: Comment[] = [
  {
    id: 'comment-1',
    author: users.john,
    text: 'Great overview! This is crucial for businesses to understand in today\'s digital landscape.',
    createdAt: '2024-05-20T10:00:00Z',
    reactions: { '👍': 15, '💡': 3 },
    replies: [
      {
        id: 'reply-1',
        author: users.jane,
        text: 'Agreed! Especially the part about multi-factor authentication. It\'s a simple step that makes a huge difference.',
        createdAt: '2024-05-20T11:30:00Z',
        reactions: { '👍': 7 },
      },
    ],
  },
  {
    id: 'comment-2',
    author: users.alex,
    text: 'Thanks for sharing. Could you do a follow-up on specific tools for small businesses?',
    createdAt: '2024-05-21T09:00:00Z',
    reactions: { '🤔': 5 },
  },
];

export const posts: Post[] = [
  {
    id: '1',
    title: 'The Essential Guide to Small Business Cybersecurity',
    content: `
In an era where digital presence is not just an option but a necessity, small businesses are increasingly becoming targets for cyber attacks. While large corporations have robust security infrastructures, small and medium-sized enterprises (SMEs) often lack the resources to implement comprehensive cybersecurity measures. This guide provides actionable steps that any small business can take to fortify its defenses.

<h2>Why Small Businesses Are a Target</h2>

Hackers often perceive small businesses as easy targets due to their limited security budgets and expertise. A successful attack can lead to data breaches, financial loss, and reputational damage that can be difficult to recover from.

<h2>Key Security Measures</h2>

<ol>
  <li><strong>Employee Training</strong>: Your staff is your first line of defense. Regular training on recognizing phishing scams, using strong passwords, and secure data handling is paramount.</li>
  <li><strong>Multi-Factor Authentication (MFA)</strong>: Implementing MFA adds a critical layer of security to all your accounts, from email to financial software.</li>
  <li><strong>Regular Backups</strong>: Ensure you have a reliable backup system for all critical data. This can be a lifesaver in the event of a ransomware attack.</li>
  <li><strong>Secure Your Network</strong>: Use a firewall, secure your Wi-Fi network with a strong password, and consider using a VPN for remote access.</li>
  <li><strong>Keep Software Updated</strong>: Regularly update all software, including operating systems, applications, and antivirus programs, to patch security vulnerabilities.</li>
</ol>

By taking these proactive steps, small businesses can significantly reduce their risk of falling victim to cybercrime.
    `,
    author: users.jane,
    category: 'Cybersecurity Insights',
    tags: ['cybersecurity', 'sme', 'data protection', 'mfa'],
    imageUrl: 'https://placehold.co/1200x630/3498db/ffffff',
    createdAt: '2024-05-20T09:00:00Z',
    reactions: { '👍': 42, '❤️': 18, '💡': 25 },
    commentsCount: 2,
  },
  {
    id: '2',
    title: 'Decoding AI: How Machine Learning is Transforming Tech',
    content: `
Artificial Intelligence (AI) and Machine Learning (ML) are no longer buzzwords from science fiction; they are integral components of modern technology. From personalized recommendations on streaming services to advanced medical diagnostics, ML is reshaping industries.

<h2>What is Machine Learning?</h2>
At its core, Machine Learning is a subset of AI that involves training algorithms on large datasets to recognize patterns and make predictions. Instead of being explicitly programmed, the system 'learns' from data.

<h2>Real-World Applications</h2>
<ul>
  <li><strong>E-commerce</strong>: ML algorithms analyze browsing history and purchase data to recommend products.</li>
  <li><strong>Healthcare</strong>: ML models can predict diseases, analyze medical images, and personalize treatment plans.</li>
  <li><strong>Finance</strong>: Algorithmic trading, fraud detection, and credit scoring are all powered by ML.</li>
</ul>

As we move forward, the synergy between human intelligence and machine learning will continue to unlock new possibilities and drive innovation across all sectors.
    `,
    author: users.john,
    category: 'Tech Trends',
    tags: ['ai', 'machine learning', 'innovation', 'big data'],
    imageUrl: 'https://placehold.co/1200x630/72b8f2/ffffff',
    createdAt: '2024-05-18T14:30:00Z',
    reactions: { '👍': 58, '🚀': 32 },
    commentsCount: 0,
  },
  {
    id: '3',
    title: 'CyberBiz Clinic Launches New Community Outreach Program',
    content: `
We are thrilled to announce the launch of the CyberBiz Clinic Community Outreach Program! Our mission has always been to empower businesses through technology and security, and this program takes our commitment a step further.

<h2>Our Goals</h2>
<ul>
  <li><strong>Free Workshops</strong>: We will be hosting free monthly workshops for local small businesses on topics ranging from digital marketing to cybersecurity basics.</li>
  <li><strong>Mentorship</strong>: Our team of experts will provide one-on-one mentorship to aspiring entrepreneurs in the tech space.</li>
  <li><strong>Partnerships</strong>: We are partnering with local educational institutions to provide resources and internship opportunities for students.</li>
</ul>

This initiative is our way of giving back to the community that has supported us. We believe that by sharing our knowledge and resources, we can foster a more vibrant and secure digital ecosystem for everyone. Stay tuned for our first workshop announcement next week!
    `,
    author: users.jane,
    category: 'Company News',
    tags: ['community', 'outreach', 'sme', 'workshops'],
    imageUrl: 'https://placehold.co/1200x630/3498db/e9eef2',
    createdAt: '2024-05-15T11:00:00Z',
    reactions: { '❤️': 102, '🎉': 67 },
    commentsCount: 0,
  },
];

export const getPost = (id: string): Post | undefined => posts.find(p => p.id === id);
export const getComments = (postId: string): Comment[] => {
    if (postId === '1') {
        return comments;
    }
    return [];
};
