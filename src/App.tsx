import { useState } from 'react'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { PreferencesProvider } from './contexts/PreferencesContext'
import { FeedbackProvider, useQuickFeedback } from './contexts/FeedbackContext'

import LoginPage from './components/LoginPage'
import RegisterPage from './components/RegisterPage'
import HomeScreen from './components/HomeScreen'
import MicroTasksFlow from './components/MicroTasksFlow'
import SettingsScreen from './components/SettingsScreen'
import SubscriptionsScreen from './components/SubscriptionsScreen'
import StatisticsScreen from './components/StatisticsScreen'
import { sampleMicroTasks } from './data/sampleData'
import type { MicroTask } from './types'
import type { TaskCreationData } from './components/AddTaskDialog'
import type { CreateTeamRequest, TeamState, Team, TeamTodo, TeamActivity, CreateTeamTodoRequest } from './types/teams'
import './App.css'

// Define Todo type locally for now
interface Todo {
  id: string;
  raw_text: string;
  notes?: string;
  source: 'manual' | 'voice' | 'platform';
  priority: 'low' | 'medium' | 'high';
  category?: string;
  created_at: Date;
  status: 'pending' | 'processing' | 'ready' | 'active';
  extracted_tasks?: MicroTask[];
}

type AppView = 'home' | 'micro-tasks' | 'settings' | 'subscriptions' | 'statistics';
type AuthView = 'login' | 'register';

