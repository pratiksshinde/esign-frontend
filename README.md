# ContractSign — Frontend

## Tech Stack
- React 18 + TypeScript + Vite
- Material UI (MUI) v5 — Navy + Gold theme
- React Hook Form + Zod validation
- TanStack Query v5 (react-query)
- Zustand state management
- Axios with JWT refresh interceptor
- react-dropzone for PDF uploads
- pdfjs-dist for PDF rendering
- react-router-dom v6

## Project Structure

```
src/
├── api/              # Axios API layer
│   ├── client.ts     # Axios instance + token refresh interceptor
│   ├── auth.ts       # Auth endpoints
│   ├── transactions.ts
│   ├── documents.ts
│   └── users.ts
├── components/
│   ├── common/       # Shared components
│   │   ├── AppLayout.tsx
│   │   ├── Sidebar.tsx       # Collapsible nav with role-based items
│   │   ├── TopBar.tsx        # Breadcrumb header
│   │   ├── ProtectedRoute.tsx
│   │   ├── StatusChip.tsx
│   │   ├── RoleBadge.tsx
│   │   ├── LoadingStates.tsx
│   │   └── ConfirmDialog.tsx
│   ├── documents/
│   │   ├── DocumentUploadPanel.tsx   # Upload + delete + tag trigger
│   │   └── pdf-designer/
│   │       └── PdfTagDesigner.tsx    # Full drag/drop/resize PDF tag designer
│   └── workflow/
│       └── SigningWorkflow.tsx       # 4-step stepper with action panels
├── hooks/
│   └── useDebounce.ts
├── pages/
│   ├── LoginPage.tsx
│   ├── DashboardPage.tsx
│   ├── TransactionsListPage.tsx
│   ├── CreateTransactionPage.tsx    # Property search autocomplete
│   ├── TransactionDetailPage.tsx    # Tabs: docs / workflow / audit
│   ├── UsersPage.tsx
│   ├── TemplatesPage.tsx
│   └── AuditLogsPage.tsx
├── store/
│   ├── authStore.ts   # Zustand + persist
│   └── uiStore.ts     # Sidebar open/close
├── types/
│   └── index.ts       # All TypeScript interfaces
├── theme.ts           # MUI deep-navy + warm-gold theme
└── App.tsx            # Routes + providers
```

## Setup

```bash
npm install
# Copy .env.example to .env and set VITE_API_URL
npm run dev         # http://localhost:3000
npm run build       # Production build
npm run type-check  # Zero errors guaranteed
```

## Key Features

### PDF Tag Designer
- Renders all PDF pages via pdfjs-dist
- Click to place tags (Signature / Initials / Date / Text / Checkbox)
- Drag tags to reposition
- Resize via corner handle
- Delete via ✕ button
- Assign tag to role (Buyer Agent / Buyer / Seller Agent / Seller)
- Saves tag coordinates (% of page dimensions) to backend

### Signing Workflow
- 4-step stepper: Buyer Agent → Buyer → Seller Agent → Seller
- Role-based action panels — only active signer can act
- Seller Agent can update seller email + forward package
- Auto-polls transaction status every 30s

### Role-Based Access
- Admin: full access, user management, audit logs
- Buyer Agent: create transactions, upload docs, place tags, sign
- Buyer: review + sign assigned fields
- Seller Agent: review + sign + update seller email + forward
- Seller: review + sign
