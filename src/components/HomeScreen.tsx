import React, { useState } from 'react';
import TopBar from './TopBar';
import CenterTaskBubble from './CenterTaskBubble';
import AddTaskDialog from './AddTaskDialog';
import TodoListScreen from './TodoListScreen';
import TeamsOnboardingDialog from './TeamsOnboardingDialog';
import TeamsSection from './TeamsSection';
import AssignTodoModal from './AssignTodoModal';
import type { MicroTask } from '../types';
import type { CreateTeamRequest, TeamState, TeamTodo, TeamActivity, CreateTeamTodoRequest } from '../types/teams';
import './HomeScreen.css';

interface HomeScreenProps {
    currentTask?: MicroTask | null;
    onStartMicroTasks: () => void;
    todos: any[]; // Will define proper type later
    onAddTodo: (todo: any) => void;
    teamState: TeamState;
    onCreateTeam: (teamData: CreateTeamRequest, members: string[]) => void;
    teamTodos: TeamTodo[];
    teamActivities: TeamActivity[];
    onAssignTodo: (todo: CreateTeamTodoRequest) => void;
    onInviteMembers: () => void;
    onNavigateToSettings?: () => void;
    onNavigateToSubscriptions?: () => void;
    onNavigateToStatistics?: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({
    currentTask,
    onStartMicroTasks,
    todos,
    onAddTodo,
    teamState,
    onCreateTeam,
    teamTodos,
    teamActivities,
    onAssignTodo: _onAssignTodo,
    onInviteMembers,
    onNavigateToSettings,
    onNavigateToSubscriptions,
    onNavigateToStatistics
}) => {
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [showTodoList, setShowTodoList] = useState(false);
    const [showTeamsOnboarding, setShowTeamsOnboarding] = useState(false);
    const [showTeamsSection, setShowTeamsSection] = useState(false);
    const [showAssignTodo, setShowAssignTodo] = useState(false);
    const [selectedMemberId, setSelectedMemberId] = useState<string>('');
    const [showMenu, setShowMenu] = useState(false);
    const [username] = useState('المستخدم'); // Will be dynamic later

    const handleAddTask = () => {
        setShowAddDialog(true);
    };

    const handleCloseAddDialog = () => {
        setShowAddDialog(false);
    };

    const handleCreateTask = async (taskData: any) => {
        // Here we'll call the server to create tasks from raw text
        console.log('Creating task:', taskData);
        onAddTodo(taskData);
        setShowAddDialog(false);
    };

    const handleViewTodos = () => {
        setShowTodoList(true);
    };

    const handleCloseTodoList = () => {
        setShowTodoList(false);
    };

    const handleTeamsClick = () => {
        if (!teamState.hasTeam || !teamState.isOnboardingComplete) {
            setShowTeamsOnboarding(true);
        } else {
            setShowTeamsSection(true);
        }
    };

    const handleCloseTeamsOnboarding = () => {
        setShowTeamsOnboarding(false);
    };

    const handleCompleteTeamsOnboarding = (teamData: CreateTeamRequest, members: string[]) => {
        onCreateTeam(teamData, members);
        setShowTeamsOnboarding(false);
        setShowTeamsSection(true);
    };

    const handleCloseTeamsSection = () => {
        setShowTeamsSection(false);
    };

    const handleOpenAssignTodo = (memberId: string) => {
        setSelectedMemberId(memberId);
        setShowAssignTodo(true);
        setShowTeamsSection(false);
    };

    const handleCloseAssignTodo = () => {
        setShowAssignTodo(false);
        setSelectedMemberId('');
        setShowTeamsSection(true);
    };

    const handleAssignTodo = () => {
        setShowAssignTodo(true);
    };

    const handleMenuClick = () => {
        setShowMenu(!showMenu);
    };

    const handleMenuClose = () => {
        setShowMenu(false);
    };

    const handleSettingsClick = () => {
        handleMenuClose();
        onNavigateToSettings?.();
    };

    const handleSubscriptionsClick = () => {
        handleMenuClose();
        onNavigateToSubscriptions?.();
    };

    const handleStatisticsClick = () => {
        handleMenuClose();
        onNavigateToStatistics?.();
    };

    const handleInviteMembers = () => {
        onInviteMembers();
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'صباح الخير';
        if (hour < 17) return 'مساء الخير';
        return 'مساء الخير';
    };

    if (showTodoList) {
        return (
            <TodoListScreen
                todos={todos}
                onClose={handleCloseTodoList}
                onStartMicroTasks={onStartMicroTasks}
            />
        );
    }

    return (
        <div className="home-screen">
            {/* Abstract Background */}
            <div className="home-background">
                <div className="abstract-shape shape-1"></div>
                <div className="abstract-shape shape-2"></div>
                <div className="abstract-shape shape-3"></div>
                <div className="frosted-overlay"></div>
            </div>

            {/* Top Navigation - Sticky */}
            <div className="home-header-sticky">
                <TopBar
                    onAddTask={handleAddTask}
                    onTeamsClick={handleTeamsClick}
                    onMenuClick={handleMenuClick}
                />

                {/* Menu Dropdown */}
                {showMenu && (
                    <>
                        <div className="menu-overlay" onClick={handleMenuClose} />
                        <div className="menu-dropdown">
                            <button className="menu-item" onClick={handleStatisticsClick}>
                                <span className="menu-icon">📊</span>
                                <span className="menu-label">الإحصائيات</span>
                            </button>
                            <button className="menu-item" onClick={handleSettingsClick}>
                                <span className="menu-icon">⚙️</span>
                                <span className="menu-label">الإعدادات</span>
                            </button>
                            <button className="menu-item" onClick={handleSubscriptionsClick}>
                                <span className="menu-icon">👑</span>
                                <span className="menu-label">الاشتراكات</span>
                            </button>
                        </div>
                    </>
                )}
            </div>

            {/* Main Content */}
            <div className="home-content">
                {/* Text Layer */}
                <div className="greeting-section">
                    <p className="greeting-small">{getGreeting()}، {username}</p>
                    <h1 className="greeting-main">لنبدأ العمل</h1>
                </div>

                {/* Center Animated Bubble */}
                <CenterTaskBubble
                    currentTask={currentTask}
                    onTap={onStartMicroTasks}
                    isEmpty={!currentTask}
                />

                {/* View Todo List Link */}
                <button className="view-todos-link" onClick={handleViewTodos}>
                    عرض قائمة المهام
                </button>
            </div>

            {/* Add Task Dialog */}
            {showAddDialog && (
                <AddTaskDialog
                    isOpen={showAddDialog}
                    onClose={handleCloseAddDialog}
                    onCreateTask={handleCreateTask}
                />
            )}

            {/* Teams Onboarding Dialog */}
            {showTeamsOnboarding && (
                <TeamsOnboardingDialog
                    isOpen={showTeamsOnboarding}
                    onClose={handleCloseTeamsOnboarding}
                    onComplete={handleCompleteTeamsOnboarding}
                />
            )}

            {/* Teams Section */}
            {showTeamsSection && teamState.currentTeam && (
                <TeamsSection
                    isOpen={showTeamsSection}
                    onClose={handleCloseTeamsSection}
                    team={teamState.currentTeam}
                    todos={teamTodos}
                    activities={teamActivities}
                    onAssignTodo={handleOpenAssignTodo}
                    onInviteMembers={handleInviteMembers}
                    onNavigateToStatistics={onNavigateToStatistics}
                />
            )}

            {/* Assign Todo Modal */}
            {showAssignTodo && teamState.currentTeam && (
                <AssignTodoModal
                    isOpen={showAssignTodo}
                    onClose={handleCloseAssignTodo}
                    members={teamState.currentTeam.members}
                    preselectedMemberId={selectedMemberId}
                    onAssign={handleAssignTodo}
                />
            )}
        </div>
    );
};

export default HomeScreen;