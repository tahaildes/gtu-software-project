import { useState, useEffect } from 'react';
import { getTimeRemaining } from '../utils/countdownTimer';

/**
 * Hook that provides a countdown timer that updates every second
 * @param endTime - ISO timestamp string for when the countdown ends
 * @returns The formatted countdown string that updates every second
 */
export function useCountdown(endTime: string | null | undefined): string {
    const [countdown, setCountdown] = useState(() => getTimeRemaining(endTime));

    useEffect(() => {
        if (!endTime) {
            setCountdown('');
            return;
        }

        // Update immediately
        setCountdown(getTimeRemaining(endTime));

        // Then update every second
        const interval = setInterval(() => {
            const remaining = getTimeRemaining(endTime);
            setCountdown(remaining);

            // Stop updating if ended
            if (remaining === 'Ended') {
                clearInterval(interval);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [endTime]);

    return countdown;
}
