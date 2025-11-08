import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getCollection } from '@/lib/db';
import { hashPassword, comparePassword, generateToken, getUserFromRequest } from '@/lib/auth';

// Helper function to handle CORS
function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

// OPTIONS handler for CORS
export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders() });
}

// GET handler
export async function GET(request) {
  const { pathname } = new URL(request.url);
  const path = pathname.replace('/api', '');

  try {
    // Auth endpoints
    if (path === '/auth/me') {
      const user = getUserFromRequest(request);
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders() });
      }
      
      const usersCollection = await getCollection('users');
      const userData = await usersCollection.findOne({ id: user.id });
      
      if (!userData) {
        return NextResponse.json({ error: 'User not found' }, { status: 404, headers: corsHeaders() });
      }
      
      const { password, ...userWithoutPassword } = userData;
      return NextResponse.json(userWithoutPassword, { headers: corsHeaders() });
    }

    // Salon endpoints
    if (path === '/salons') {
      const salonsCollection = await getCollection('salons');
      const salons = await salonsCollection.find({ status: 'approved' }).toArray();
      return NextResponse.json(salons, { headers: corsHeaders() });
    }

    if (path.startsWith('/salons/')) {
      const salonId = path.split('/')[2];
      const salonsCollection = await getCollection('salons');
      const salon = await salonsCollection.findOne({ id: salonId });
      
      if (!salon) {
        return NextResponse.json({ error: 'Salon not found' }, { status: 404, headers: corsHeaders() });
      }
      
      return NextResponse.json(salon, { headers: corsHeaders() });
    }

    // Services endpoints
    if (path === '/services') {
      const { searchParams } = new URL(request.url);
      const salonId = searchParams.get('salonId');
      
      const servicesCollection = await getCollection('services');
      const query = salonId ? { salonId, isActive: true } : { isActive: true };
      const services = await servicesCollection.find(query).toArray();
      
      return NextResponse.json(services, { headers: corsHeaders() });
    }

    // My salon (for salon admins)
    if (path === '/salon/my-salon') {
      const user = getUserFromRequest(request);
      if (!user || user.role !== 'salon_admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders() });
      }

      const salonsCollection = await getCollection('salons');
      const salon = await salonsCollection.findOne({ ownerId: user.id });
      
      if (!salon) {
        return NextResponse.json({ error: 'Salon not found' }, { status: 404, headers: corsHeaders() });
      }
      
      return NextResponse.json(salon, { headers: corsHeaders() });
    }

    // My services (for salon admins)
    if (path === '/salon/my-services') {
      const user = getUserFromRequest(request);
      if (!user || user.role !== 'salon_admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders() });
      }

      const servicesCollection = await getCollection('services');
      const services = await servicesCollection.find({ salonId: user.salonId }).toArray();
      
      return NextResponse.json(services, { headers: corsHeaders() });
    }

    // My bookings (for salon admins)
    if (path === '/salon/my-bookings') {
      const user = getUserFromRequest(request);
      if (!user || user.role !== 'salon_admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders() });
      }

      const bookingsCollection = await getCollection('bookings');
      const bookings = await bookingsCollection.find({ salonId: user.salonId }).sort({ createdAt: -1 }).toArray();
      
      return NextResponse.json(bookings, { headers: corsHeaders() });
    }

    // User bookings
    if (path === '/bookings/my-bookings') {
      const user = getUserFromRequest(request);
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders() });
      }

      const bookingsCollection = await getCollection('bookings');
      const bookings = await bookingsCollection.find({ userId: user.id }).sort({ createdAt: -1 }).toArray();
      
      return NextResponse.json(bookings, { headers: corsHeaders() });
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404, headers: corsHeaders() });
  } catch (error) {
    console.error('GET Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders() });
  }
}

