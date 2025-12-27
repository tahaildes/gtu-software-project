// Countdown Display Component for Auction and Donation Products
import { Clock } from 'lucide-react';
import { useCountdown } from '../hooks/useCountdown';
import type { ProductDto } from '../types/ProductDto';

type CountdownDisplayProps = {
    product: ProductDto;
    className?: string;
};

export default function CountdownDisplay({ product, className = '' }: CountdownDisplayProps) {
    // Determine which end time to use
    const endTime = product.donationEndTime || product.auctionEndTime;
    const countdown = useCountdown(endTime);

    // Only show for auction or donation products with an end time
    const isAuctionOrDonation = product.isNegotiable || product.isFree;
    if (!isAuctionOrDonation || !endTime || !countdown) {
        return null;
    }

    const isEnded = countdown === 'Ended';

    return (
        <div className={`flex items-center gap-1.5 ${className}`}>
            <Clock
                size={14}
                className={isEnded ? 'text-red-500' : 'text-[#558f9e] dark:text-[#469088]'}
            />
            <span
                className={`text-xs font-medium ${isEnded
                    ? 'text-red-500 dark:text-red-400'
                    : 'text-[#558f9e] dark:text-[#469088]'
                    }`}
            >
                {isEnded ? 'Ended' : `${countdown} left`}
            </span>
        </div>
    );
}
