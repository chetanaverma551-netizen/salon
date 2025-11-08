'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Building, Plus, Calendar, Clock, DollarSign, Edit, Eye, EyeOff, Sparkles, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import api from '@/lib/api';
import useAuthStore from '@/store/authStore';

const SERVICE_CATEGORIES = ['Haircut', 'Hair Color', 'Styling', 'Spa', 'Facial', 'Massage', 'Manicure', 'Pedicure', 'Waxing', 'Other'];

const SERVICE_IMAGES = [
  'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9',
  'https://images.unsplash.com/photo-1540555700478-4be289fbecef',
  'https://images.unsplash.com/photo-1570172619644-dfd03ed5d871',
];

const SalonDashboardPage = () => {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuthStore();
  const [salon, setSalon] = useState(null);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddService, setShowAddService] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    description: '',
    price: '',
    duration: '',
    category: '',
    imageUrl: SERVICE_IMAGES[0],
  });
  const [serviceLoading, setServiceLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'salon_admin') {
      router.push('/auth/login');
      return;
    }
    fetchDashboardData();
  }, [isAuthenticated, user]);

  const fetchDashboardData = async () => {
    try {
      const [salonResponse, servicesResponse, bookingsResponse] = await Promise.all([
        api.get('/salon/my-salon'),
        api.get('/salon/my-services'),
        api.get('/salon/my-bookings'),
      ]);

      setSalon(salonResponse.data);
      setServices(servicesResponse.data);
      setBookings(bookingsResponse.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      if (error.response?.status === 404) {
        router.push('/salon/setup');
      } else {
        toast({
          title: 'Error',
          description: 'Failed to load dashboard data',
          variant: 'destructive',
        });
      }
      setLoading(false);
    }
  };

  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    setServiceLoading(true);

    try {
      if (editingService) {
        await api.put(`/services/${editingService.id}`, serviceForm);
        toast({ title: 'Success', description: 'Service updated successfully' });
      } else {
        await api.post('/services', serviceForm);
        toast({ title: 'Success', description: 'Service added successfully' });
      }

      await fetchDashboardData();
      setShowAddService(false);
      setEditingService(null);
      setServiceForm({ name: '', description: '', price: '', duration: '', category: '', imageUrl: SERVICE_IMAGES[0] });
    } catch (error) {
      toast({
        title: 'Error',
        description: error.response?.data?.error || 'Failed to save service',
        variant: 'destructive',
      });
    } finally {
      setServiceLoading(false);
    }
  };

  const handleToggleService = async (serviceId, currentStatus) => {
    try {
      await api.put(`/services/${serviceId}`, { isActive: !currentStatus });
      toast({
        title: 'Success',
        description: `Service ${!currentStatus ? 'activated' : 'deactivated'} successfully`,
      });
      await fetchDashboardData();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update service status',
        variant: 'destructive',
      });
    }
  };

  const handleBookingStatus = async (bookingId, status) => {
    try {
      await api.put(`/bookings/${bookingId}`, { status });
      toast({
        title: 'Success',
        description: `Booking ${status} successfully`,
      });
      await fetchDashboardData();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update booking status',
        variant: 'destructive',
      });
    }
  };

  const openEditDialog = (service) => {
    setEditingService(service);
    setServiceForm({
      name: service.name,
      description: service.description,
      price: service.price.toString(),
      duration: service.duration.toString(),
      category: service.category,
      imageUrl: service.imageUrl || SERVICE_IMAGES[0],
    });
    setShowAddService(true);
  };

  const closeDialog = () => {
    setShowAddService(false);
    setEditingService(null);
    setServiceForm({ name: '', description: '', price: '', duration: '', category: '', imageUrl: SERVICE_IMAGES[0] });
  };

  const getBookingBadge = (status) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200"><AlertCircle className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'confirmed':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200"><CheckCircle className="h-3 w-3 mr-1" />Confirmed</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200"><XCircle className="h-3 w-3 mr-1" />Cancelled</Badge>;
      default:
        return <Badge>{status}</Badge>;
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

  const stats = {
    totalServices: services.length,
    activeServices: services.filter(s => s.isActive).length,
    totalBookings: bookings.length,
    pendingBookings: bookings.filter(b => b.status === 'pending').length,
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Salon Dashboard</h1>
              <p className="text-muted-foreground">Welcome back, {salon?.name}</p>
            </div>
            <Button onClick={() => router.push(`/salons/${salon?.id}`)} variant="outline">
              <Eye className="h-4 w-4 mr-2" />
              View Salon Page
            </Button>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Services</p>
                  <p className="text-3xl font-bold">{stats.totalServices}</p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                  <Sparkles className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Services</p>
                  <p className="text-3xl font-bold">{stats.activeServices}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Bookings</p>
                  <p className="text-3xl font-bold">{stats.totalBookings}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-3xl font-bold">{stats.pendingBookings}</p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="services" className="space-y-6">
          <TabsList>
            <TabsTrigger value="services">Services</TabsTrigger>
            <TabsTrigger value="bookings">Bookings</TabsTrigger>
          </TabsList>

          {/* Services Tab */}
          <TabsContent value="services">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Your Services</CardTitle>
                    <CardDescription>Manage your salon services</CardDescription>
                  </div>
                  <Dialog open={showAddService} onOpenChange={(open) => !open && closeDialog()}>
                    <DialogTrigger asChild>
                      <Button onClick={() => setShowAddService(true)}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Service
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>{editingService ? 'Edit Service' : 'Add New Service'}</DialogTitle>
                        <DialogDescription>
                          {editingService ? 'Update your service details' : 'Add a new service to your salon'}
                        </DialogDescription>
                      </DialogHeader>
                      <form onSubmit={handleServiceSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="name">Service Name *</Label>
                            <Input
                              id="name"
                              value={serviceForm.name}
                              onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                              placeholder="e.g., Classic Haircut"
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="category">Category *</Label>
                            <Select value={serviceForm.category} onValueChange={(value) => setServiceForm({ ...serviceForm, category: value })} required>
                              <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                              <SelectContent>
                                {SERVICE_CATEGORIES.map((cat) => (
                                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="description">Description</Label>
                          <Textarea
                            id="description"
                            value={serviceForm.description}
                            onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                            placeholder="Describe your service..."
                            rows={3}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="price">Price ($) *</Label>
                            <Input
                              id="price"
                              type="number"
                              step="0.01"
                              value={serviceForm.price}
                              onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                              placeholder="e.g., 50"
                              required
                            />
                          </div>
                          <div>
                            <Label htmlFor="duration">Duration (minutes) *</Label>
                            <Input
                              id="duration"
                              type="number"
                              value={serviceForm.duration}
                              onChange={(e) => setServiceForm({ ...serviceForm, duration: e.target.value })}
                              placeholder="e.g., 60"
                              required
                            />
                          </div>
                        </div>
                        <Button type="submit" className="w-full" disabled={serviceLoading}>
                          {serviceLoading ? 'Saving...' : editingService ? 'Update Service' : 'Add Service'}
                        </Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {services.length > 0 ? (
                  <div className="space-y-4">
                    {services.map((service) => (
                      <div key={service.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-lg">{service.name}</h3>
                            <Badge variant="outline">{service.category}</Badge>
                            {service.isActive ? (
                              <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                                <Eye className="h-3 w-3 mr-1" />Active
                              </Badge>
                            ) : (
                              <Badge variant="secondary">
                                <EyeOff className="h-3 w-3 mr-1" />Inactive
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{service.description || 'No description'}</p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center">
                              <DollarSign className="h-4 w-4 mr-1" />
                              ${service.price}
                            </div>
                            <div className="flex items-center">
                              <Clock className="h-4 w-4 mr-1" />
                              {service.duration} min
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" onClick={() => openEditDialog(service)}>
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                          <Switch
                            checked={service.isActive}
                            onCheckedChange={() => handleToggleService(service.id, service.isActive)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Sparkles className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">No services added yet</p>
                    <Button onClick={() => setShowAddService(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Service
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bookings Tab */}
          <TabsContent value="bookings">
            <Card>
              <CardHeader>
                <CardTitle>Booking Requests</CardTitle>
                <CardDescription>Manage customer bookings</CardDescription>
              </CardHeader>
              <CardContent>
                {bookings.length > 0 ? (
                  <div className="space-y-4">
                    {bookings.map((booking) => (
                      <div key={booking.id} className="p-4 border rounded-lg">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-lg mb-1">{booking.serviceName}</h3>
                            <p className="text-sm text-muted-foreground">{booking.userName} • {booking.userEmail}</p>
                          </div>
                          {getBookingBadge(booking.status)}
                        </div>
                        <div className="grid grid-cols-2 gap-4 mb-3">
                          <div className="flex items-center text-sm">
                            <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                            <span>{new Date(booking.preferredDate).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center text-sm">
                            <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                            <span>{booking.preferredTime}</span>
                          </div>
                        </div>
                        {booking.notes && (
                          <p className="text-sm text-muted-foreground mb-3 p-3 bg-slate-50 rounded">
                            <strong>Notes:</strong> {booking.notes}
                          </p>
                        )}
                        {booking.status === 'pending' && (
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleBookingStatus(booking.id, 'confirmed')} className="flex-1">
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Confirm
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleBookingStatus(booking.id, 'cancelled')} className="flex-1">
                              <XCircle className="h-4 w-4 mr-1" />
                              Cancel
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No bookings yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
};

export default SalonDashboardPage;