// Main app content that requires authentication
function AppContent() {
  const { authState } = useAuth()
  const feedback = useQuickFeedback()
  const [authView, setAuthView] = useState<AuthView>('login')
  const [microTasks, setMicroTasks] = useState<MicroTask[]>(sampleMicroTasks)
  const [todos, setTodos] = useState<Todo[]>([])
  const [currentView, setCurrentView] = useState<AppView>('home')
  const [teamState, setTeamState] = useState<TeamState>({
    currentTeam: null,
    isOnboardingComplete: false,
    hasTeam: false
  })
  const [teamTodos, setTeamTodos] = useState<TeamTodo[]>([])
  const [teamActivities, setTeamActivities] = useState<TeamActivity[]>([])
  const [_activeTodoId, setActiveTodoId] = useState<string | null>(null)

  // Show authentication screens if user is not authenticated
  if (!authState.isAuthenticated) {
    if (authView === 'register') {
      return (
        <RegisterPage
          onNavigateToLogin={() => setAuthView('login')}
        />
      )
    }

    return (
      <LoginPage
        onNavigateToRegister={() => setAuthView('register')}
      />
    )
  }

  const handleItemComplete = (id: string) => {
    setMicroTasks(prev =>
      prev.map(task =>
        task.id === id ? { ...task, completed: true, completedAt: new Date() } : task
      )
    )

    // Trigger success feedback with haptic
    feedback.taskCompleted('تم إنجاز المهمة!')
  }

  const handleItemUpdate = (updatedItem: MicroTask) => {
    setMicroTasks(prev =>
      prev.map(task =>
        task.id === updatedItem.id ? updatedItem : task
      )
    )
  }

  const handleAddTodo = async (taskData: TaskCreationData) => {
    // Create a new todo
    const newTodo: Todo = {
      id: `todo-${Date.now()}`,
      raw_text: taskData.raw_text,
      notes: taskData.notes,
      source: taskData.source,
      priority: taskData.priority || 'medium',
      category: taskData.category,
      created_at: new Date(),
      status: 'ready' // For demo, mark as ready immediately
    }

    setTodos(prev => [...prev, newTodo])

    // Trigger success feedback
    feedback.taskAdded('تم إضافة المهمة بنجاح')

    // In a real app, you would:
    // 1. Send to server: POST /tasks/create
    // 2. Server extracts micro-tasks from raw_text
    // 3. Server returns structured micro-tasks
    // 4. Update the todo with extracted_tasks
  }

  const handleStartMicroTasks = (todoId?: string) => {
    if (todoId) {
      setActiveTodoId(todoId)
      // In a real app, load the micro-tasks for this todo
      // For now, use sample data
    }
    setCurrentView('micro-tasks')
  }

  const handleCloseMicroTasks = () => {
    setCurrentView('home')
    setActiveTodoId(null)
  }

  const handleNavigateToSettings = () => {
    setCurrentView('settings')
  }

  const handleNavigateToSubscriptions = () => {
    setCurrentView('subscriptions')
  }

  const handleNavigateToStatistics = () => {
    setCurrentView('statistics')
  }

  const handleBackToHome = () => {
    setCurrentView('home')
  }

  const getCurrentTask = (): MicroTask | null => {
    const currentTask = microTasks.find(task => !task.completed)
    return currentTask || null
  }

  const handleCreateTeam = async (teamData: CreateTeamRequest, members: string[]) => {
    // In a real app, this would call the API:
    // const team = await POST('/teams', teamData)
    // const invites = await POST(`/teams/${team.id}/members:batchAdd`, { emails: members })

    // For demo, create mock team
    const mockTeam: Team = {
      id: `team-${Date.now()}`,
      name: teamData.name,
      description: teamData.description,
      createdAt: new Date(),
      updatedAt: new Date(),
      members: [{
        id: 'current-user',
        name: 'المستخدم الحالي',
        email: 'user@example.com',
        role: 'owner',
        lastActive: new Date(),
        status: 'online'
      }],
      ownerId: 'current-user'
    }

    setTeamState({
      currentTeam: mockTeam,
      isOnboardingComplete: true,
      hasTeam: true
    })

    // Trigger success feedback
    feedback.teamJoined()

    console.log('Team created:', mockTeam)
    console.log('Members to invite:', members)

    // Add initial activity
    const initialActivity: TeamActivity = {
      id: `activity-${Date.now()}`,
      teamId: mockTeam.id,
      memberId: 'current-user',
      memberName: 'المستخدم الحالي',
      type: 'member_joined',
      description: 'قام بإنشاء الفريق',
      timestamp: new Date()
    }
    setTeamActivities([initialActivity])
  }

  const handleAssignTodo = (todoData: CreateTeamTodoRequest) => {
    if (!teamState.currentTeam) return

    const assignee = teamState.currentTeam.members.find(m => m.id === todoData.assigneeId)
    if (!assignee) return

    const newTodo: TeamTodo = {
      id: `todo-${Date.now()}`,
      teamId: teamState.currentTeam.id,
      title: todoData.title,
      description: todoData.description,
      assigneeId: todoData.assigneeId,
      assigneeName: assignee.name,
      createdBy: {
        id: 'current-user',
        name: 'المستخدم الحالي'
      },
      priority: todoData.priority || 'medium',
      status: 'pending',
      dueDate: todoData.dueDate,
      createdAt: new Date(),
      notes: todoData.notes
    }

    setTeamTodos(prev => [...prev, newTodo])

    // Trigger success feedback
    feedback.success()

    // Add activity
    const activity: TeamActivity = {
      id: `activity-${Date.now()}`,
      teamId: teamState.currentTeam.id,
      memberId: 'current-user',
      memberName: 'المستخدم الحالي',
      type: 'todo_assigned',
      description: `قام بإسناد مهمة "${newTodo.title}" إلى ${assignee.name}`,
      timestamp: new Date(),
      metadata: {
        todoId: newTodo.id,
        todoTitle: newTodo.title
      }
    }
    setTeamActivities(prev => [activity, ...prev])

    console.log('Todo assigned:', newTodo)
  }

  const handleInviteMembers = () => {
    // In a real app, this would open an invite dialog
    console.log('Opening invite members dialog...')
    // For demo, just log
    alert('سيتم إضافة ميزة دعوة الأعضاء قريباً')
  }

  if (currentView === 'micro-tasks') {
    return (
      <MicroTasksFlow
        tasks={microTasks}
        onClose={handleCloseMicroTasks}
        onTaskComplete={handleItemComplete}
        onTaskUpdate={handleItemUpdate}
      />
    )
  }

  if (currentView === 'settings') {
    return (
      <SettingsScreen
        onBack={handleBackToHome}
      />
    )
  }

  if (currentView === 'subscriptions') {
    return (
      <SubscriptionsScreen
        onBack={handleBackToHome}
      />
    )
  }

  if (currentView === 'statistics') {
    return (
      <StatisticsScreen
        onBack={handleBackToHome}
      />
    )
  }

  return (
    <HomeScreen
      currentTask={getCurrentTask()}
      onStartMicroTasks={handleStartMicroTasks}
      todos={todos}
      onAddTodo={handleAddTodo}
      teamState={teamState}
      onCreateTeam={handleCreateTeam}
      teamTodos={teamTodos}
      teamActivities={teamActivities}
      onAssignTodo={handleAssignTodo}
      onInviteMembers={handleInviteMembers}
      onNavigateToSettings={handleNavigateToSettings}
      onNavigateToSubscriptions={handleNavigateToSubscriptions}
      onNavigateToStatistics={handleNavigateToStatistics}
    />
  )
}

// Main App component with providers
function App() {
  return (
    <PreferencesProvider>
      <AuthProvider>
        <FeedbackProvider>
          <AppContent />

        </FeedbackProvider>
      </AuthProvider>
    </PreferencesProvider>
  )
}

export default App
