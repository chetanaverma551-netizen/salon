#!/usr/bin/env python3
"""
Comprehensive Backend API Test Suite for Multi-Salon Marketplace
Tests all authentication, salon, service, and booking endpoints
"""

import requests
import json
import sys
from datetime import datetime, timedelta

# Base URL from environment
BASE_URL = "https://salonsquare.preview.emergentagent.com/api"

# Test data storage
test_data = {
    'user': {},
    'salon_admin': {},
    'salon': {},
    'services': [],
    'bookings': []
}

# Color codes for output
GREEN = '\033[92m'
RED = '\033[91m'
YELLOW = '\033[93m'
BLUE = '\033[94m'
RESET = '\033[0m'

def print_test(message):
    print(f"{BLUE}[TEST]{RESET} {message}")

def print_success(message):
    print(f"{GREEN}✓ {message}{RESET}")

def print_error(message):
    print(f"{RED}✗ {message}{RESET}")

def print_info(message):
    print(f"{YELLOW}ℹ {message}{RESET}")

# ============================================================================
# 1. AUTHENTICATION TESTS
# ============================================================================

def test_register_user():
    """Test user registration with role 'user'"""
    print_test("Testing User Registration (role: user)")
    
    payload = {
        "email": f"john.doe.{datetime.now().timestamp()}@example.com",
        "password": "SecurePass123!",
        "name": "John Doe",
        "role": "user"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/register", json=payload)
        
        if response.status_code == 200:
            data = response.json()
            if 'user' in data and 'token' in data:
                test_data['user'] = {
                    'email': payload['email'],
                    'password': payload['password'],
                    'token': data['token'],
                    'id': data['user']['id'],
                    'name': data['user']['name']
                }
                print_success(f"User registered successfully: {data['user']['email']}")
                print_info(f"User ID: {data['user']['id']}")
                print_info(f"Token received: {data['token'][:20]}...")
                return True
            else:
                print_error(f"Missing user or token in response: {data}")
                return False
        else:
            print_error(f"Registration failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during user registration: {str(e)}")
        return False

def test_register_salon_admin():
    """Test salon admin registration with role 'salon_admin'"""
    print_test("Testing Salon Admin Registration (role: salon_admin)")
    
    payload = {
        "email": f"salon.owner.{datetime.now().timestamp()}@example.com",
        "password": "AdminPass123!",
        "name": "Sarah Smith",
        "role": "salon_admin"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/register", json=payload)
        
        if response.status_code == 200:
            data = response.json()
            if 'user' in data and 'token' in data:
                test_data['salon_admin'] = {
                    'email': payload['email'],
                    'password': payload['password'],
                    'token': data['token'],
                    'id': data['user']['id'],
                    'name': data['user']['name']
                }
                print_success(f"Salon admin registered successfully: {data['user']['email']}")
                print_info(f"Admin ID: {data['user']['id']}")
                print_info(f"Token received: {data['token'][:20]}...")
                return True
            else:
                print_error(f"Missing user or token in response: {data}")
                return False
        else:
            print_error(f"Registration failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during salon admin registration: {str(e)}")
        return False

def test_login_user():
    """Test user login"""
    print_test("Testing User Login")
    
    payload = {
        "email": test_data['user']['email'],
        "password": test_data['user']['password']
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/login", json=payload)
        
        if response.status_code == 200:
            data = response.json()
            if 'user' in data and 'token' in data:
                test_data['user']['token'] = data['token']
                print_success(f"User logged in successfully: {data['user']['email']}")
                print_info(f"New token: {data['token'][:20]}...")
                return True
            else:
                print_error(f"Missing user or token in response: {data}")
                return False
        else:
            print_error(f"Login failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during user login: {str(e)}")
        return False

def test_login_salon_admin():
    """Test salon admin login"""
    print_test("Testing Salon Admin Login")
    
    payload = {
        "email": test_data['salon_admin']['email'],
        "password": test_data['salon_admin']['password']
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/login", json=payload)
        
        if response.status_code == 200:
            data = response.json()
            if 'user' in data and 'token' in data:
                test_data['salon_admin']['token'] = data['token']
                print_success(f"Salon admin logged in successfully: {data['user']['email']}")
                print_info(f"New token: {data['token'][:20]}...")
                return True
            else:
                print_error(f"Missing user or token in response: {data}")
                return False
        else:
            print_error(f"Login failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during salon admin login: {str(e)}")
        return False

# ============================================================================
# 2. SALON MANAGEMENT TESTS
# ============================================================================

def test_create_salon():
    """Test salon creation by salon admin"""
    print_test("Testing Salon Creation")
    
    payload = {
        "name": "Glamour Studio",
        "description": "Premium beauty salon offering hair, nails, and spa services",
        "location": "Downtown Manhattan",
        "address": "123 Fashion Avenue, New York, NY 10001",
        "phone": "+1-555-0123",
        "images": ["https://example.com/salon1.jpg"]
    }
    
    headers = {
        "Authorization": f"Bearer {test_data['salon_admin']['token']}"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/salons", json=payload, headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            # Update salon data and token if returned
            if 'salon' in data:
                test_data['salon'] = data['salon']
                if 'token' in data:
                    test_data['salon_admin']['token'] = data['token']
                    print_info(f"Token updated after salon creation")
                print_success(f"Salon created successfully: {data['salon']['name']}")
                print_info(f"Salon ID: {data['salon']['id']}")
                print_info(f"Status: {data['salon']['status']}")
            else:
                # Backward compatibility if response format is old
                test_data['salon'] = data
                print_success(f"Salon created successfully: {data['name']}")
                print_info(f"Salon ID: {data['id']}")
                print_info(f"Status: {data['status']}")
            return True
        else:
            print_error(f"Salon creation failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during salon creation: {str(e)}")
        return False

def test_get_my_salon():
    """Test getting salon admin's own salon"""
    print_test("Testing Get My Salon")
    
    headers = {
        "Authorization": f"Bearer {test_data['salon_admin']['token']}"
    }
    
    try:
        response = requests.get(f"{BASE_URL}/salon/my-salon", headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"Retrieved salon: {data['name']}")
            print_info(f"Salon ID: {data['id']}")
            return True
        else:
            print_error(f"Get my salon failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during get my salon: {str(e)}")
        return False

def test_get_all_salons():
    """Test getting all salons (public endpoint)"""
    print_test("Testing Get All Salons (Public)")
    
    try:
        response = requests.get(f"{BASE_URL}/salons")
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"Retrieved {len(data)} salon(s)")
            if len(data) > 0:
                print_info(f"First salon: {data[0]['name']}")
            return True
        else:
            print_error(f"Get all salons failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during get all salons: {str(e)}")
        return False

def test_get_salon_by_id():
    """Test getting specific salon by ID"""
    print_test("Testing Get Salon by ID")
    
    salon_id = test_data['salon']['id']
    
    try:
        response = requests.get(f"{BASE_URL}/salons/{salon_id}")
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"Retrieved salon: {data['name']}")
            print_info(f"Location: {data['location']}")
            return True
        else:
            print_error(f"Get salon by ID failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during get salon by ID: {str(e)}")
        return False

# ============================================================================
# 3. SERVICE MANAGEMENT TESTS
# ============================================================================

def test_create_services():
    """Test creating multiple services"""
    print_test("Testing Service Creation (Multiple Services)")
    
    services = [
        {
            "name": "Women's Haircut & Style",
            "description": "Professional haircut with styling",
            "price": 65.00,
            "duration": 60,
            "category": "Hair",
            "imageUrl": "https://example.com/haircut.jpg"
        },
        {
            "name": "Manicure & Pedicure",
            "description": "Complete nail care treatment",
            "price": 45.00,
            "duration": 45,
            "category": "Nails",
            "imageUrl": "https://example.com/nails.jpg"
        },
        {
            "name": "Deep Tissue Massage",
            "description": "Relaxing full body massage",
            "price": 90.00,
            "duration": 90,
            "category": "Spa",
            "imageUrl": "https://example.com/massage.jpg"
        }
    ]
    
    headers = {
        "Authorization": f"Bearer {test_data['salon_admin']['token']}"
    }
    
    success_count = 0
    for service in services:
        try:
            response = requests.post(f"{BASE_URL}/services", json=service, headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                test_data['services'].append(data)
                print_success(f"Service created: {data['name']} (${data['price']}, {data['duration']}min)")
                success_count += 1
            else:
                print_error(f"Service creation failed: {response.status_code} - {response.text}")
        except Exception as e:
            print_error(f"Exception during service creation: {str(e)}")
    
    return success_count == len(services)

def test_get_my_services():
    """Test getting salon admin's services"""
    print_test("Testing Get My Services")
    
    headers = {
        "Authorization": f"Bearer {test_data['salon_admin']['token']}"
    }
    
    try:
        response = requests.get(f"{BASE_URL}/salon/my-services", headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"Retrieved {len(data)} service(s)")
            for service in data:
                print_info(f"  - {service['name']}: ${service['price']} ({service['duration']}min) - Active: {service['isActive']}")
            return True
        else:
            print_error(f"Get my services failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during get my services: {str(e)}")
        return False

def test_get_services_by_salon():
    """Test getting services filtered by salon ID"""
    print_test("Testing Get Services by Salon ID")
    
    salon_id = test_data['salon']['id']
    
    try:
        response = requests.get(f"{BASE_URL}/services?salonId={salon_id}")
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"Retrieved {len(data)} service(s) for salon")
            return True
        else:
            print_error(f"Get services by salon failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during get services by salon: {str(e)}")
        return False

def test_update_service():
    """Test updating a service"""
    print_test("Testing Service Update")
    
    if not test_data['services']:
        print_error("No services available to update")
        return False
    
    service = test_data['services'][0]
    service_id = service['id']
    
    payload = {
        "name": "Women's Premium Haircut & Style",
        "price": 75.00,
        "duration": 75
    }
    
    headers = {
        "Authorization": f"Bearer {test_data['salon_admin']['token']}"
    }
    
    try:
        response = requests.put(f"{BASE_URL}/services/{service_id}", json=payload, headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"Service updated: {data['name']} - ${data['price']}")
            return True
        else:
            print_error(f"Service update failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during service update: {str(e)}")
        return False

def test_deactivate_service():
    """Test deactivating a service"""
    print_test("Testing Service Deactivation")
    
    if len(test_data['services']) < 2:
        print_error("Not enough services to deactivate")
        return False
    
    service = test_data['services'][1]
    service_id = service['id']
    
    payload = {
        "isActive": False
    }
    
    headers = {
        "Authorization": f"Bearer {test_data['salon_admin']['token']}"
    }
    
    try:
        response = requests.put(f"{BASE_URL}/services/{service_id}", json=payload, headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"Service deactivated: {data['name']} - Active: {data['isActive']}")
            return True
        else:
            print_error(f"Service deactivation failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during service deactivation: {str(e)}")
        return False

def test_activate_service():
    """Test reactivating a service"""
    print_test("Testing Service Activation")
    
    if len(test_data['services']) < 2:
        print_error("Not enough services to activate")
        return False
    
    service = test_data['services'][1]
    service_id = service['id']
    
    payload = {
        "isActive": True
    }
    
    headers = {
        "Authorization": f"Bearer {test_data['salon_admin']['token']}"
    }
    
    try:
        response = requests.put(f"{BASE_URL}/services/{service_id}", json=payload, headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"Service activated: {data['name']} - Active: {data['isActive']}")
            return True
        else:
            print_error(f"Service activation failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during service activation: {str(e)}")
        return False

# ============================================================================
# 4. BOOKING TESTS
# ============================================================================

def test_create_booking():
    """Test creating a booking as a user"""
    print_test("Testing Booking Creation")
    
    if not test_data['services']:
        print_error("No services available to book")
        return False
    
    service = test_data['services'][0]
    tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
    
    payload = {
        "salonId": test_data['salon']['id'],
        "serviceId": service['id'],
        "preferredDate": tomorrow,
        "preferredTime": "14:00",
        "notes": "Please confirm availability"
    }
    
    headers = {
        "Authorization": f"Bearer {test_data['user']['token']}"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/bookings", json=payload, headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            test_data['bookings'].append(data)
            print_success(f"Booking created: {data['serviceName']} at {data['salonName']}")
            print_info(f"Booking ID: {data['id']}")
            print_info(f"Status: {data['status']}")
            print_info(f"Date: {data['preferredDate']} at {data['preferredTime']}")
            return True
        else:
            print_error(f"Booking creation failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during booking creation: {str(e)}")
        return False

def test_get_user_bookings():
    """Test getting user's bookings"""
    print_test("Testing Get User Bookings")
    
    headers = {
        "Authorization": f"Bearer {test_data['user']['token']}"
    }
    
    try:
        response = requests.get(f"{BASE_URL}/bookings/my-bookings", headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"Retrieved {len(data)} booking(s)")
            for booking in data:
                print_info(f"  - {booking['serviceName']} at {booking['salonName']} - Status: {booking['status']}")
            return True
        else:
            print_error(f"Get user bookings failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during get user bookings: {str(e)}")
        return False

def test_get_salon_bookings():
    """Test getting salon's bookings as salon admin"""
    print_test("Testing Get Salon Bookings")
    
    headers = {
        "Authorization": f"Bearer {test_data['salon_admin']['token']}"
    }
    
    try:
        response = requests.get(f"{BASE_URL}/salon/my-bookings", headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"Retrieved {len(data)} booking(s) for salon")
            for booking in data:
                print_info(f"  - {booking['userName']} booked {booking['serviceName']} - Status: {booking['status']}")
            return True
        else:
            print_error(f"Get salon bookings failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during get salon bookings: {str(e)}")
        return False

def test_confirm_booking():
    """Test confirming a booking as salon admin"""
    print_test("Testing Booking Confirmation")
    
    if not test_data['bookings']:
        print_error("No bookings available to confirm")
        return False
    
    booking = test_data['bookings'][0]
    booking_id = booking['id']
    
    payload = {
        "status": "confirmed"
    }
    
    headers = {
        "Authorization": f"Bearer {test_data['salon_admin']['token']}"
    }
    
    try:
        response = requests.put(f"{BASE_URL}/bookings/{booking_id}", json=payload, headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"Booking confirmed: {data['serviceName']} - Status: {data['status']}")
            return True
        else:
            print_error(f"Booking confirmation failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during booking confirmation: {str(e)}")
        return False

def test_cancel_booking_by_user():
    """Test canceling a booking as user"""
    print_test("Testing Booking Cancellation by User")
    
    # Create another booking first
    if not test_data['services'] or len(test_data['services']) < 2:
        print_error("Not enough services to create another booking")
        return False
    
    service = test_data['services'][1]
    tomorrow = (datetime.now() + timedelta(days=2)).strftime('%Y-%m-%d')
    
    payload = {
        "salonId": test_data['salon']['id'],
        "serviceId": service['id'],
        "preferredDate": tomorrow,
        "preferredTime": "10:00",
        "notes": "Morning appointment"
    }
    
    headers = {
        "Authorization": f"Bearer {test_data['user']['token']}"
    }
    
    try:
        # Create booking
        response = requests.post(f"{BASE_URL}/bookings", json=payload, headers=headers)
        
        if response.status_code != 200:
            print_error(f"Failed to create booking for cancellation test: {response.text}")
            return False
        
        booking = response.json()
        booking_id = booking['id']
        
        # Cancel booking
        cancel_payload = {"status": "cancelled"}
        response = requests.put(f"{BASE_URL}/bookings/{booking_id}", json=cancel_payload, headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"Booking cancelled by user: {data['serviceName']} - Status: {data['status']}")
            return True
        else:
            print_error(f"Booking cancellation failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print_error(f"Exception during booking cancellation: {str(e)}")
        return False

# ============================================================================
# 5. AUTHORIZATION TESTS
# ============================================================================

def test_unauthorized_salon_creation():
    """Test that regular user cannot create salon"""
    print_test("Testing Authorization: User Cannot Create Salon")
    
    payload = {
        "name": "Unauthorized Salon",
        "location": "Test Location",
        "address": "123 Test St",
        "phone": "555-0000"
    }
    
    headers = {
        "Authorization": f"Bearer {test_data['user']['token']}"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/salons", json=payload, headers=headers)
        
        if response.status_code == 401:
            print_success("Correctly blocked: User cannot create salon (401)")
            return True
        else:
            print_error(f"Authorization check failed: Expected 401, got {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Exception during authorization test: {str(e)}")
        return False

def test_unauthorized_service_creation():
    """Test that regular user cannot create service"""
    print_test("Testing Authorization: User Cannot Create Service")
    
    payload = {
        "name": "Unauthorized Service",
        "price": 50,
        "duration": 30,
        "category": "Test"
    }
    
    headers = {
        "Authorization": f"Bearer {test_data['user']['token']}"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/services", json=payload, headers=headers)
        
        if response.status_code == 401:
            print_success("Correctly blocked: User cannot create service (401)")
            return True
        else:
            print_error(f"Authorization check failed: Expected 401, got {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Exception during authorization test: {str(e)}")
        return False

def test_unauthorized_booking_by_salon_admin():
    """Test that salon admin cannot create booking"""
    print_test("Testing Authorization: Salon Admin Cannot Create Booking")
    
    if not test_data['services']:
        print_error("No services available for test")
        return False
    
    service = test_data['services'][0]
    tomorrow = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
    
    payload = {
        "salonId": test_data['salon']['id'],
        "serviceId": service['id'],
        "preferredDate": tomorrow,
        "preferredTime": "15:00",
        "notes": "Test"
    }
    
    headers = {
        "Authorization": f"Bearer {test_data['salon_admin']['token']}"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/bookings", json=payload, headers=headers)
        
        if response.status_code == 401:
            print_success("Correctly blocked: Salon admin cannot create booking (401)")
            return True
        else:
            print_error(f"Authorization check failed: Expected 401, got {response.status_code}")
            return False
    except Exception as e:
        print_error(f"Exception during authorization test: {str(e)}")
        return False

# ============================================================================
# MAIN TEST RUNNER
# ============================================================================

def run_all_tests():
    """Run all tests and report results"""
    print("\n" + "="*80)
    print("MULTI-SALON MARKETPLACE - BACKEND API TEST SUITE")
    print("="*80 + "\n")
    
    results = {}
    
    # 1. Authentication Tests
    print("\n" + "-"*80)
    print("1. AUTHENTICATION TESTS")
    print("-"*80 + "\n")
    
    results['User Registration'] = test_register_user()
    results['Salon Admin Registration'] = test_register_salon_admin()
    results['User Login'] = test_login_user()
    results['Salon Admin Login'] = test_login_salon_admin()
    
    # 2. Salon Management Tests
    print("\n" + "-"*80)
    print("2. SALON MANAGEMENT TESTS")
    print("-"*80 + "\n")
    
    results['Create Salon'] = test_create_salon()
    results['Get My Salon'] = test_get_my_salon()
    results['Get All Salons'] = test_get_all_salons()
    results['Get Salon by ID'] = test_get_salon_by_id()
    
    # 3. Service Management Tests
    print("\n" + "-"*80)
    print("3. SERVICE MANAGEMENT TESTS")
    print("-"*80 + "\n")
    
    results['Create Services'] = test_create_services()
    results['Get My Services'] = test_get_my_services()
    results['Get Services by Salon'] = test_get_services_by_salon()
    results['Update Service'] = test_update_service()
    results['Deactivate Service'] = test_deactivate_service()
    results['Activate Service'] = test_activate_service()
    
    # 4. Booking Tests
    print("\n" + "-"*80)
    print("4. BOOKING TESTS")
    print("-"*80 + "\n")
    
    results['Create Booking'] = test_create_booking()
    results['Get User Bookings'] = test_get_user_bookings()
    results['Get Salon Bookings'] = test_get_salon_bookings()
    results['Confirm Booking'] = test_confirm_booking()
    results['Cancel Booking by User'] = test_cancel_booking_by_user()
    
    # 5. Authorization Tests
    print("\n" + "-"*80)
    print("5. AUTHORIZATION TESTS")
    print("-"*80 + "\n")
    
    results['Block User from Creating Salon'] = test_unauthorized_salon_creation()
    results['Block User from Creating Service'] = test_unauthorized_service_creation()
    results['Block Salon Admin from Booking'] = test_unauthorized_booking_by_salon_admin()
    
    # Summary
    print("\n" + "="*80)
    print("TEST SUMMARY")
    print("="*80 + "\n")
    
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    
    for test_name, result in results.items():
        status = f"{GREEN}PASS{RESET}" if result else f"{RED}FAIL{RESET}"
        print(f"{status} - {test_name}")
    
    print("\n" + "-"*80)
    print(f"Total: {passed}/{total} tests passed ({(passed/total)*100:.1f}%)")
    print("-"*80 + "\n")
    
    return passed == total

if __name__ == "__main__":
    try:
        success = run_all_tests()
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n\nTests interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n\nFatal error: {str(e)}")
        sys.exit(1)
