import Link from 'next/link';
import { Shield, Twitter, Linkedin, Github, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-card border-t pt-16 pb-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Logo and About */}
          <div className="col-span-1 md:col-span-1 space-y-4">
            <Link href="/" className="flex items-center gap-2 group">
              <Shield className="h-6 w-6 text-primary group-hover:animate-pulse" />
              <span className="text-xl font-headline font-bold">Blog24</span>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Empowering the digital landscape of West Africa through expert insights, 
              innovative technology, and reliable cybersecurity solutions.
            </p>
            <div className="flex items-center gap-4">
              <Twitter className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors cursor-pointer" />
              <Linkedin className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors cursor-pointer" />
              <Github className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors cursor-pointer" />
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Platform</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li><Link href="/categories" className="hover:text-primary transition-colors">Categories</Link></li>
              <li><Link href="/authors" className="hover:text-primary transition-colors">Authors</Link></li>
              <li><Link href="/admin/login" className="hover:text-primary transition-colors">Staff Portal</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-primary transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Cookie Policy</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Contact</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground">contact@cbc.com</span>
              </li>
              <li className="text-muted-foreground">
                Freetown, Sierra Leone<br />
                West Africa
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border/50 text-center">
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} CyberBiz Clinic Ltd. All rights reserved.
            </p>
        </div>
      </div>
    </footer>
  );
}

