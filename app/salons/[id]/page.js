'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { MapPin, Phone, Star, Clock, DollarSign, Calendar, Scissors, Sparkles } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import api from '@/lib/api';
import useAuthStore from '@/store/authStore';

const SalonDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuthStore();
  const [salon, setSalon] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingService, setBookingService] = useState(null);
  const [bookingData, setBookingData] = useState({
    preferredDate: '',
    preferredTime: '',
    notes: '',
  });
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchSalonData();
    }
  }, [params.id]);

  const fetchSalonData = async () => {
    try {
      const [salonResponse, servicesResponse] = await Promise.all([
        api.get(`/salons/${params.id}`),
        api.get(`/services?salonId=${params.id}`),
      ]);

      setSalon(salonResponse.data);
      setServices(servicesResponse.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching salon data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load salon details',
        variant: 'destructive',
      });
      setLoading(false);
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast({
        title: 'Login Required',
        description: 'Please login to book a service',
        variant: 'destructive',
      });
      router.push('/auth/login');
      return;
    }

    if (user?.role !== 'user') {
      toast({
        title: 'Error',
        description: 'Only customers can book services',
        variant: 'destructive',
      });
      return;
    }

    setBookingLoading(true);

    try {
      await api.post('/bookings', {
        salonId: salon.id,
        serviceId: bookingService.id,
        preferredDate: bookingData.preferredDate,
        preferredTime: bookingData.preferredTime,
        notes: bookingData.notes,
      });

      toast({
        title: 'Booking Submitted!',
        description: 'Your booking request has been sent to the salon',
      });

      setBookingService(null);
      setBookingData({ preferredDate: '', preferredTime: '', notes: '' });
      router.push('/user/bookings');
    } catch (error) {
      toast({
        title: 'Error',
        description: error.response?.data?.error || 'Failed to create booking',
        variant: 'destructive',
      });
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
        </div>
      </div>
    );
  }

  if (!salon) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <p>Salon not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-96 bg-gradient-to-br from-purple-400 to-pink-300">
        {salon.images && salon.images[0] ? (
          <img
            src={salon.images[0]}
            alt={salon.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <Scissors className="h-32 w-32 text-white/50" />
          </div>
        )}
        <div className="absolute inset-0 bg-black/30"></div>
      </section>

      {/* Salon Info */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2">
                <h1 className="text-4xl font-bold mb-4">{salon.name}</h1>
                <div className="flex items-center mb-4">
                  <Star className="h-5 w-5 text-yellow-500 fill-yellow-500 mr-1" />
                  <span className="font-medium mr-2">4.8</span>
                  <span className="text-muted-foreground">(120 reviews)</span>
                </div>
                <p className="text-muted-foreground mb-8">
                  {salon.description || 'Professional salon services with experienced staff.'}
                </p>

                {/* Services */}
                <h2 className="text-2xl font-bold mb-6">Our Services</h2>
                {services.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {services.map((service) => (
                      <Card key={service.id}>
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start mb-3">
                            <h3 className="font-semibold text-lg">{service.name}</h3>
                            <span className="text-primary font-bold">${service.price}</span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            {service.description || 'Professional service'}
                          </p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Clock className="h-4 w-4 mr-1" />
                              {service.duration} min
                            </div>
                            <Dialog open={bookingService?.id === service.id} onOpenChange={(open) => !open && setBookingService(null)}>
                              <DialogTrigger asChild>
                                <Button size="sm" onClick={() => setBookingService(service)}>
                                  <Calendar className="h-4 w-4 mr-2" />
                                  Book Now
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Book {service.name}</DialogTitle>
                                  <DialogDescription>
                                    Fill in your preferred date and time. The salon will confirm your booking.
                                  </DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handleBooking} className="space-y-4">
                                  <div>
                                    <Label htmlFor="preferredDate">Preferred Date</Label>
                                    <Input
                                      id="preferredDate"
                                      type="date"
                                      value={bookingData.preferredDate}
                                      onChange={(e) => setBookingData({ ...bookingData, preferredDate: e.target.value })}
                                      required
                                      min={new Date().toISOString().split('T')[0]}
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor="preferredTime">Preferred Time</Label>
                                    <Input
                                      id="preferredTime"
                                      type="time"
                                      value={bookingData.preferredTime}
                                      onChange={(e) => setBookingData({ ...bookingData, preferredTime: e.target.value })}
                                      required
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor="notes">Additional Notes (Optional)</Label>
                                    <Textarea
                                      id="notes"
                                      placeholder="Any special requests or requirements..."
                                      value={bookingData.notes}
                                      onChange={(e) => setBookingData({ ...bookingData, notes: e.target.value })}
                                      rows={3}
                                    />
                                  </div>
                                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                    <span className="font-medium">Total:</span>
                                    <span className="text-2xl font-bold text-primary">${service.price}</span>
                                  </div>
                                  <Button type="submit" className="w-full" disabled={bookingLoading}>
                                    {bookingLoading ? 'Submitting...' : 'Submit Booking'}
                                  </Button>
                                </form>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Sparkles className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No services available at the moment</p>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle>Salon Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <MapPin className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
                      <div>
                        <p className="font-medium mb-1">Location</p>
                        <p className="text-sm text-muted-foreground">{salon.location}</p>
                        <p className="text-sm text-muted-foreground">{salon.address}</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <Phone className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
                      <div>
                        <p className="font-medium mb-1">Phone</p>
                        <p className="text-sm text-muted-foreground">{salon.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <Clock className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
                      <div>
                        <p className="font-medium mb-1">Opening Hours</p>
                        <p className="text-sm text-muted-foreground">Mon-Fri: 9:00 AM - 8:00 PM</p>
                        <p className="text-sm text-muted-foreground">Sat-Sun: 10:00 AM - 6:00 PM</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default SalonDetailPage;
