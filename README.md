# FixNow — Premium Location-Based Appliance Repair Marketplace

FixNow is a production-oriented, full-stack marketplace connecting homeowners needing appliance repairs with nearby certified independent technicians.

---

## 🎨 Visual Identity & Design System
- **Midnight Navy**: `#101C2C` (Brand sections & Navigation)
- **Secondary Navy**: `#172A42`
- **Electric Blue**: `#2563EB` (Primary interactions & CTAs)
- **Bright Blue**: `#3B82F6`
- **Fresh Mint**: `#28C99A` (Live availability & success states)
- **Soft Ivory**: `#F8FAFC` (Page canvas background)
- **Charcoal**: `#172033` (High-contrast typography)
- **Slate Gray**: `#718096`
- **Light Border**: `#E5EAF0`
- **Typography**: Manrope for bold structural headings; Inter for body typography.

---

## 🚀 Key Modules Built

### 1. Landing Page
- Sticky navigation with scroll-aware glassmorphism, responsive drawer, and active indicators.
- Authentic hero visual composition with location/PIN search bar and real-time live availability pill.
- Service cards across 8 categories: AC Repair, Refrigerator, Washing Machine, Television, Microwave, Geyser, Water Purifier, Electrical.
- 4-step interactive "How It Works" workflow.
- High-conversion technician recruitment section.
- Testimonials and accordion FAQ.

### 2. Multi-Role Unified Authentication
- Supabase Auth integration with role-based redirection.
- Automatic creation of Customer / Technician profiles.
- Unapproved technicians locked until admin clearance.
- **1-Click Instant Demo Login**: Switch seamlessly between Customer, Technician, and Superadmin roles without manual setup.

### 3. Customer Portal (`/customer`)
- **Customer Overview**: Active job status banner with real-time progress bar, assigned technician card with direct calling, and saved address selector.
- **7-Step Animated Booking Wizard**:
  1. Appliance category selection
  2. Specific issue/service
  3. Problem description & photo upload simulation
  4. Service address picker with new address modal
  5. Schedule date & available time slot
  6. Transparent fee review
  7. Animated booking confirmation with unique reference code
- **Interactive Live Tracking Timeline**:
  - Request Received → Finding Technician → Technician Assigned → On The Way → Arrived → Inspection Started → Estimate Submitted → Estimate Approved → Repair In Progress → Completed.
- **Quotation Approval**: Inspect technician diagnosis, itemized labour charges, and spare parts before approving.
- **Payments & Receipts**: Digital receipts with Razorpay online payment simulation or cash on visit.
- **Review System**: 5-star ratings and customer testimonials.

### 4. Technician Portal (`/technician`)
- **Online / Offline Toggle**: Instant availability state control.
- **Incoming Job Broadcasts**: Sound-alerted, location-filtered request cards with inspection fee and distance.
- **Field Workflow Engine**:
  - Open Google Maps navigation.
  - Mark Arrived at customer location.
  - Start Appliance Diagnostics.
  - Submit itemized Repair Estimate with custom labour and spare parts.
  - Wait for customer approval notification.
  - Complete repair and trigger payment settlement.
- **Earnings & Payouts**: Real gross service revenue, platform take-rate deduction, net take-home, and instant UPI/bank withdrawal modal.

### 5. Admin Control Center (`/admin`)
- **Operations Dashboard**: Real-time platform GMV, active jobs, completed jobs, and weekly booking volume bar chart.
- **Technician Document Approvals**: Review candidate photo ID and HVAC trade certificates, with 1-click Approve, Reject, or Suspend controls.
- **Commission Management**: Configurable platform take rate with live revenue calculation previews.
- **Service & Pricing Catalog**: Configure base inspection fees and appliance categories.
- **Audit Reports & Customer Complaints**: Dispute resolution and audit logs.

---

## 🗄️ Database & Schema (`src/lib/schema.sql`)
Includes PostgreSQL tables with Row Level Security (RLS) policies, foreign keys, and trigger automation:
- `profiles`
- `customer_addresses`
- `appliance_categories`
- `services`
- `technician_profiles`
- `technician_skills`
- `bookings`
- `booking_status_history`
- `repair_estimates`
- `estimate_items`
- `payments`
- `technician_earnings`
- `technician_withdrawals`
- `reviews`
- `notifications`
- `complaints`
- `platform_settings`

---

## 🛠️ Local Development & Running the App

```bash
cd c:\Projects\Web-Apps\fixnow
npm run dev
```

Visit `http://localhost:5173` to test the application.
