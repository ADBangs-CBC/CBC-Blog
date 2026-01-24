import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import Post from './models/Post';
import User from './models/User';
import Comment from './models/Comment';

dotenv.config();

async function seedDatabase() {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cbc-blog';
    
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Post.deleteMany({});
    await User.deleteMany({});
    await Comment.deleteMany({});
    console.log('Cleared existing data');

    // Create Users
    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('password123', salt); // Default password for all
    const adminPassword = await bcrypt.hash('admin123', salt);
    const editorPassword = await bcrypt.hash('editor123', salt);
    const moderatorPassword = await bcrypt.hash('moderator123', salt);
    const userPassword = await bcrypt.hash('user123', salt);


    const users = await User.insertMany([
      {
        name: 'Main Admin',
        email: 'admin-portal@cbc.com',
        password: adminPassword,
        role: 'admin',
        isApproved: true,
        avatarUrl: 'https://placehold.co/100x100/111111/ffffff?text=MA'
      },
      {
        name: 'Main Moderator',
        email: 'mod001@cbc.com',
        password: await bcrypt.hash('mod001', 10),
        role: 'moderator',
        isApproved: true,
        isEmailVerified: true,
        avatarUrl: 'https://placehold.co/100x100/f59e0b/ffffff?text=MO',
        permissions: ['comments:moderate']
      },
      {
        name: 'Editor User',
        email: 'editor@cbc.com',
        password: editorPassword,
        role: 'editor',
        isApproved: true,
        avatarUrl: 'https://placehold.co/100x100/444444/ffffff?text=ED'
      },
      {
        name: 'Moderator User',
        email: 'moderator@cbc.com',
        password: moderatorPassword,
        role: 'moderator',
        isApproved: true,
        avatarUrl: 'https://placehold.co/100x100/555555/ffffff?text=MO'
      },
      {
        name: 'Test End User',
        email: 'user@test.com',
        password: userPassword,
        role: 'user',
        isApproved: true,
        avatarUrl: 'https://placehold.co/100x100/666666/ffffff?text=US'
      },
      {
          name: 'CTSO CyberBiz',
          email: 'ctso@cbc.com',
          password: password,
          role: 'editor',
          isApproved: true,
          avatarUrl: 'https://placehold.co/100x100/f272a2/ffffff?text=CT'
      },
      {
          name: 'CEO CyberBiz',
          email: 'ceo@cbc.com',
          password: password,
          role: 'admin', // CEO is admin
          isApproved: true,
          avatarUrl: 'https://placehold.co/100x100/72f2a2/ffffff?text=CE'
      },
      {
          name: 'CMO CyberBiz',
          email: 'cmo@cbc.com',
          password: password,
          role: 'editor',
          isApproved: true,
          avatarUrl: 'https://placehold.co/100x100/f27272/ffffff?text=CM'
      }
    ]);

    console.log('Users created');

    const admin = users.find(u => u.email === 'admin-portal@cbc.com')!;
    const testUser = users.find(u => u.email === 'user@test.com')!;
    const ctso = users.find(u => u.email === 'ctso@cbc.com')!;
    const ceo = users.find(u => u.email === 'ceo@cbc.com')!;
    const cmo = users.find(u => u.email === 'cmo@cbc.com')!;

    const samplePosts = [
        {
          title: 'The Rise of AI in Cybersecurity: A Double-Edged Sword',
          content: '<p>Artificial intelligence is rapidly transforming the cybersecurity landscape, offering both powerful defensive tools and sophisticated attack vectors. As organizations increasingly adopt AI-driven security solutions, they must also prepare for AI-powered threats that can adapt and evolve in real-time.</p><p>This comprehensive analysis explores how machine learning algorithms are revolutionizing threat detection, predictive analytics, and automated incident response. We examine real-world case studies where AI has successfully prevented breaches, as well as emerging concerns about adversarial AI attacks that could bypass traditional security measures.</p><p>The future of cybersecurity lies in finding the right balance between human expertise and artificial intelligence, creating a symbiotic relationship that enhances our defensive capabilities while maintaining critical human oversight and ethical considerations.</p>',
          author: { userId: ctso._id, name: ctso.name, avatarUrl: ctso.avatarUrl },
          category: 'Cybersecurity Insights',
          tags: ['AI', 'Cybersecurity', 'Threat Intelligence'],
          imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&h=600&fit=crop',
          createdAt: new Date('2024-05-10T14:48:00.000Z').toISOString(),
          reactions: new Map([['💡', 15], ['👍', 32]]),
          commentsCount: 2,
        },
        {
          title: 'Quantum Computing: The Next Frontier in Tech',
          content: '<p>Quantum computing promises to solve problems that would take traditional computers millions of years to complete. This revolutionary technology leverages quantum mechanical phenomena like superposition and entanglement to process information in fundamentally new ways.</p><p>From pharmaceuticals to cryptography, from climate modeling to financial optimization, quantum computing has the potential to transform entire industries. However, significant technical challenges remain, including maintaining quantum coherence and scaling up quantum systems.</p><p>We explore the current state of quantum computing, major breakthroughs from leading tech companies, and practical applications that are already emerging. The quantum revolution may be closer than you think.</p>',
          author: { userId: admin._id, name: admin.name, avatarUrl: admin.avatarUrl },
          category: 'Tech Trends',
          tags: ['Quantum Computing', 'Innovation', 'Future Tech'],
          imageUrl: 'https://images.unsplash.com/photo-1635070041078-321e8262b5b5?w=1200&h=600&fit=crop',
          createdAt: new Date('2024-05-12T09:00:00.000Z').toISOString(),
          reactions: new Map([['🚀', 25], ['❤️', 40]]),
          commentsCount: 0,
        },
        {
          title: 'CyberBiz Clinic Ltd. Acquires Innovatech Solutions',
          content: '<p>We are thrilled to announce that CyberBiz Clinic Ltd. has successfully acquired Innovatech Solutions, a leading provider of cloud-based enterprise solutions. This strategic acquisition strengthens our position in the digital transformation market and expands our service offerings across West Africa.</p><p>The integration brings together CyberBiz Clinic\'s expertise in cybersecurity and AI with Innovatech\'s proven cloud infrastructure and enterprise resource planning solutions. Our clients will benefit from a comprehensive suite of services that drive operational efficiency and digital innovation.</p><p>This marks another milestone in our mission to empower businesses across Africa with cutting-edge technology solutions that drive measurable growth and sustainable development.</p>',
          author: { userId: ceo._id, name: ceo.name, avatarUrl: ceo.avatarUrl },
          category: 'Company News',
          tags: ['Acquisition', 'Business', 'Growth'],
          imageUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1200&h=600&fit=crop',
          createdAt: new Date('2024-05-15T11:20:00.000Z').toISOString(),
          reactions: new Map([['🎉', 50]]),
          commentsCount: 8,
        },
        {
          title: 'Building Resilient Infrastructure: Lessons from Sierra Leone',
          content: '<p>In challenging environments with limited resources, building resilient digital infrastructure requires creativity, adaptability, and deep understanding of local contexts. Our experience in Sierra Leone has taught us valuable lessons about creating technology solutions that work in real-world conditions.</p><p>From offline-first mobile applications to solar-powered data centers, we\'ve developed innovative approaches to overcome infrastructure challenges. This article shares practical insights about designing systems that remain functional during power outages, internet disruptions, and other common obstacles.</p><p>These lessons are applicable not just in developing regions, but anywhere where reliability and resilience are paramount. Learn how constraint-driven innovation can lead to more robust and sustainable technology solutions.</p>',
          author: { userId: cmo._id, name: cmo.name, avatarUrl: cmo.avatarUrl },
          category: 'Digital Transformation',
          tags: ['Infrastructure', 'Resilience', 'Innovation'],
          imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&h=600&fit=crop',
          createdAt: new Date('2024-05-18T16:30:00.000Z').toISOString(),
          reactions: new Map([['💪', 28], ['🌍', 35]]),
          commentsCount: 5,
        },
        {
          title: 'The Future of E-Commerce in African Markets',
          content: '<p>E-commerce is revolutionizing how African businesses reach customers and how consumers access products and services. With mobile penetration soaring and digital payments becoming mainstream, the continent is experiencing unprecedented growth in online retail.</p><p>However, success in African e-commerce requires understanding unique local dynamics, from mobile-first strategies to logistics innovations that navigate infrastructure challenges. We analyze successful platforms that are thriving in diverse markets from Nigeria to Kenya to South Africa.</p><p>This comprehensive guide covers emerging trends, payment innovations, cross-border trade opportunities, and practical strategies for businesses looking to tap into Africa\'s growing digital consumer base.</p>',
          author: { userId: ctso._id, name: ctso.name, avatarUrl: ctso.avatarUrl },
          category: 'Business Insights',
          tags: ['E-Commerce', 'Africa', 'Digital Economy'],
          imageUrl: 'https://images.unsplash.com/photo-1557821552-17105176677c?w=1200&h=600&fit=crop',
          createdAt: new Date('2024-05-20T10:15:00.000Z').toISOString(),
          reactions: new Map([['🛒', 45], ['📱', 22]]),
          commentsCount: 12,
        },
        {
          title: 'Machine Learning in Healthcare: Transforming Patient Care',
          content: '<p>Machine learning is revolutionizing healthcare delivery, from diagnostic accuracy to treatment personalization. In Sierra Leone and across Africa, AI-powered solutions are helping overcome healthcare challenges including staff shortages, limited resources, and geographic barriers to access.</p><p>We explore real-world implementations of ML in medical imaging, predictive analytics for disease outbreaks, and personalized treatment plans. These technologies are not just improving outcomes—they\'re saving lives by enabling earlier detection and more efficient care delivery.</p><p>However, implementing AI in healthcare requires careful consideration of ethics, data privacy, and the need for human oversight. This article examines both the tremendous potential and important responsibilities of bringing machine learning into patient care.</p>',
          author: { userId: admin._id, name: admin.name, avatarUrl: admin.avatarUrl },
          category: 'Healthcare Tech',
          tags: ['Machine Learning', 'Healthcare', 'AI in Medicine'],
          imageUrl: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1200&h=600&fit=crop',
          createdAt: new Date('2024-05-22T13:45:00.000Z').toISOString(),
          reactions: new Map([['🏥', 38], ['🤖', 29]]),
          commentsCount: 7,
        },
        {
          title: 'Cloud Migration Strategies for Small Businesses',
          content: '<p>Cloud migration offers tremendous benefits for small businesses, from cost savings to enhanced scalability and security. However, the migration process can be complex and risky without proper planning and execution.</p><p>This guide provides a comprehensive framework for small businesses planning their cloud journey. We cover assessment methodologies, choosing the right cloud provider, migration strategies, and post-migration optimization. Learn from real-world examples of successful migrations and common pitfalls to avoid.</p><p>Whether you\'re considering public cloud, private cloud, or hybrid solutions, this article will help you make informed decisions that align with your business goals and technical requirements.</p>',
          author: { userId: cmo._id, name: cmo.name, avatarUrl: cmo.avatarUrl },
          category: 'Cloud Computing',
          tags: ['Cloud Migration', 'Small Business', 'Strategy'],
          imageUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1200&h=600&fit=crop',
          createdAt: new Date('2024-05-25T09:30:00.000Z').toISOString(),
          reactions: new Map([['☁️', 33], ['📈', 18]]),
          commentsCount: 4,
        },
        {
          title: 'Cybersecurity Best Practices for Remote Teams',
          content: '<p>The shift to remote work has created new cybersecurity challenges as organizations must secure distributed networks and devices outside traditional perimeter defenses. Protecting sensitive data and systems requires updated strategies and tools designed for this new reality.</p><p>We cover essential security practices for remote teams, including zero-trust architecture, secure access management, endpoint protection, and employee training programs. Learn how to maintain security without compromising productivity or user experience.</p><p>This practical guide includes specific recommendations for tools, policies, and monitoring strategies that help organizations adapt their security posture to the realities of distributed work environments.</p>',
          author: { userId: ctso._id, name: ctso.name, avatarUrl: ctso.avatarUrl },
          category: 'Cybersecurity Insights',
          tags: ['Remote Work', 'Security', 'Best Practices'],
          imageUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&h=600&fit=crop',
          createdAt: new Date('2024-05-28T14:20:00.000Z').toISOString(),
          reactions: new Map([['🔒', 42], ['💼', 15]]),
          commentsCount: 9,
        },
        {
          title: 'Introducing ThreatGuard 2.0: Smarter, Faster, Stronger',
          content: '<p>We are excited to launch ThreatGuard 2.0! Our flagship cybersecurity platform has been completely redesigned to meet the evolving challenges of modern digital threats. This major release brings significant improvements in threat detection, response time, and user experience.</p><p>New features include AI-powered anomaly detection that learns your network patterns, automated incident response that can neutralize threats in seconds, and a redesigned dashboard that provides unprecedented visibility into your security posture. We\'ve also enhanced our mobile app to give you security control on the go.</p><p>ThreatGuard 2.0 represents our commitment to staying ahead of cybercriminals while making enterprise-grade security accessible to businesses of all sizes. Early adopters are already reporting 40% faster threat detection and 60% reduction in false positives.</p>',
          author: { userId: cmo._id, name: cmo.name, avatarUrl: cmo.avatarUrl },
          category: 'Product Updates',
          tags: ['Product Launch', 'ThreatGuard', 'Cybersecurity'],
          imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc51?w=1200&h=600&fit=crop',
          createdAt: new Date('2024-05-01T18:00:00.000Z').toISOString(),
          reactions: new Map([['🚀', 65], ['🔒', 48]]),
          commentsCount: 15,
        }
    ];

    const posts = await Post.insertMany(samplePosts);
    console.log('Sample posts inserted successfully');

    // Create Comments
    const commentData = [
      {
        postId: posts[0]._id,
        author: { userId: testUser._id, name: testUser.name, avatarUrl: testUser.avatarUrl },
        text: 'This is a very insightful article about AI in cybersecurity. Thanks for sharing!',
        reactions: new Map([['👍', 5]]),
      },
      {
        postId: posts[0]._id,
        author: { userId: admin._id, name: admin.name, avatarUrl: admin.avatarUrl },
        text: 'Great point about the symbiotic relationship between humans and AI.',
        reactions: new Map([['💡', 2]]),
      },
      {
        postId: posts[2]._id,
        author: { userId: ctso._id, name: ctso.name, avatarUrl: ctso.avatarUrl },
        text: 'Congratulations on the acquisition! This is a major move for CBC.',
        reactions: new Map([['🎉', 10]]),
      },
    ];

    await Comment.insertMany(commentData);
    console.log('Sample comments inserted successfully');

    await mongoose.disconnect();
    console.log('Database seeding completed');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
