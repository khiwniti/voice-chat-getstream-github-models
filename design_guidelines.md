# Vox Chat Assistant - Design Guidelines

## Design Approach

**Selected Framework**: Material Design with Linear-inspired refinements
- **Rationale**: Material Design provides excellent patterns for conversational interfaces and interactive feedback. Linear's typography and spacing principles add modern polish to the productivity-focused chat experience.

**Core Design Principles**:
1. **Conversational Clarity**: Every interaction should feel natural and immediate
2. **Ambient Intelligence**: UI adapts to user context (voice vs. text mode)
3. **Purposeful Motion**: Animations communicate state changes, not decoration
4. **Accessible Hierarchy**: Clear visual distinction between user, bot, and system messages

---

## Typography

**Font Families** (Google Fonts):
- Primary: 'Inter' (400, 500, 600, 700) - All UI text, chat messages, buttons
- Accent: 'Space Grotesk' (600, 700) - Main headings, hero title only

**Text Hierarchy**:
- Hero Title: 3xl/4xl, font-bold, Space Grotesk
- Section Headings: xl/2xl, font-semibold, Inter
- Feature Card Titles: lg/xl, font-semibold, Inter
- Body Text: sm/base, font-normal, Inter
- Chat Messages: sm, font-normal, Inter
- Microcopy/Labels: xs, font-medium, Inter
- Button Text: sm, font-medium, Inter

---

## Layout System

**Spacing Primitives**: Tailwind units 2, 4, 6, 8, 12
- Component internal padding: p-4, p-6
- Section spacing: py-12, py-16
- Grid gaps: gap-4, gap-6, gap-8
- Message spacing: space-y-4
- Chat input area: p-4

**Container Widths**:
- Landing content: max-w-6xl mx-auto
- Feature grid: max-w-6xl mx-auto
- Chat widget: w-96 (fixed width for consistency)
- Chat messages: max-w-[80%] (bot messages)

**Grid Patterns**:
- Feature cards: grid md:grid-cols-3 gap-6
- Mobile: Always single column (grid-cols-1)

---

## Landing Page Structure

### Hero Section
**Layout**: Centered, text-focused introduction (no hero image)
- Generous vertical padding: py-16 md:py-24
- Headline + subtitle stack with mb-4 spacing
- No background image - clean gradient overlay on body background
- Immediate value communication above fold

### Feature Cards Section
**Layout**: Three-column grid showcasing capabilities
- Card design: White elevated cards (shadow-lg) with hover lift (hover:scale-105)
- Each card contains:
  - Large icon (w-12 h-12) with semantic colors (blue/green/purple)
  - Feature title (xl, semibold)
  - Descriptive text (base, gray-600)
- Icons: Feather Icons (mic, message-circle, settings)
- Cards use rounded-lg corners
- Transform transition on hover for subtle interactivity

### Footer (Add)
**Components**:
- Quick links grid (2-column): About, Privacy, Terms, Contact
- Social media icons (Feather: github, twitter, linkedin)
- Newsletter signup: Email input + Subscribe button
- Copyright text with year
- Background: Subtle gradient from body to darker tone
- Padding: py-12 with max-w-6xl container

---

## Chat Widget Interface

### Chat Toggle Button (Floating FAB)
**Design**:
- Fixed position: bottom-6 right-6
- Circular button: rounded-full with p-4
- Gradient background: from-blue-500 to-blue-600
- Shadow: shadow-2xl for strong elevation
- Notification badge: Absolute positioned -top-1 -right-1, red-500 circular badge with count
- Icon: message-circle (w-6 h-6)
- Hover state: Scale to 110%, darker gradient

### Chat Container
**Dimensions**: w-96 h-[600px]
**Structure** (from top to bottom):

1. **Header Section**
   - Gradient background: from-blue-500 to-blue-600
   - Contains bot avatar (w-10 h-10 circular with online indicator)
   - Title: "Vox Assistant" (font-semibold)
   - Subtitle: "Always here to help" (xs, opacity-90)
   - Close button: top-right with hover:bg-white/20 state

2. **Messages Area**
   - Scrollable container: flex-1 overflow-y-auto
   - Background: gray-50 (lighter than widget background)
   - Padding: p-4
   - Message spacing: space-y-4

