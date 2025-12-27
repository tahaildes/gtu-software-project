// Countdown timer utility functions for auction and donation products

/**
 * Calculate time remaining until end time and return formatted string
 * @param endTime - ISO timestamp string
 * @returns Formatted countdown string (e.g., "2d 5h 30m 15s") or "Ended" if expired
 */
export function getTimeRemaining(endTime: string | null | undefined): string {
    if (!endTime) return '';

    const end = new Date(endTime);
    const now = new Date();
    const diff = end.getTime() - now.getTime();

    if (diff <= 0) return 'Ended';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    if (days > 0) {
        return `${days}d ${hours}h ${minutes}m ${seconds}s`;
    }
    if (hours > 0) {
        return `${hours}h ${minutes}m ${seconds}s`;
    }
    if (minutes > 0) {
        return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
}

/**
 * Check if the auction/donation has ended
 */
export function hasEnded(endTime: string | null | undefined): boolean {
    if (!endTime) return false;
    const end = new Date(endTime);
    const now = new Date();
    return now >= end;
}
