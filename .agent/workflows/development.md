---
description: How to run and develop the Ocean Fish Delivery project
---

# Ocean Fish Delivery - Development Workflow

## Prerequisites
- Node.js 18+
- npm

---

## Running Development Server

// turbo
1. Start the development server:
```bash
npm run dev
```

2. Open browser at `http://localhost:3000`

---

## Building for Production

// turbo
1. Build the project:
```bash
npm run build
```

// turbo
2. Start production server:
```bash
npm start
```
// turbo-all
1. Navigate to the page
2. Run the verification script
3. Take a screenshot
---

## Key URLs

| URL | Description |
|-----|-------------|
| `/` | Customer homepage |
| `/menu` | Fish menu |
| `/checkout` | Order checkout |
| `/track` | Order tracking |
| `/admin` | Admin login |
| `/admin/orders` | Order management |
| `/admin/customers` | CRM |
| `/admin/follow-ups` | Follow-ups |
| `/admin/analytics` | Analytics |
| `/admin/settings` | Settings (Evolution API) |
| `/driver/login` | Driver login |
| `/driver` | Driver dashboard |

---

## Admin Login
- Username: `admin`
- Password: Check `server/routes/admin.ts`

---

## Database
- SQLite database at `./database.sqlite`
- Schema defined in `server/database.ts`
- Auto-creates tables on first run

---

## Adding New Admin Page

1. Create component in `client/src/pages/admin/NewPage.tsx`
2. Import in `client/src/App.tsx`
3. Add route:
```tsx
<Route path="/admin/new-page">
  <ProtectedRoute component={NewPage} />
</Route>
```
4. Add nav item in `client/src/components/AdminLayout.tsx`:
```tsx
{ label: 'اسم الصفحة', href: '/admin/new-page', icon: IconName },
```

---

## Adding New API Endpoint

1. Create/edit route file in `server/routes/`
2. Register in `server/index.ts`:
```typescript
import newRoutes from "./routes/newApi.js";
app.use('/api/admin', newRoutes);
```

---

## Evolution API Setup

1. Go to `/admin/settings`
2. Enter:
   - API URL: Your Evolution instance URL
   - Instance Name: Your WhatsApp instance
   - API Key: Your API key
3. Click "Test Connection"
4. Enable and Save

---

## CRM Settings

| Setting | Value |
|---------|-------|
| Inactive Customer | 10 days without order |
| VIP Customer | 1000 EGP/week spend |