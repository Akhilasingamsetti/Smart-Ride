# MBU Auto Booking Platform - Design Guidelines

## Design Approach
**Selected Approach**: Reference-Based Design inspired by ride-sharing leaders (Uber, Ola) and campus utility apps
**Justification**: This is an experience-focused, mobile-first platform where trust, efficiency, and real-time information are critical for user adoption.

## Core Design Elements

### A. Color Palette
**Primary Colors (Dark Mode)**:
- Primary Blue: 210 85% 45% (trust, reliability)
- Background: 220 15% 8% (deep charcoal)
- Surface: 220 12% 12% (elevated cards)
- Text Primary: 0 0% 95% (high contrast)

**Primary Colors (Light Mode)**:
- Primary Blue: 210 85% 50% 
- Background: 0 0% 98% (clean white)
- Surface: 0 0% 100% (pure white cards)
- Text Primary: 220 15% 15%

**Accent Colors**:
- Success Green: 142 65% 45% (confirmed bookings)
- Warning Orange: 35 85% 55% (pending status)
- Error Red: 0 75% 55% (cancellations)

### B. Typography
**Font Stack**: Inter (Google Fonts) for excellent mobile readability
- Headings: 600-700 weight, sizes from text-lg to text-3xl
- Body: 400-500 weight, text-sm to text-base
- UI Labels: 500 weight, text-xs to text-sm

### C. Layout System
**Spacing Units**: Tailwind units 2, 4, 6, 8, 12 for consistent rhythm
- Tight spacing: p-2, m-2 (mobile components)
- Standard spacing: p-4, m-4 (cards, sections)
- Generous spacing: p-6, p-8 (hero areas, major sections)

### D. Component Library

**Navigation**: 
- Fixed bottom tab bar for mobile (5 core sections)
- Sticky top header with location and profile access

**Core Components**:
- **Auto Cards**: Compact cards showing driver photo, rating, ETA, fare with clear CTA buttons
- **Map Interface**: Full-screen map with auto markers, route visualization, and overlay controls
- **Booking Flow**: Step-by-step wizard with progress indicators
- **Status Tracker**: Real-time status cards with color-coded states
- **Fare Calculator**: Interactive slider/input with instant fare updates

**Forms**:
- Single-column mobile-optimized layouts
- Large touch targets (min 44px)
- Inline validation with contextual messaging

**Data Displays**:
- Trip history with expandable detail cards
- Driver ratings with star components
- Real-time vacancy indicators with live count updates

### E. Mobile-First Considerations
- Touch-friendly 44px minimum tap targets
- Thumb-zone optimized primary actions
- Swipe gestures for booking actions
- GPS integration for automatic location detection
- Offline state handling for poor connectivity

## Key Interaction Patterns
- **Quick Book**: One-tap booking for frequent destinations
- **Live Tracking**: Real-time auto position updates every 10 seconds  
- **Smart Notifications**: Push alerts for booking confirmations, driver arrivals
- **Demand Indicators**: Visual heat maps showing busy areas/times

## Images
**Hero Section**: Campus gateway image with students boarding autos (authentic, warm lighting)
**Driver Profiles**: Professional headshots in circular frames
**Destination Cards**: Small thumbnail images of popular locations (Tirupati temple, railway station, mall exteriors)
**Empty States**: Friendly illustrations for no available autos, completed trips

This design prioritizes trust-building, real-time information clarity, and mobile efficiency while maintaining the familiar patterns that make ride-booking apps intuitive for students and drivers.