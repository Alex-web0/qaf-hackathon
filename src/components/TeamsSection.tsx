import React, { useState } from 'react';
import { IconX, IconUsers, IconListCheck, IconChartBar, IconEye, IconPlus, IconUserPlus } from '@tabler/icons-react';
import type { Team, TeamTodo, TeamActivity } from '../types/teams';
import TeamsUserStatistics from './TeamsUserStatistics';
import './TeamsSection.css';

interface TeamsSectionProps {
    isOpen: boolean;
    onClose: () => void;
    team: Team;
    todos: TeamTodo[];
    activities: TeamActivity[];
    onAssignTodo: (memberId: string) => void;
    onInviteMembers: () => void;
    onNavigateToStatistics?: () => void;
}

type TabView = 'overview' | 'members' | 'todos' | 'reports';

const TeamsSection: React.FC<TeamsSectionProps> = ({
    isOpen,
    onClose,
    team,
    todos,
    activities,
    onAssignTodo,
    onInviteMembers,
    onNavigateToStatistics
}) => {
    const [activeTab, setActiveTab] = useState<TabView>('overview');

    if (!isOpen) return null;

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'online':
                return 'var(--success-green)';
            case 'busy':
                return 'var(--warning-yellow)';
            case 'offline':
                return 'var(--light-purple)';
            default:
                return 'var(--light-purple)';
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'high':
                return 'var(--error-red)';
            case 'medium':
                return 'var(--primary-purple)';
            case 'low':
                return 'var(--accent-purple)';
            default:
                return 'var(--light-purple)';
        }
    };

    const getTimeAgo = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) return `${days} يوم`;
        if (hours > 0) return `${hours} ساعة`;
        if (minutes > 0) return `${minutes} دقيقة`;
        return 'الآن';
    };

    const completedTodos = todos.filter(todo => todo.status === 'completed').length;
    const totalTodos = todos.length;
    const completionRate = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;
    const overdueTodos = todos.filter(todo =>
        todo.dueDate && new Date(todo.dueDate) < new Date() && todo.status !== 'completed'
    ).length;

    const renderOverview = () => (
        <div className="overview-content">
            {/* Team Summary */}
            <div className="team-summary">
                <div className="team-info">
                    <h3>{team.name}</h3>
                    <p>{team.description}</p>
                    <div className="team-stats">
                        <span>{team.members.length} عضو</span>
                        <span>•</span>
                        <span>{totalTodos} مهمة</span>
                        <span>•</span>
                        <span>{completionRate}% مكتملة</span>
                    </div>
                </div>
                <div className="quick-actions">
                    <button className="quick-action-btn" onClick={onInviteMembers}>
                        <IconUserPlus size={16} stroke={2} />
                        دعوة أعضاء
                    </button>
                    <button className="quick-action-btn" onClick={() => onAssignTodo('')}>
                        <IconPlus size={16} stroke={2} />
                        إضافة مهمة
                    </button>
                </div>
            </div>

            {/* Activity Feed */}
            <div className="activity-section">
                <h4>النشاط الأخير</h4>
                <div className="activity-feed">
                    {activities.length === 0 ? (
                        <div className="no-activity">
                            <IconEye size={32} stroke={1.5} />
                            <p>لا توجد أنشطة حديثة</p>
                        </div>
                    ) : (
                        activities.slice(0, 5).map((activity) => (
                            <div key={activity.id} className="activity-item">
                                <div className="activity-content">
                                    <p className="activity-description">{activity.description}</p>
                                    <span className="activity-time">{getTimeAgo(activity.timestamp)}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );

    const renderMembers = () => (
        <div className="members-content">
            <div className="members-header">
                <h4>أعضاء الفريق ({team.members.length})</h4>
                <button className="invite-btn" onClick={onInviteMembers}>
                    <IconUserPlus size={18} stroke={2} />
                    دعوة أعضاء
                </button>
            </div>

            <div className="members-grid">
                {team.members.map((member) => (
                    <div key={member.id} className="member-card">
                        <div className="member-info">
                            <div className="member-avatar">
                                {member.avatar ? (
                                    <img src={member.avatar} alt={member.name} />
                                ) : (
                                    <span>{member.name.charAt(0)}</span>
                                )}
                                <div
                                    className="status-indicator"
                                    style={{ backgroundColor: getStatusColor(member.status) }}
                                />
                            </div>
                            <div className="member-details">
                                <h5>{member.name}</h5>
                                <p>{member.email}</p>
                                <div className="member-meta">
                                    <span className="member-role">{
                                        member.role === 'owner' ? 'مالك' :
                                            member.role === 'admin' ? 'مشرف' : 'عضو'
                                    }</span>
                                    <span className="last-active">آخر نشاط: {getTimeAgo(member.lastActive)}</span>
                                </div>
                            </div>
                        </div>

                        {member.currentTask && (
                            <div className="current-task">
                                <p>يعمل على: {member.currentTask.title}</p>
                                <span>{getTimeAgo(member.currentTask.startedAt)}</span>
                            </div>
                        )}

                        <div className="member-actions">
                            <button
                                className="assign-todo-btn"
                                onClick={() => onAssignTodo(member.id)}
                            >
                                إسناد مهمة
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderTodos = () => (
        <div className="todos-content">
            <div className="todos-header">
                <h4>مهام الفريق ({totalTodos})</h4>
                <button className="add-todo-btn" onClick={() => onAssignTodo('')}>
                    <IconPlus size={18} stroke={2} />
                    إضافة مهمة
                </button>
            </div>

            <div className="todos-list">
                {todos.length === 0 ? (
                    <div className="no-todos">
                        <IconListCheck size={32} stroke={1.5} />
                        <p>لا توجد مهام حتى الآن</p>
                        <button className="create-first-todo" onClick={() => onAssignTodo('')}>
                            إنشاء أول مهمة
                        </button>
                    </div>
                ) : (
                    todos.map((todo) => (
                        <div key={todo.id} className={`todo-item ${todo.status}`}>
                            <div className="todo-content">
                                <div className="todo-header">
                                    <h5>{todo.title}</h5>
                                    <div className="todo-meta">
                                        <span
                                            className="priority-badge"
                                            style={{ backgroundColor: getPriorityColor(todo.priority) }}
                                        >
                                            {todo.priority === 'high' ? 'عالية' :
                                                todo.priority === 'medium' ? 'متوسطة' : 'منخفضة'}
                                        </span>
                                        <span className="assignee">إلى: {todo.assigneeName}</span>
                                    </div>
                                </div>

                                {todo.description && (
                                    <p className="todo-description">{todo.description}</p>
                                )}

                                <div className="todo-footer">
                                    <span className="created-by">
                                        أضافها: {todo.createdBy.name}
                                    </span>
                                    <span className="created-at">
                                        {getTimeAgo(todo.createdAt)}
                                    </span>
                                    {todo.dueDate && (
                                        <span className={`due-date ${new Date(todo.dueDate) < new Date() ? 'overdue' : ''
                                            }`}>
                                            مستحقة: {getTimeAgo(todo.dueDate)}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );

    const renderReports = () => (
        <div className="reports-content">
            <h4>تقارير الفريق</h4>

            <div className="metrics-grid">
                <div className="metric-card">
                    <div className="metric-value">{completionRate}%</div>
                    <div className="metric-label">معدل الإنجاز</div>
                </div>
                <div className="metric-card">
                    <div className="metric-value">{overdueTodos}</div>
                    <div className="metric-label">مهام متأخرة</div>
                </div>
                <div className="metric-card">
                    <div className="metric-value">{team.members.filter(m => m.status === 'online').length}</div>
                    <div className="metric-label">أعضاء متصلون</div>
                </div>
                <div className="metric-card">
                    <div className="metric-value">0</div>
                    <div className="metric-label">جلسات التركيز</div>
                </div>
            </div>

            <TeamsUserStatistics
                onOpenFullStatistics={() => onNavigateToStatistics?.()}
            />

            <div className="reports-placeholder">
                <IconChartBar size={48} stroke={1.5} />
                <h5>التقارير التفصيلية قريباً</h5>
                <p>سنضيف مخططات وتحليلات متقدمة لأداء الفريق</p>
            </div>
        </div>
    );

    const renderTabContent = () => {
        switch (activeTab) {
            case 'overview':
                return renderOverview();
            case 'members':
                return renderMembers();
            case 'todos':
                return renderTodos();
            case 'reports':
                return renderReports();
            default:
                return renderOverview();
        }
    };

    return (
        <div className="teams-section-overlay">
            <div className="teams-section">
                {/* Header */}
                <div className="teams-header">
                    <div className="teams-title">
                        <IconUsers size={24} stroke={2} />
                        <h2>{team.name}</h2>
                    </div>
                    <button className="teams-close-btn" onClick={onClose}>
                        <IconX size={20} stroke={2} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="teams-tabs">
                    <button
                        className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                        onClick={() => setActiveTab('overview')}
                    >
                        نظرة عامة
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'members' ? 'active' : ''}`}
                        onClick={() => setActiveTab('members')}
                    >
                        الأعضاء
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'todos' ? 'active' : ''}`}
                        onClick={() => setActiveTab('todos')}
                    >
                        المهام
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'reports' ? 'active' : ''}`}
                        onClick={() => setActiveTab('reports')}
                    >
                        التقارير
                    </button>
                </div>

                {/* Content */}
                <div className="teams-content">
                    {renderTabContent()}
                </div>
            </div>
        </div>
    );
};

export default TeamsSection;