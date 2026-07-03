# VisionCare Pro - Testing & Validation Guide

## Complete Testing Procedures for All Features

---

## Table of Contents

1. [Pre-Testing Setup](#pre-testing-setup)
2. [Frontend Testing](#frontend-testing)
3. [Backend API Testing](#backend-api-testing)
4. [Integration Testing](#integration-testing)
5. [Payment Gateway Testing](#payment-gateway-testing)
6. [Performance Testing](#performance-testing)
7. [Security Testing](#security-testing)
8. [Test Scenarios & Workflows](#test-scenarios--workflows)
9. [Troubleshooting Tests](#troubleshooting-tests)

---

## Pre-Testing Setup

### 1. Start All Services

#### Using Docker (Recommended)
```bash
docker compose up --build
```

Expected output:
```
visioncare-postgres  | database system is ready to accept connections
visioncare-redis     | * Ready to accept connections
visioncare-backend   | Server running on port 5000
visioncare-frontend  | Ready in X.Xs
```

#### Manual Setup
```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev

# Terminal 3: Verify services
curl http://localhost:5000/api/health
curl http://localhost:3000
```

### 2. Access Points

| Service | URL |
|---------|-----|
| Frontend Application | http://localhost:3000 |
| Backend API | http://localhost:5000/api |
| Database | localhost:5432 |
| Redis Cache | localhost:6379 |

### 3. Test User Credentials

```
Patient User:
- Email: patient@test.com
- Password: password123

Doctor User:
- Email: doctor@test.com
- Password: password123

Admin User:
- Email: admin@test.com
- Password: password123
```

---

## Frontend Testing

### 1. Authentication Module Testing

#### Test 1.1: User Registration

```
Steps:
1. Open http://localhost:3000/login
2. Click "Register" link
3. Fill registration form:
   - First Name: John
   - Last Name: Doe
   - Email: john.doe@test.com
   - Password: Test@123456
   - Phone: 9876543210
   - Date of Birth: 15/01/1990
   - Gender: Male
   - Role: Patient
4. Click "Register"

Expected:
✓ Form validation passes
✓ Success message displayed
✓ Redirected to login page
✓ Can login with new credentials
```

#### Test 1.2: User Login

```
Steps:
1. Go to http://localhost:3000/login
2. Enter email: patient@test.com
3. Enter password: password123
4. Click "Login"

Expected:
✓ No validation errors
✓ User logged in successfully
✓ Redirected to home page
✓ User email visible in navbar
✓ Token stored in localStorage
```

Check localStorage:
```javascript
// Open DevTools Console (F12) and run:
localStorage.getItem('visioncare_access_token')  // Should return token
localStorage.getItem('visioncare_user')          // Should return user data
```

#### Test 1.3: User Logout

```
Steps:
1. While logged in, click user email in navbar
2. Click "Logout"

Expected:
✓ Redirected to login page
✓ localStorage cleared
✓ Cannot access protected pages without login
```

#### Test 1.4: Session Persistence

```
Steps:
1. Login with patient@test.com
2. Refresh page (F5)
3. Check navbar

Expected:
✓ User still logged in after refresh
✓ No need to login again
✓ User data persists
```

### 2. Profile Management Testing

#### Test 2.1: View Profile

```
Steps:
1. Login as patient
2. Click user email in navbar
3. Click "Profile"

Expected:
✓ Profile page loads
✓ Current user information displayed
✓ Email, phone, name visible
```

#### Test 2.2: Update Profile

```
Steps:
1. Go to Profile page
2. Update phone number: 9999999999
3. Update first name: Jane
4. Click "Save Changes"

Expected:
✓ Success message shown
✓ Data updated in profile
✓ Changes persist after page refresh
```

### 3. Appointments Module Testing

#### Test 3.1: View Available Appointments

```
Steps:
1. Click "Appointments" in navbar
2. Check "View My Appointments" section

Expected:
✓ List of appointments loads
✓ Shows appointment status
✓ Shows doctor name and date/time
```

#### Test 3.2: Book New Appointment

```
Steps:
1. In Appointments page, fill booking form:
   - Select Doctor: Dr. Smith (or available doctor)
   - Date: Select future date
   - Time: 10:30 AM
   - Type: In-person
   - Reason: Regular checkup
   - Notes: (Optional)
2. Click "Book Appointment"

Expected:
✓ Form validation passes
✓ New appointment created
✓ Appears in "My Appointments" list
✓ Status shows "Pending" or "Confirmed"
```

#### Test 3.3: Cancel Appointment

```
Steps:
1. Go to Appointments page
2. Find a pending appointment
3. Click "Cancel" button
4. Provide cancellation reason
5. Confirm cancellation

Expected:
✓ Appointment status changes to "Cancelled"
✓ Cancellation reason saved
✓ Cannot book on same date/time immediately
```

### 4. Product Catalog Testing

#### Test 4.1: Browse Products

```
Steps:
1. Click "Shop" in navbar
2. View product list

Expected:
✓ Products load with images
✓ Product cards display:
   - Product name
   - Price
   - Rating
   - Add to Cart button
✓ No broken images
```

#### Test 4.2: Search Products

```
Steps:
1. On Shop page, type in search box: "lens"
2. Products filter in real-time

Expected:
✓ Search results show only matching products
✓ Empty results show message if no matches
```

#### Test 4.3: View Product Details

```
Steps:
1. Click on any product card
2. View product detail page

Expected:
✓ Product detail page loads
✓ Shows:
   - Full product image
   - Description
   - Price
   - Stock status
   - Reviews (if any)
   - Add to Cart button
```

### 5. Shopping Cart Testing

#### Test 5.1: Add to Cart

```
Steps:
1. Go to Shop page
2. Click "Add to Cart" on a product
3. Check cart count in navbar

Expected:
✓ Item added to cart
✓ Cart count increments
✓ Success notification shows
```

#### Test 5.2: View Cart

```
Steps:
1. Click "Cart" in navbar

Expected:
✓ Cart page loads
✓ Shows all cart items:
   - Product name
   - Price
   - Quantity
   - Subtotal
✓ Total price calculated correctly
```

#### Test 5.3: Modify Cart Quantities

```
Steps:
1. On Cart page, increase quantity of item to 5
2. Decrease to 2
3. Check total price updates

Expected:
✓ Quantity updates immediately
✓ Total price recalculated
✓ Changes persist
```

#### Test 5.4: Remove from Cart

```
Steps:
1. On Cart page, click "Remove" on an item
2. Confirm removal

Expected:
✓ Item removed from cart
✓ Cart count decreases
✓ Total recalculated
✓ Empty cart message if no items left
```

#### Test 5.5: Clear Cart

```
Steps:
1. With items in cart, click "Clear Cart"
2. Confirm

Expected:
✓ All items removed
✓ Cart shows empty message
✓ Cart count shows 0
```

### 6. Checkout & Payment Testing

#### Test 6.1: Proceed to Checkout

```
Steps:
1. Add items to cart
2. Click "Proceed to Checkout"

Expected:
✓ Checkout page loads
✓ Shows order summary
✓ Shows shipping address form
✓ Shows payment method selection
```

#### Test 6.2: Enter Shipping Address

```
Steps:
1. Fill shipping address:
   - Street: 123 Main St
   - City: San Francisco
   - State: CA
   - Country: USA
   - Zip: 94105
2. Verify all fields

Expected:
✓ Address form accepts input
✓ Validation works for required fields
```

#### Test 6.3: Select Payment Method

```
Steps:
1. Choose payment method: Stripe or Razorpay
2. Review order total

Expected:
✓ Payment method selection works
✓ Order total displayed clearly
✓ Different payment gateways selectable
```

#### Test 6.4: Place Order

```
Steps:
1. Complete checkout form
2. Click "Place Order"

Expected:
✓ Order created successfully
✓ Order number generated
✓ Redirected to Orders page
✓ Cart cleared
✓ Order appears in order list
```

### 7. Orders Management Testing

#### Test 7.1: View Orders

```
Steps:
1. Click "Orders" in navbar

Expected:
✓ Orders page loads
✓ Shows list of user's orders
✓ Each order shows:
   - Order ID
   - Order date
   - Total amount
   - Order status
   - Payment status
```

#### Test 7.2: View Order Details

```
Steps:
1. On Orders page, click on an order ID

Expected:
✓ Order detail page loads
✓ Shows:
   - Order items with quantities
   - Shipping address
   - Payment information
   - Order timeline/status
```

### 8. Navbar & Navigation Testing

#### Test 8.1: Navigation Links

```
Steps:
1. Test each navbar link:
   - Appointments
   - Shop
   - Orders
   - Cart
   - Profile

Expected:
✓ Each link navigates correctly
✓ Pages load without errors
```

#### Test 8.2: Cart Count Display

```
Steps:
1. Add items to cart
2. Check navbar cart count
3. Navigate to different pages
4. Remove items

Expected:
✓ Cart count always accurate
✓ Updates in real-time
✓ Persists across page navigation
```

---

## Backend API Testing

### 1. Authentication API Tests

#### Test 1.1: Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@test.com",
    "password": "SecurePass123!",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "9876543210",
    "date_of_birth": "1990-01-15",
    "gender": "male",
    "role": "patient"
  }'

Expected Response:
✓ Status 201 (Created)
✓ Response includes user data
✓ Response includes accessToken
✓ Response includes refreshToken
```

#### Test 1.2: Login User
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@test.com",
    "password": "password123"
  }'

Expected Response:
✓ Status 200 (OK)
✓ Includes accessToken
✓ Includes refreshToken
✓ Includes user data
```

Save token for next requests:
```bash
TOKEN="<accessToken from response>"
```

#### Test 1.3: Refresh Token
```bash
curl -X POST http://localhost:5000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "<refreshToken from login>"
  }'

Expected Response:
✓ Status 200
✓ New accessToken issued
```

### 2. User API Tests

#### Test 2.1: Get Current User
```bash
curl http://localhost:5000/api/users/me \
  -H "Authorization: Bearer $TOKEN"

Expected Response:
✓ Status 200
✓ Returns user data
✓ Includes email, name, role
```

#### Test 2.2: Update User Profile
```bash
curl -X PUT http://localhost:5000/api/users/:id \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "first_name": "Jane",
    "phone": "9999999999"
  }'

Expected Response:
✓ Status 200
✓ Updated user data returned
✓ Changes persisted
```

### 3. Products API Tests

#### Test 3.1: Get All Products
```bash
curl http://localhost:5000/api/products

Expected Response:
✓ Status 200
✓ Array of products
✓ Each product has: id, name, price, category, image
```

#### Test 3.2: Get Single Product
```bash
curl http://localhost:5000/api/products/<productId>

Expected Response:
✓ Status 200
✓ Product details
✓ Includes description, stock, rating
```

#### Test 3.3: Filter Products
```bash
curl "http://localhost:5000/api/products?category=frames&minPrice=100&maxPrice=500"

Expected Response:
✓ Status 200
✓ Returns filtered products
✓ Only products matching criteria
```

### 4. Appointments API Tests

#### Test 4.1: Get Appointments
```bash
curl http://localhost:5000/api/appointments \
  -H "Authorization: Bearer $TOKEN"

Expected Response:
✓ Status 200
✓ Array of user appointments
```

#### Test 4.2: Create Appointment
```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "patient_id": "<patient_id>",
    "doctor_id": "<doctor_id>",
    "appointment_date": "2024-03-15",
    "appointment_time": "10:30",
    "type": "in-person",
    "reason": "Regular checkup"
  }'

Expected Response:
✓ Status 201 (Created)
✓ Returns created appointment
✓ Status: "pending"
```

#### Test 4.3: Update Appointment Status
```bash
curl -X PUT http://localhost:5000/api/appointments/<appointmentId> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "status": "confirmed"
  }'

Expected Response:
✓ Status 200
✓ Updated status returned
```

### 5. Orders API Tests

#### Test 5.1: Create Order
```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "patient_id": "<patient_id>",
    "items": [
      {
        "product_id": "<product_id>",
        "quantity": 2,
        "price": 99.99
      }
    ],
    "shipping_address": {
      "street": "123 Main St",
      "city": "San Francisco",
      "state": "CA",
      "country": "USA",
      "zip_code": "94105"
    },
    "total": 199.98
  }'

Expected Response:
✓ Status 201
✓ Order ID generated
✓ Status: "pending"
```

#### Test 5.2: Get Orders
```bash
curl http://localhost:5000/api/orders \
  -H "Authorization: Bearer $TOKEN"

Expected Response:
✓ Status 200
✓ Array of user orders
```

### 6. Payments API Tests

#### Test 6.1: Create Stripe Payment Intent
```bash
curl -X POST http://localhost:5000/api/payments/stripe/intent \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "order_id": "<order_id>",
    "currency": "usd"
  }'

Expected Response:
✓ Status 200
✓ clientSecret returned
✓ payment_intent_id returned
```

#### Test 6.2: Create Razorpay Order
```bash
curl -X POST http://localhost:5000/api/payments/razorpay/order \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "order_id": "<order_id>",
    "currency": "INR"
  }'

Expected Response:
✓ Status 200
✓ razorpay_order_id returned
✓ keyId returned
```

---

## Integration Testing

### 1. End-to-End User Flow

#### Workflow 1: Complete Purchase Flow

```
1. Register new user
   → Verify user created in database

2. Login
   → Verify token issued
   → Token stored correctly

3. Browse products
   → GET /api/products returns data

4. Add to cart
   → Cart state updates in Redux

5. Checkout
   → Create order via POST /api/orders
   → Verify order in database

6. Payment
   → Create payment intent
   → Order marked as "pending_payment"

7. View order
   → GET /api/orders shows order
   → Status updates reflected
```

#### Workflow 2: Appointment Booking Flow

```
1. Login as patient
   → User authenticated

2. View available doctors
   → GET /api/doctors returns list

3. Select time slot
   → GET /api/doctors/:id/availability

4. Book appointment
   → POST /api/appointments
   → Verify status = "pending"

5. Appointment confirmation
   → Status updates to "confirmed"
   → User sees update

6. Cancel if needed
   → DELETE /api/appointments/:id
   → Status = "cancelled"
```

### 2. Data Consistency Tests

```
Test: User can only see their own appointments
1. Login as patient1
2. Create appointment
3. Logout, login as patient2
4. Verify cannot see patient1's appointments

Expected: ✓ Pass - RBAC working
```

```
Test: Cart data persistence
1. Add item to cart
2. Refresh page
3. Check cart still has item

Expected: ✓ Pass - LocalStorage working
```

```
Test: Order reflects inventory
1. View product stock
2. Add to cart and checkout
3. Verify stock decremented

Expected: ✓ Pass - Stock management working
```

---

## Payment Gateway Testing

### 1. Stripe Testing (Development)

#### Test Stripe Payment Flow
```
1. Use test card: 4242 4242 4242 4242
2. Expiry: 12/25
3. CVC: 123
4. Name: Test User
5. Address: Any valid address

Expected:
✓ Payment intent created
✓ Webhook received
✓ Order status: "paid"
```

#### Stripe Test Cards
| Card Number | Result |
|-------------|--------|
| 4242 4242 4242 4242 | Payment succeeds |
| 4000 0000 0000 0002 | Card declined |
| 4000 0025 0000 3155 | Requires 3D Secure |

### 2. Razorpay Testing (Development)

#### Test Razorpay Payment Flow
```
1. Key: Use test key from dashboard
2. Amount: Use test amount (e.g., 100 INR)
3. Complete payment flow

Expected:
✓ Order created on Razorpay
✓ Signature verified
✓ Order marked as paid
```

#### Razorpay Test Credentials
```
Test Key ID: rzp_test_xxxxxxxxxxxx
Test Secret: xxxxxxxxxxxx
```

### 3. Webhook Testing

#### Stripe Webhook Verification
```bash
# Check webhook signature verification
curl -X POST http://localhost:5000/api/payments/stripe/webhook \
  -H "stripe-signature: <valid-signature>" \
  -d 'event_data'

Expected:
✓ Status 200
✓ Webhook processed successfully
```

---

## Performance Testing

### 1. Response Time Tests

```bash
# Test endpoint response time
time curl http://localhost:5000/api/products

Expected:
✓ < 500ms for GET requests
✓ < 1s for POST requests
```

### 2. Load Testing

Using Apache Bench:
```bash
# 1000 requests, 10 concurrent
ab -n 1000 -c 10 http://localhost:5000/api/products

Expected:
✓ Requests/sec > 100
✓ Failed requests = 0
```

### 3. Database Query Performance

```bash
# Check slow queries
psql -U postgres -d visioncare_dev -c "
SELECT query, mean_time FROM pg_stat_statements 
WHERE mean_time > 100 
ORDER BY mean_time DESC 
LIMIT 10;"
```

---

## Security Testing

### 1. Authentication Security

#### Test 1: Missing Token
```bash
curl http://localhost:5000/api/users/me
# Expected: 401 Unauthorized
```

#### Test 2: Invalid Token
```bash
curl http://localhost:5000/api/users/me \
  -H "Authorization: Bearer invalid_token"
# Expected: 401 Unauthorized
```

#### Test 3: Expired Token
```bash
# Manually modify token or wait for expiry
curl http://localhost:5000/api/users/me \
  -H "Authorization: Bearer expired_token"
# Expected: 401 Unauthorized
```

### 2. Authorization Testing

#### Test: Doctor Cannot Access Patient Data
```bash
# Login as doctor
TOKEN_DOCTOR=$(login as doctor)

# Try to access patient data
curl http://localhost:5000/api/patients/<patient_id> \
  -H "Authorization: Bearer $TOKEN_DOCTOR"

# Expected: 403 Forbidden
```

### 3. Data Validation Testing

#### Test: SQL Injection Prevention
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@test.com' OR '1'='1",
    "password": "test"
  }'

Expected:
✓ Validation error
✓ No database breach
```

#### Test: XSS Prevention
```bash
# Try to inject script in user input
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "first_name": "<script>alert(\"XSS\")</script>"
  }'

Expected:
✓ Script sanitized
✓ No malicious code executed
```

### 4. CORS Testing

```bash
# From different origin
curl -H "Origin: http://malicious.com" \
  -H "Access-Control-Request-Method: GET" \
  http://localhost:5000/api/products

Expected:
✓ Only http://localhost:3000 allowed
✓ Other origins rejected
```

---

## Test Scenarios & Workflows

### Scenario 1: New Patient Journey

```
⏱️ Duration: ~10 minutes

Steps:
1. Register → Create new user account
2. Login → Authenticate with credentials
3. Profile → Update personal information
4. Browse Doctors → View available doctors
5. Book Appointment → Schedule appointment
6. View Appointment → Confirm booking
7. Logout → End session

Validation Points:
✓ Data persists correctly
✓ All pages responsive
✓ No console errors
✓ Proper error messages
```

### Scenario 2: Complete Purchase Journey

```
⏱️ Duration: ~15 minutes

Steps:
1. Login as existing patient
2. Navigate to Shop
3. Search for products (e.g., "glasses")
4. View product details
5. Add multiple items to cart
6. View cart
7. Modify quantities
8. Proceed to checkout
9. Enter shipping address
10. Select payment gateway
11. Place order
12. View order confirmation
13. Check Orders page

Validation Points:
✓ Correct order total
✓ Stock updated correctly
✓ Order created in database
✓ Payment status pending
✓ Receipt/confirmation shown
```

### Scenario 3: Appointment Modification Journey

```
⏱️ Duration: ~5 minutes

Steps:
1. Login as patient
2. Go to Appointments
3. View upcoming appointments
4. Attempt to cancel appointment
5. Provide cancellation reason
6. Confirm cancellation
7. Verify status change
8. Verify cannot rebook same slot

Validation Points:
✓ Appointment marked cancelled
✓ Cancellation reason saved
✓ Slot released for doctor
✓ Patient notification sent
✓ Proper status transitions
```

---

## Troubleshooting Tests

### Issue 1: Backend Not Responding

```bash
# Test 1: Check if backend running
curl http://localhost:5000/api/health

# If fails:
docker compose logs backend
# Or: npm run dev (in backend directory)
```

### Issue 2: Database Connection Failed

```bash
# Test 1: Check PostgreSQL
psql -U postgres

# Test 2: Check connection string in .env
cat backend/.env | grep DATABASE_URL

# Test 3: Verify database exists
psql -U postgres -l | grep visioncare

# If all fails:
npm run db:reset
```

### Issue 3: Frontend Cannot Connect to Backend

```bash
# Test 1: Verify CORS origin
curl -H "Origin: http://localhost:3000" http://localhost:5000/api/health

# Test 2: Check .env
cat frontend/.env.local | grep NEXT_PUBLIC_API_URL

# Test 3: Browser console check
# F12 → Console → Look for CORS errors
```

### Issue 4: Payment Gateway Connection Failed

```bash
# Test 1: Check API keys
echo $STRIPE_API_KEY
echo $RAZORPAY_KEY_ID

# Test 2: Verify test mode keys (not live)
# Keys should start with test_ or sk_test_

# Test 3: Check backend logs
docker compose logs backend | grep -i stripe
```

---

## Test Checklist

### Pre-Release Checklist

- [ ] All registration flows tested
- [ ] All login flows tested
- [ ] All CRUD operations tested
- [ ] All API endpoints return correct status codes
- [ ] Authentication & Authorization working
- [ ] Cart functionality complete
- [ ] Checkout flow complete
- [ ] Payment gateway integration tested
- [ ] Database migrations working
- [ ] Error handling working
- [ ] All validation rules enforced
- [ ] CORS configured correctly
- [ ] Rate limiting working
- [ ] Request logging working
- [ ] No console errors
- [ ] All API responses properly formatted
- [ ] All frontend pages responsive
- [ ] All images loading
- [ ] Session persistence working
- [ ] Token refresh working
- [ ] Sensitive data not exposed in logs
- [ ] No XSS vulnerabilities
- [ ] No SQL injection vulnerabilities
- [ ] No CSRF vulnerabilities

---

## Reporting Test Results

### Test Report Template

```
Date: ___________
Tester: ___________
Build Version: ___________

### Summary
- Total Tests: __
- Passed: __
- Failed: __
- Warnings: __

### Test Results

#### Authentication
- [ ] Registration: PASS/FAIL
- [ ] Login: PASS/FAIL
- [ ] Logout: PASS/FAIL

#### Products
- [ ] List products: PASS/FAIL
- [ ] Search products: PASS/FAIL
- [ ] View details: PASS/FAIL

#### Appointments
- [ ] Book appointment: PASS/FAIL
- [ ] Cancel appointment: PASS/FAIL
- [ ] View appointments: PASS/FAIL

#### Payments
- [ ] Stripe payment: PASS/FAIL
- [ ] Razorpay payment: PASS/FAIL

### Issues Found
1. Issue: ___________
   Severity: Critical/High/Medium/Low
   Steps to Reproduce: ___________
   Expected: ___________
   Actual: ___________

### Sign-Off
Tester Signature: ___________
Status: Ready for Release / Hold for Fix
```

---

**Happy Testing! ✅**