// POST handler
export async function POST(request) {
  const { pathname } = new URL(request.url);
  const path = pathname.replace('/api', '');

  try {
    const body = await request.json();

    // Auth - Register
    if (path === '/auth/register') {
      const { email, password, name, role } = body;

      if (!email || !password || !name || !role) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400, headers: corsHeaders() });
      }

      const usersCollection = await getCollection('users');
      const existingUser = await usersCollection.findOne({ email });

      if (existingUser) {
        return NextResponse.json({ error: 'Email already registered' }, { status: 400, headers: corsHeaders() });
      }

      const hashedPassword = hashPassword(password);
      const userId = uuidv4();

      const newUser = {
        id: userId,
        email,
        password: hashedPassword,
        name,
        role,
        salonId: null,
        createdAt: new Date().toISOString(),
      };

      await usersCollection.insertOne(newUser);

      const token = generateToken(newUser);
      const { password: _, ...userWithoutPassword } = newUser;

      return NextResponse.json({ user: userWithoutPassword, token }, { headers: corsHeaders() });
    }

    // Auth - Login
    if (path === '/auth/login') {
      const { email, password } = body;

      if (!email || !password) {
        return NextResponse.json({ error: 'Missing email or password' }, { status: 400, headers: corsHeaders() });
      }

      const usersCollection = await getCollection('users');
      const user = await usersCollection.findOne({ email });

      if (!user || !comparePassword(password, user.password)) {
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401, headers: corsHeaders() });
      }

      const token = generateToken(user);
      const { password: _, ...userWithoutPassword } = user;

      return NextResponse.json({ user: userWithoutPassword, token }, { headers: corsHeaders() });
    }

    // Create Salon
    if (path === '/salons') {
      const user = getUserFromRequest(request);
      if (!user || user.role !== 'salon_admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders() });
      }

      const { name, description, location, address, phone, images } = body;

      if (!name || !location || !address || !phone) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400, headers: corsHeaders() });
      }

      const salonsCollection = await getCollection('salons');
      const existingSalon = await salonsCollection.findOne({ ownerId: user.id });

      if (existingSalon) {
        return NextResponse.json({ error: 'You already have a salon registered' }, { status: 400, headers: corsHeaders() });
      }

      const salonId = uuidv4();
      const newSalon = {
        id: salonId,
        name,
        description: description || '',
        location,
        address,
        phone,
        images: images || [],
        ownerId: user.id,
        status: 'approved', // Auto-approve for MVP
        createdAt: new Date().toISOString(),
      };

      await salonsCollection.insertOne(newSalon);

      // Update user with salonId
      const usersCollection = await getCollection('users');
      await usersCollection.updateOne(
        { id: user.id },
        { $set: { salonId: salonId } }
      );

      // Get updated user and generate new token
      const updatedUser = await usersCollection.findOne({ id: user.id });
      const newToken = generateToken(updatedUser);

      return NextResponse.json({ salon: newSalon, token: newToken }, { headers: corsHeaders() });
    }

    // Create Service
    if (path === '/services') {
      const user = getUserFromRequest(request);
      if (!user || user.role !== 'salon_admin' || !user.salonId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders() });
      }

      const { name, description, price, duration, category, imageUrl } = body;

      if (!name || !price || !duration || !category) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400, headers: corsHeaders() });
      }

      const serviceId = uuidv4();
      const newService = {
        id: serviceId,
        salonId: user.salonId,
        name,
        description: description || '',
        price: parseFloat(price),
        duration: parseInt(duration),
        category,
        imageUrl: imageUrl || '',
        isActive: true,
        createdAt: new Date().toISOString(),
      };

      const servicesCollection = await getCollection('services');
      await servicesCollection.insertOne(newService);

      return NextResponse.json(newService, { headers: corsHeaders() });
    }

    // Create Booking
    if (path === '/bookings') {
      const user = getUserFromRequest(request);
      if (!user || user.role !== 'user') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders() });
      }

      const { salonId, serviceId, preferredDate, preferredTime, notes } = body;

      if (!salonId || !serviceId || !preferredDate || !preferredTime) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400, headers: corsHeaders() });
      }

      // Get salon and service details
      const salonsCollection = await getCollection('salons');
      const servicesCollection = await getCollection('services');
      const usersCollection = await getCollection('users');

      const salon = await salonsCollection.findOne({ id: salonId });
      const service = await servicesCollection.findOne({ id: serviceId });
      const userData = await usersCollection.findOne({ id: user.id });

      if (!salon || !service) {
        return NextResponse.json({ error: 'Salon or service not found' }, { status: 404, headers: corsHeaders() });
      }

      const bookingId = uuidv4();
      const newBooking = {
        id: bookingId,
        userId: user.id,
        userName: userData.name,
        userEmail: userData.email,
        salonId,
        salonName: salon.name,
        serviceId,
        serviceName: service.name,
        servicePrice: service.price,
        preferredDate,
        preferredTime,
        notes: notes || '',
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      const bookingsCollection = await getCollection('bookings');
      await bookingsCollection.insertOne(newBooking);

      return NextResponse.json(newBooking, { headers: corsHeaders() });
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404, headers: corsHeaders() });
  } catch (error) {
    console.error('POST Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders() });
  }
}

