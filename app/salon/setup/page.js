'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Building } from 'lucide-react';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import useAuthStore from '@/store/authStore';

const SALON_IMAGES = [
  'https://images.unsplash.com/photo-1600948836101-f9ffda59d250',
  'https://images.unsplash.com/photo-1634449571010-02389ed0f9b0',
  'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f',
  'https://images.pexels.com/photos/705255/pexels-photo-705255.jpeg',
];

const SalonSetupPage = () => {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: '',
    address: '',
    phone: '',
    images: [SALON_IMAGES[0]],
  });

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'salon_admin') {
      router.push('/auth/login');
    }
  }, [isAuthenticated, user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/salons', formData);

      toast({
        title: 'Success!',
        description: 'Your salon has been registered successfully',
      });

      router.push('/salon/dashboard');
    } catch (error) {
      toast({
        title: 'Error',
        description: error.response?.data?.error || 'Failed to register salon',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-purple-50 to-pink-50">
      <Navbar />

      <div className="flex-1 flex items-center justify-center p-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-2xl"
        >
          <Card>
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                  <Building className="h-8 w-8 text-primary" />
                </div>
              </div>
              <CardTitle className="text-2xl">Register Your Salon</CardTitle>
              <CardDescription>
                Set up your salon profile to start receiving bookings
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">Salon Name *</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="e.g., Glamour Hair & Beauty"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Tell customers about your salon..."
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="location">City/Area *</Label>
                    <Input
                      id="location"
                      name="location"
                      placeholder="e.g., Downtown LA"
                      value={formData.location}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="e.g., +1 555-0123"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Full Address *</Label>
                  <Input
                    id="address"
                    name="address"
                    placeholder="e.g., 123 Main Street, Los Angeles, CA 90001"
                    value={formData.address}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    💡 <strong>Tip:</strong> Provide accurate information to help customers find and trust your salon.
                  </p>
                </div>
              </CardContent>

              <CardFooter>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Registering...' : 'Complete Setup'}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default SalonSetupPage;
