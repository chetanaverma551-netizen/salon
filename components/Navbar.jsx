'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Scissors, Menu, X, LogOut, User, LayoutDashboard } from 'lucide-react';
import useAuthStore from '@/store/authStore';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <Scissors className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-primary">SalonHub</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <Link href="/" className="text-foreground hover:text-primary transition">
              Home
            </Link>
            <Link href="/salons" className="text-foreground hover:text-primary transition">
              Browse Salons
            </Link>
            
            {isAuthenticated ? (
              <>
                {user?.role === 'user' && (
                  <Link href="/user/bookings" className="text-foreground hover:text-primary transition">
                    My Bookings
                  </Link>
                )}
                {user?.role === 'salon_admin' && (
                  <Link href="/salon/dashboard" className="text-foreground hover:text-primary transition">
                    <LayoutDashboard className="inline h-4 w-4 mr-1" />
                    Dashboard
                  </Link>
                )}
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-muted-foreground">
                    <User className="inline h-4 w-4 mr-1" />
                    {user?.name}
                  </span>
                  <Button onClick={handleLogout} variant="outline" size="sm">
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="outline">Login</Button>
                </Link>
                <Link href="/auth/register">
                  <Button>Sign Up</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden pb-4">
            <div className="flex flex-col space-y-3">
              <Link href="/" className="text-foreground hover:text-primary transition">
                Home
              </Link>
              <Link href="/salons" className="text-foreground hover:text-primary transition">
                Browse Salons
              </Link>
              
              {isAuthenticated ? (
                <>
                  {user?.role === 'user' && (
                    <Link href="/user/bookings" className="text-foreground hover:text-primary transition">
                      My Bookings
                    </Link>
                  )}
                  {user?.role === 'salon_admin' && (
                    <Link href="/salon/dashboard" className="text-foreground hover:text-primary transition">
                      Dashboard
                    </Link>
                  )}
                  <div className="flex flex-col space-y-2">
                    <span className="text-sm text-muted-foreground">Welcome, {user?.name}</span>
                    <Button onClick={handleLogout} variant="outline" size="sm">
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <Link href="/auth/login">
                    <Button variant="outline" className="w-full">Login</Button>
                  </Link>
                  <Link href="/auth/register">
                    <Button className="w-full">Sign Up</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
