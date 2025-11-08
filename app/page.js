'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Scissors, Star, Clock, MapPin, Search, Sparkles, Shield, Calendar } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import api from '@/lib/api';

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
};

const HomePage = () => {
  const [salons, setSalons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSalons();
  }, []);

  const fetchSalons = async () => {
    try {
      const response = await api.get('/salons');
      setSalons(response.data.slice(0, 3)); // Show first 3 salons
      setLoading(false);
    } catch (error) {
      console.error('Error fetching salons:', error);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <motion.section
        className="relative bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 text-white py-20 md:py-32"
        initial="initial"
        animate="animate"
        variants={fadeInUp}
      >
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <motion.h1
              className="text-4xl md:text-6xl font-bold mb-6"
              variants={fadeInUp}
            >
              Discover Your Perfect Salon Experience
            </motion.h1>
            <motion.p
              className="text-lg md:text-xl mb-8 text-white/90"
              variants={fadeInUp}
            >
              Browse hundreds of salons, book your favorite services, and get pampered - all in one place.
            </motion.p>
            <motion.div className="flex flex-wrap gap-4" variants={fadeInUp}>
              <Link href="/salons">
                <Button size="lg" variant="secondary" className="text-lg">
                  <Search className="mr-2 h-5 w-5" />
                  Browse Salons
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button size="lg" variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white text-lg">
                  <Scissors className="mr-2 h-5 w-5" />
                  Register Your Salon
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
        
        {/* Decorative Elements */}
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute top-20 right-20 w-32 h-32 bg-yellow-300/20 rounded-full blur-2xl"></div>
      </motion.section>

      {/* Features Section */}
      <section className="py-20 bg-slate-50">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose SalonHub?</h2>
            <p className="text-muted-foreground text-lg">Everything you need for the perfect salon experience</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Easy Discovery</h3>
                  <p className="text-muted-foreground">
                    Browse and compare hundreds of salons in your area with detailed information and real reviews.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Calendar className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Quick Booking</h3>
                  <p className="text-muted-foreground">
                    Book appointments instantly with just a few clicks. No more phone calls or waiting.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              viewport={{ once: true }}
            >
              <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Shield className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">Trusted Platform</h3>
                  <p className="text-muted-foreground">
                    All salons are verified and reviewed. Book with confidence knowing you'll get quality service.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Salons Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Salons</h2>
            <p className="text-muted-foreground text-lg">Top-rated salons in your area</p>
          </motion.div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
            </div>
          ) : salons.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {salons.map((salon, index) => (
                <motion.div
                  key={salon.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Link href={`/salons/${salon.id}`}>
                    <Card className="overflow-hidden hover:shadow-xl transition-shadow cursor-pointer">
                      <div className="h-48 bg-gradient-to-br from-purple-400 to-pink-300 relative overflow-hidden">
                        {salon.images && salon.images[0] ? (
                          <img
                            src={salon.images[0]}
                            alt={salon.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <Scissors className="h-16 w-16 text-white/50" />
                          </div>
                        )}
                      </div>
                      <CardContent className="p-6">
                        <h3 className="text-xl font-semibold mb-2">{salon.name}</h3>
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                          {salon.description || 'Professional salon services'}
                        </p>
                        <div className="flex items-center text-sm text-muted-foreground mb-2">
                          <MapPin className="h-4 w-4 mr-2" />
                          {salon.location}
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500 mr-1" />
                            <span className="text-sm font-medium">4.8</span>
                          </div>
                          <Button size="sm" variant="outline">View Details</Button>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Sparkles className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No salons available yet. Check back soon!</p>
            </div>
          )}

          {salons.length > 0 && (
            <div className="text-center mt-12">
              <Link href="/salons">
                <Button size="lg" variant="outline">
                  View All Salons
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-purple-600 to-pink-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Sparkles className="h-16 w-16 mx-auto mb-6" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Own a Salon?</h2>
            <p className="text-lg mb-8 text-white/90 max-w-2xl mx-auto">
              Join hundreds of salons already on our platform. Reach more customers and grow your business.
            </p>
            <Link href="/auth/register">
              <Button size="lg" variant="secondary" className="text-lg">
                <Scissors className="mr-2 h-5 w-5" />
                Register Your Salon Today
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;
