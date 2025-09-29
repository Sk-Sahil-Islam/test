# Testing the Client Credit Risk Dashboard

## Quick Test Guide

### 1. Start the Development Server
\`\`\`bash
npm run dev
\`\`\`

### 2. Open Browser
Navigate to: `http://localhost:3000`

### 3. Test the Application

#### Client Dashboard Page
- ✅ Should see 5 sample clients in a table
- ✅ Each client has an "Evaluate" button
- ✅ Table is responsive (try resizing browser)
- ✅ Stats cards show correct numbers
- ✅ Refresh button works

#### Evaluate a Client
- ✅ Click "Evaluate" on any client
- ✅ Should navigate to gauge result page
- ✅ Loading spinner appears for 2 seconds
- ✅ Gauge visualization shows with RAG colors
- ✅ Risk factors are displayed
- ✅ Recommendation is shown

#### Test Different Risk Levels
- **John Smith (TechCorp)** → Low Risk (Green)
- **Sarah Johnson (Global Manufacturing)** → Medium Risk (Amber)
- **Michael Chen (RetailMax)** → High Risk (Red)

#### Navigation
- ✅ Back button returns to client list
- ✅ Sidebar navigation works
- ✅ Mobile responsive navigation

### 4. Test Responsive Design
- ✅ Desktop: Full table layout
- ✅ Mobile: Card-based layout
- ✅ Gauge adjusts to screen size

### 5. Test Error Handling
- ✅ Network errors show appropriate messages
- ✅ Loading states work correctly

## Expected Behavior

### Client List
- Shows 5 sample clients
- Each has company, industry, credit limit
- Evaluate buttons are functional
- Stats cards show totals

### Gauge Visualization
- Custom SVG gauge with RAG colors
- Needle points to correct risk score
- Risk level badge shows appropriate color
- Score displayed prominently

### Risk Factors
- Detailed breakdown of evaluation factors
- Color-coded impact indicators
- Summary statistics at bottom

## Troubleshooting

If you encounter issues:

1. **Port already in use**: Change port in `vite.config.ts`
2. **Build errors**: Run `npm install` again
3. **Styling issues**: Ensure Tailwind CSS is properly configured

## Success Criteria

✅ All components render without errors
✅ Navigation works smoothly
✅ Gauge visualization is accurate
✅ Responsive design works on all screen sizes
✅ Mock data displays correctly
✅ Loading and error states work
✅ RAG color coding is implemented correctly