// PUT handler
export async function PUT(request) {
  const { pathname } = new URL(request.url);
  const path = pathname.replace('/api', '');

  try {
    const body = await request.json();

    // Update Service
    if (path.startsWith('/services/')) {
      const serviceId = path.split('/')[2];
      const user = getUserFromRequest(request);
      
      if (!user || user.role !== 'salon_admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders() });
      }

      const servicesCollection = await getCollection('services');
      const service = await servicesCollection.findOne({ id: serviceId });

      if (!service || service.salonId !== user.salonId) {
        return NextResponse.json({ error: 'Service not found or unauthorized' }, { status: 404, headers: corsHeaders() });
      }

      const updates = {};
      if (body.name) updates.name = body.name;
      if (body.description !== undefined) updates.description = body.description;
      if (body.price) updates.price = parseFloat(body.price);
      if (body.duration) updates.duration = parseInt(body.duration);
      if (body.category) updates.category = body.category;
      if (body.imageUrl !== undefined) updates.imageUrl = body.imageUrl;
      if (body.isActive !== undefined) updates.isActive = body.isActive;

      await servicesCollection.updateOne(
        { id: serviceId },
        { $set: updates }
      );

      const updatedService = await servicesCollection.findOne({ id: serviceId });
      return NextResponse.json(updatedService, { headers: corsHeaders() });
    }

    // Update Booking Status
    if (path.startsWith('/bookings/')) {
      const bookingId = path.split('/')[2];
      const user = getUserFromRequest(request);
      
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders() });
      }

      const bookingsCollection = await getCollection('bookings');
      const booking = await bookingsCollection.findOne({ id: bookingId });

      if (!booking) {
        return NextResponse.json({ error: 'Booking not found' }, { status: 404, headers: corsHeaders() });
      }

      // Check authorization
      if (user.role === 'salon_admin' && booking.salonId !== user.salonId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403, headers: corsHeaders() });
      }

      if (user.role === 'user' && booking.userId !== user.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403, headers: corsHeaders() });
      }

      const { status } = body;
      if (!status) {
        return NextResponse.json({ error: 'Status is required' }, { status: 400, headers: corsHeaders() });
      }

      await bookingsCollection.updateOne(
        { id: bookingId },
        { $set: { status } }
      );

      const updatedBooking = await bookingsCollection.findOne({ id: bookingId });
      return NextResponse.json(updatedBooking, { headers: corsHeaders() });
    }

    // Update Salon
    if (path === '/salon/my-salon') {
      const user = getUserFromRequest(request);
      if (!user || user.role !== 'salon_admin' || !user.salonId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders() });
      }

      const salonsCollection = await getCollection('salons');
      const updates = {};
      
      if (body.name) updates.name = body.name;
      if (body.description !== undefined) updates.description = body.description;
      if (body.location) updates.location = body.location;
      if (body.address) updates.address = body.address;
      if (body.phone) updates.phone = body.phone;
      if (body.images) updates.images = body.images;

      await salonsCollection.updateOne(
        { id: user.salonId },
        { $set: updates }
      );

      const updatedSalon = await salonsCollection.findOne({ id: user.salonId });
      return NextResponse.json(updatedSalon, { headers: corsHeaders() });
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404, headers: corsHeaders() });
  } catch (error) {
    console.error('PUT Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders() });
  }
}

// DELETE handler
export async function DELETE(request) {
  const { pathname } = new URL(request.url);
  const path = pathname.replace('/api', '');

  try {
    // Delete Service
    if (path.startsWith('/services/')) {
      const serviceId = path.split('/')[2];
      const user = getUserFromRequest(request);
      
      if (!user || user.role !== 'salon_admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: corsHeaders() });
      }

      const servicesCollection = await getCollection('services');
      const service = await servicesCollection.findOne({ id: serviceId });

      if (!service || service.salonId !== user.salonId) {
        return NextResponse.json({ error: 'Service not found or unauthorized' }, { status: 404, headers: corsHeaders() });
      }

      await servicesCollection.deleteOne({ id: serviceId });
      return NextResponse.json({ message: 'Service deleted' }, { headers: corsHeaders() });
    }

    return NextResponse.json({ error: 'Not found' }, { status: 404, headers: corsHeaders() });
  } catch (error) {
    console.error('DELETE Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500, headers: corsHeaders() });
  }
}
