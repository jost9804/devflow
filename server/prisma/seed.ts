import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const joseHash = await bcrypt.hash('admin123', 10)
  const santiagoHash = await bcrypt.hash('dev123', 10)

  const jose = await prisma.user.upsert({
    where: { email: 'jose@sprintboard.io' },
    update: {},
    create: {
      name: 'Jose Sierra',
      email: 'jose@sprintboard.io',
      passwordHash: joseHash,
      role: 'ADMIN',
      title: 'Senior Frontend Developer',
    },
  })

  const santiago = await prisma.user.upsert({
    where: { email: 'santiago@sprintboard.io' },
    update: {},
    create: {
      name: 'Santiago',
      email: 'santiago@sprintboard.io',
      passwordHash: santiagoHash,
      role: 'JUNIOR',
      title: 'Systems Technician',
    },
  })

  const project = await prisma.project.upsert({
    where: { id: 'project-devflow' },
    update: {},
    create: {
      id: 'project-devflow',
      name: 'SprintBoard Platform',
      description: 'Internal project management and task tracking platform',
      color: '#6366f1',
    },
  })

  const tasks = [
    {
      title: 'Implement virtualized list for task board performance',
      description: 'The Kanban board renders all task cards at once causing performance issues with large datasets. Implement react-window or a similar virtualization solution to only render visible cards. The board should handle 500+ tasks without frame drops.',
      acceptanceCriteria: '1. Board renders smoothly with 500+ tasks\n2. Scroll performance maintains 60fps\n3. Virtual list preserves drag-and-drop functionality\n4. No visible flicker on scroll',
      technicalNotes: 'Use react-window FixedSizeList. Integrate with @hello-pangea/dnd using the workaround for virtualized lists.',
      status: 'DONE',
      priority: 'HIGH',
      technology: 'REACT',
      estimatedHours: 8,
      storyPoints: 8,
      isAIGenerated: false,
      assigneeId: jose.id,
      createdById: jose.id,
    },
    {
      title: 'Build reusable DataTable component with sorting and pagination',
      description: 'Create a generic DataTable component that can be used across the application. It should support column sorting, client-side pagination, row selection, and custom cell renderers. Must be fully typed with TypeScript generics.',
      acceptanceCriteria: '1. Supports generic row type via TypeScript generics\n2. Column sorting works on click with visual indicator\n3. Pagination shows correct page count and navigation\n4. Row selection emits selected rows to parent\n5. Custom cell renderers work via column definition',
      technicalNotes: 'Use TanStack Table (formerly react-table) v8 for headless table logic. Style with Tailwind.',
      status: 'DONE',
      priority: 'MEDIUM',
      technology: 'REACT',
      estimatedHours: 6,
      storyPoints: 5,
      isAIGenerated: false,
      assigneeId: jose.id,
      createdById: jose.id,
    },
    {
      title: 'Implement Angular standalone AuthGuard with JWT refresh',
      description: 'Migrate the existing module-based AuthGuard to a standalone Angular functional guard. Add JWT token refresh logic: when a 401 response is received, automatically attempt to refresh using the refresh token endpoint. Queue failed requests and retry them after successful refresh.',
      acceptanceCriteria: '1. Guard is a functional standalone guard (no class-based)\n2. JWT refresh triggers on 401 responses via HTTP interceptor\n3. Failed requests are queued and retried after refresh\n4. Refresh failure redirects to login and clears storage\n5. Guard protects all authenticated routes',
      technicalNotes: 'Use Angular 17 functional guards. HTTP interceptor with RxJS BehaviorSubject for token refresh coordination.',
      status: 'IN_REVIEW',
      priority: 'CRITICAL',
      technology: 'ANGULAR',
      estimatedHours: 10,
      storyPoints: 8,
      isAIGenerated: true,
      assigneeId: jose.id,
      createdById: jose.id,
    },
    {
      title: 'Create skeleton loading states for Dashboard metrics cards',
      description: 'Replace the current loading spinner on the dashboard with skeleton screens that match the exact layout of the metric cards. This improves perceived performance and reduces layout shift. The skeleton should animate with a shimmer effect.',
      acceptanceCriteria: '1. Skeleton matches exact dimensions of loaded cards\n2. Shimmer animation runs smoothly\n3. Transitions from skeleton to content without layout shift\n4. Works on all 4 metric card variants',
      technicalNotes: 'Use shadcn/ui Skeleton component. Wrap with Suspense boundaries.',
      status: 'IN_PROGRESS',
      priority: 'MEDIUM',
      technology: 'REACT',
      estimatedHours: 3,
      storyPoints: 2,
      isAIGenerated: true,
      assigneeId: santiago.id,
      createdById: jose.id,
    },
    {
      title: 'Add drag-and-drop task reordering within Kanban columns',
      description: 'Currently tasks can only be moved between columns. Add the ability to reorder tasks within the same column by dragging. The order should be persisted to the database and restored on page reload.',
      acceptanceCriteria: '1. Tasks can be dragged within the same column to reorder\n2. Visual indicator shows drop position\n3. Order persists after page reload\n4. API endpoint accepts and stores order index\n5. Optimistic update prevents UI flicker during save',
      technicalNotes: 'Add `order` field to Task model. Use @hello-pangea/dnd onDragEnd to detect same-column moves.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      technology: 'REACT',
      estimatedHours: 6,
      storyPoints: 5,
      isAIGenerated: false,
      assigneeId: jose.id,
      createdById: jose.id,
    },
    {
      title: 'Implement Angular reactive form for task creation with validation',
      description: 'Build a task creation form using Angular Reactive Forms. The form should include all task fields (title, description, priority, technology, estimated hours, assignee). Add real-time validation with custom validators and display inline error messages.',
      acceptanceCriteria: '1. All task fields are included with proper controls\n2. Title required, min 10 chars, max 100 chars\n3. Estimated hours between 1 and 40\n4. Real-time validation feedback on blur\n5. Submit button disabled while form is invalid\n6. Successful submission closes dialog and refreshes list',
      technicalNotes: 'Use ReactiveFormsModule with FormBuilder. Custom validator for hours range. Integrate with task API service.',
      status: 'BACKLOG',
      priority: 'MEDIUM',
      technology: 'ANGULAR',
      estimatedHours: 5,
      storyPoints: 5,
      isAIGenerated: true,
      assigneeId: santiago.id,
      createdById: jose.id,
    },
    {
      title: 'Add dark mode toggle with system preference detection',
      description: 'Implement a theme toggle that supports light mode, dark mode, and system preference auto-detection. The selected theme should persist in localStorage and be applied immediately on page load to prevent flash of incorrect theme.',
      acceptanceCriteria: '1. Toggle supports Light / Dark / System options\n2. System option follows OS preference in real time\n3. Selection persists across sessions\n4. No flash of wrong theme on load\n5. Toggle accessible via keyboard',
      technicalNotes: 'Read prefers-color-scheme media query. Store in localStorage. Apply class on document root before React renders.',
      status: 'BACKLOG',
      priority: 'LOW',
      technology: 'REACT',
      estimatedHours: 4,
      storyPoints: 3,
      isAIGenerated: false,
      assigneeId: null,
      createdById: jose.id,
    },
    {
      title: 'Implement infinite scroll for task list view',
      description: 'Replace the current pagination on the task list page with infinite scroll. Use Intersection Observer API to detect when the user reaches the bottom of the list and fetch the next page. Integrate with TanStack Query useInfiniteQuery.',
      acceptanceCriteria: '1. Next page loads automatically when user scrolls near bottom\n2. Loading indicator shown during fetch\n3. End of list message shown when all tasks are loaded\n4. Error state with retry button on fetch failure\n5. Scroll position preserved on back navigation',
      technicalNotes: 'Use useInfiniteQuery from TanStack Query. IntersectionObserver with useRef for trigger element.',
      status: 'BACKLOG',
      priority: 'MEDIUM',
      technology: 'REACT',
      estimatedHours: 5,
      storyPoints: 5,
      isAIGenerated: true,
      assigneeId: null,
      createdById: jose.id,
    },
    {
      title: 'Build Angular signals-based state management for task filters',
      description: 'Refactor the task filter state from a service with BehaviorSubjects to Angular signals. Create a computed signal that derives the filtered task list from the raw data and active filters. The filter state should sync with URL query params.',
      acceptanceCriteria: '1. Filter state uses Angular signals (not BehaviorSubjects)\n2. Filtered list is a computed signal that updates reactively\n3. Active filters are reflected in URL query params\n4. Sharing the URL with filters restores the exact filter state\n5. All existing filter functionality preserved',
      technicalNotes: 'Angular 17+ signals API. Use toSignal() for URL params. ActivatedRoute queryParams as signal.',
      status: 'BACKLOG',
      priority: 'HIGH',
      technology: 'ANGULAR',
      estimatedHours: 7,
      storyPoints: 8,
      isAIGenerated: true,
      assigneeId: null,
      createdById: jose.id,
    },
    {
      title: 'Add keyboard shortcuts for common board actions',
      description: 'Implement keyboard shortcuts to speed up task management: N for new task, F to focus search, Escape to close modals, arrow keys to navigate between tasks, Enter to open selected task. Show a shortcuts help modal with Shift+?.',
      acceptanceCriteria: '1. N opens new task dialog when not in an input\n2. F focuses the search/filter input\n3. Escape closes any open modal or dialog\n4. Shift+? shows shortcuts reference modal\n5. Shortcuts do not trigger when user is typing in inputs',
      technicalNotes: 'Global keydown listener via useEffect. Detect if focus is on interactive element before triggering.',
      status: 'BACKLOG',
      priority: 'LOW',
      technology: 'REACT',
      estimatedHours: 4,
      storyPoints: 3,
      isAIGenerated: false,
      assigneeId: null,
      createdById: jose.id,
    },
    {
      title: 'Implement real-time notifications with Server-Sent Events',
      description: 'Replace the current polling-based notifications with Server-Sent Events (SSE) for real-time delivery. When a task is assigned to a user or a comment is added to their task, they should receive a notification instantly without polling.',
      acceptanceCriteria: '1. Notifications appear within 1 second of the triggering action\n2. SSE connection auto-reconnects on disconnect\n3. Notification bell badge updates in real time\n4. Notifications persist in database and load on page refresh\n5. Connection is user-specific (only receives own notifications)',
      technicalNotes: 'Express SSE endpoint with response.write(). EventSource on client. Store connections in a Map by userId.',
      status: 'BACKLOG',
      priority: 'MEDIUM',
      technology: 'REACT',
      estimatedHours: 10,
      storyPoints: 8,
      isAIGenerated: false,
      assigneeId: null,
      createdById: jose.id,
    },
    {
      title: 'Create Angular PipeTransform for task status localization',
      description: 'Build a reusable Angular pipe that transforms task status enum values to localized display strings and color classes. The pipe should support multiple languages and be pure for optimal performance.',
      acceptanceCriteria: '1. Pipe transforms BACKLOG → "Pendiente", IN_PROGRESS → "En progreso", etc.\n2. Pipe is pure (no side effects, cached by Angular)\n3. Color class variant: pipe returns Tailwind class string for status color\n4. Works in templates: {{ task.status | taskStatus }}\n5. Unit tests cover all status values',
      technicalNotes: 'Implement PipeTransform. Use injection token for locale. Mark as pure: true in decorator.',
      status: 'DONE',
      priority: 'LOW',
      technology: 'ANGULAR',
      estimatedHours: 2,
      storyPoints: 2,
      isAIGenerated: true,
      assigneeId: santiago.id,
      createdById: jose.id,
    },
  ]

  for (const taskData of tasks) {
    await prisma.task.create({
      data: {
        ...taskData,
        projectId: project.id,
      },
    })
  }

  console.log('Seed completado: 2 usuarios, 1 proyecto, 12 tareas')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
