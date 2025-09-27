import type { MicroTask } from '../types';

export const sampleMicroTasks: MicroTask[] = [
    {
        id: '1',
        type: 'task',
        title: 'مراجعة الإيميلات الصباحية',
        subtitle: 'فحص والرد على الرسائل المهمة',
        startTime: new Date(Date.now() - 30 * 60 * 1000), // Started 30 minutes ago
        endTime: new Date(Date.now() - 15 * 60 * 1000), // Ended 15 minutes ago
        completed: true,
        icon: '📧',
        actualStartTime: new Date(Date.now() - 28 * 60 * 1000),
        completedAt: new Date(Date.now() - 12 * 60 * 1000),
        duration: 16 * 60 * 1000 // 16 minutes
    },
    {
        id: '2',
        type: 'test',
        question: 'كيف تشعر بعد بداية اليوم؟',
        completed: true,
        rating: 4,
        actualStartTime: new Date(Date.now() - 10 * 60 * 1000),
        completedAt: new Date(Date.now() - 8 * 60 * 1000)
    },
    {
        id: '3',
        type: 'task',
        title: 'استراحة قصيرة',
        subtitle: 'شرب الماء وتمارين التنفس',
        startTime: new Date(Date.now() + 25 * 60 * 1000), // 25 minutes
        endTime: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes
        completed: false,
        icon: '💧'
    },
    {
        id: '4',
        type: 'task',
        title: 'مكالمة فريق العمل',
        subtitle: 'اجتماع يومي لمتابعة المشاريع',
        startTime: new Date(Date.now() + 35 * 60 * 1000), // 35 minutes
        endTime: new Date(Date.now() + 65 * 60 * 1000), // 65 minutes
        completed: false,
        icon: '👥'
    },
    {
        id: '5',
        type: 'test',
        question: 'ما مستوى تركيزك الآن؟',
        completed: false
    },
    {
        id: '6',
        type: 'task',
        title: 'كتابة التقرير اليومي',
        subtitle: 'تلخيص الإنجازات والمهام القادمة',
        startTime: new Date(Date.now() + 70 * 60 * 1000), // 70 minutes
        endTime: new Date(Date.now() + 100 * 60 * 1000), // 100 minutes
        completed: false,
        icon: '📝'
    },
    {
        id: '7',
        type: 'test',
        question: 'كيف تقيم إنتاجيتك اليوم؟',
        completed: false
    }
];