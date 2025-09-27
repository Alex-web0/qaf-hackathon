export interface Task {
    id: string;
    type: 'task';
    title: string;
    subtitle: string;
    startTime: Date;
    endTime: Date;
    completed: boolean;
    icon?: string;
    actualStartTime?: Date; // When user actually started working on it
    completedAt?: Date; // When it was marked as completed
    duration?: number; // Actual time spent in milliseconds
}

export interface Test {
    id: string;
    type: 'test';
    question: string;
    completed: boolean;
    rating?: number; // 1-5 emoji rating
    completedAt?: Date; // When the test was completed
    actualStartTime?: Date; // When user started the test
}

export type MicroTask = Task | Test;

export interface StepperItem {
    id: string;
    data: MicroTask;
    isFocused: boolean;
    isCompleted: boolean;
}

export interface UndoAction {
    id: string;
    action: 'complete' | 'incomplete';
    timestamp: number;
}