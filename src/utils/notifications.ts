// Notification utilities for time alerts
export const playNotificationSound = (type: 'warning' | 'urgent' | 'complete') => {
    // Create audio context for sound generation
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

    const createBeep = (frequency: number, duration: number, volume: number = 0.3) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
    };

    switch (type) {
        case 'warning':
            // Single beep for halfway point
            createBeep(800, 0.2);
            break;
        case 'urgent':
            // Double beep for almost done
            createBeep(1000, 0.15);
            setTimeout(() => createBeep(1000, 0.15), 200);
            break;
        case 'complete':
            // Pleasant completion sound
            createBeep(600, 0.1);
            setTimeout(() => createBeep(800, 0.1), 100);
            setTimeout(() => createBeep(1000, 0.2), 200);
            break;
    }
};

export const showBrowserNotification = (title: string, body: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
            body,
            icon: '/vite.svg',
            badge: '/vite.svg'
        });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                new Notification(title, {
                    body,
                    icon: '/vite.svg',
                    badge: '/vite.svg'
                });
            }
        });
    }
};

export interface TimeAlert {
    type: 'halfway' | 'almost-done' | 'overtime';
    message: string;
    sound: 'warning' | 'urgent' | 'complete';
}