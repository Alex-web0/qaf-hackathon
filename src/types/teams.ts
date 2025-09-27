// Team-related type definitions
export interface TeamMember {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    role: 'owner' | 'admin' | 'member';
    currentTask?: {
        id: string;
        title: string;
        startedAt: Date;
    };
    lastActive: Date;
    status: 'online' | 'offline' | 'busy';
}

export interface Team {
    id: string;
    name: string;
    description?: string;
    createdAt: Date;
    updatedAt: Date;
    members: TeamMember[];
    ownerId: string;
}

export interface TeamTodo {
    id: string;
    teamId: string;
    title: string;
    description?: string;
    assigneeId: string;
    assigneeName: string;
    createdBy: {
        id: string;
        name: string;
    };
    priority: 'low' | 'medium' | 'high';
    status: 'pending' | 'in-progress' | 'completed';
    dueDate?: Date;
    createdAt: Date;
    completedAt?: Date;
    notes?: string;
}

export interface TeamActivity {
    id: string;
    teamId: string;
    memberId: string;
    memberName: string;
    type: 'task_started' | 'task_completed' | 'todo_assigned' | 'member_joined';
    description: string;
    timestamp: Date;
    metadata?: {
        taskId?: string;
        taskTitle?: string;
        todoId?: string;
        todoTitle?: string;
    };
}

export interface TeamReport {
    teamId: string;
    period: {
        start: Date;
        end: Date;
    };
    metrics: {
        completionRate: number;
        overdueCount: number;
        averageCycleTime: number; // in hours
        focusSessionsCount: number;
        totalTasks: number;
        completedTasks: number;
    };
    memberStats: Array<{
        memberId: string;
        memberName: string;
        completedTasks: number;
        averageCompletionTime: number;
        focusTime: number; // in minutes
    }>;
}

export interface TeamInvite {
    id: string;
    teamId: string;
    email: string;
    invitedBy: string;
    status: 'pending' | 'accepted' | 'declined';
    createdAt: Date;
    expiresAt: Date;
}

// API request/response types
export interface CreateTeamRequest {
    name: string;
    description?: string;
}

export interface AddMembersRequest {
    emails: string[];
}

export interface CreateTeamTodoRequest {
    title: string;
    description?: string;
    assigneeId: string;
    priority?: 'low' | 'medium' | 'high';
    dueDate?: Date;
    notes?: string;
}

export interface TeamState {
    currentTeam: Team | null;
    isOnboardingComplete: boolean;
    hasTeam: boolean;
}