**Message Bubble Design**:
- Bot messages (left-aligned):
  - Avatar: w-8 h-8 circular blue-500 background with bot icon
  - Bubble: white background, rounded-lg, p-3, shadow-sm
  - Max width: max-w-[80%]
  - Text: sm size, gray-800
  
- User messages (right-aligned):
  - No avatar
  - Bubble: blue-500 background, rounded-lg, p-3
  - Max width: max-w-[80%]
  - Text: sm size, white
  - Aligned to right with ml-auto

3. **Voice Visualization Panel**
   - Shows when voice recording active
   - Wave bars: 7 vertical bars (w-1) with staggered animation
   - Blue-500 bars with varying heights (20px to 35px)
   - "Listening..." text centered below (sm, gray-500)
   - Border-top separator

4. **Input Area**
   - Background: white with border-top separator
   - Padding: p-4
   - Components row (flex items-center gap-2):
     - Voice button: p-3, gray-100 background, rounded-lg
     - Text input: flex-1, gray-100 background, rounded-lg, focus:ring-2 focus:ring-blue-500
     - Send button: p-3, blue-500 background, rounded-lg
   - Mode toggle buttons below (mt-3):
     - Active mode: blue-100 background with blue-600 text
     - Inactive mode: gray-100 background with gray-600 text
     - Both: rounded-lg with icon + text

---

## Component Library

### Buttons
**Primary Action**:
- Background: blue-500
- Hover: blue-600
- Text: white, font-medium, sm
- Padding: px-4 py-2 (or p-3 for icon-only)
- Border radius: rounded-lg
- Transition: All properties 300ms

**Secondary Action**:
- Background: gray-100
- Hover: gray-200
- Text: gray-600, font-medium, sm
- Same padding and radius as primary

**Icon Buttons**:
- Square or circular (p-3)
- Icon size: w-5 h-5

### Cards
**Elevated Cards** (Feature cards):
- Background: white
- Shadow: shadow-lg
- Border radius: rounded-lg
- Padding: p-6
- Hover: scale-105 transform with transition

**Chat Message Cards**:
- Background: white (bot) or blue-500 (user)
- Shadow: shadow-sm
- Border radius: rounded-lg
- Padding: p-3

### Icons
**Library**: Feather Icons via CDN
**Common Icons**:
- mic: Voice input
- message-circle: Chat/toggle button
- settings: Settings/customization
- bot: AI assistant avatar
- send: Send message
- x: Close actions
- type: Text mode indicator

**Sizes**: w-4 h-4 (small), w-5 h-5 (medium), w-6 h-6 (large), w-12 h-12 (feature cards)

### Form Inputs
**Text Input**:
- Background: gray-100
- Border: None (use background contrast)
- Focus state: ring-2 ring-blue-500
- Padding: px-4 py-2
- Border radius: rounded-lg
- Placeholder: gray-500

---

## Animations

**Use Sparingly - Only for State Communication**:

1. **Chat Widget Open/Close**: slide-up animation (0.3s ease-out)
2. **New Messages**: fade-in animation (0.3s ease-in-out)
3. **Voice Visualization**: Wave bars animate continuously during recording
4. **Notification Badge**: bounce-gentle (2s infinite)
5. **Card Hover**: scale-105 transform (smooth transition)
6. **Button Hover**: Background color transition only

**No Animations For**:
- Page scrolling effects
- Background movements
- Decorative elements
- Text reveals

---

## Images

**Hero Section**: No hero image - text-focused introduction maintains clean, professional aesthetic

**Feature Card Icons**: Use Feather Icons library (vector icons, not images)

**Bot Avatar**: Use icon-based avatar (bot icon within circular background) - no photograph needed

**Background Treatment**: Subtle gradient overlays on body background, no photographic backgrounds

---

## Dark Mode Adaptation

- All components implement dark mode variants
- Toggle class: 'dark' on html/body element
- Background progression: gray-50 → gray-900, white → gray-800
- Text: gray-800 → white, gray-600 → gray-300
- Borders: gray-200 → gray-700
- Maintain same spacing, sizing, and interactive patterns
- Gradient buttons remain vibrant in dark mode (same blue-500/600 gradient)