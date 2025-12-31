import { cn } from '@/lib/utils';

interface SkeletonProps {
    className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
    return (
        <div
            className={cn(
                'animate-pulse rounded-md bg-muted dark:bg-[#283639]',
                className
            )}
        />
    );
}

// Product Card Skeleton
export function ProductCardSkeleton() {
    return (
        <div className="flex flex-col bg-card dark:bg-[#1F3240] rounded-xl overflow-hidden border border-border dark:border-none shadow-sm">
            {/* Image Skeleton */}
            <Skeleton className="aspect-[4/3] w-full" />

            {/* Content */}
            <div className="p-4 flex flex-col flex-1">
                {/* Badge icons */}
                <div className="flex gap-1 mb-2">
                    <Skeleton className="w-4 h-4 rounded-full" />
                    <Skeleton className="w-4 h-4 rounded-full" />
                    <Skeleton className="w-4 h-4 rounded-full" />
                </div>

                {/* Title & Price */}
                <div className="flex justify-between items-start mb-2">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-6 w-16" />
                </div>

                {/* Description */}
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-3/4 mb-4" />

                {/* Button */}
                <Skeleton className="mt-auto h-12 w-full rounded-xl" />
            </div>
        </div>
    );
}

// Side Item Card Skeleton
export function SideItemSkeleton() {
    return (
        <div className="flex flex-col bg-card dark:bg-[#1F3240] rounded-xl overflow-hidden border border-border dark:border-none shadow-sm">
            <Skeleton className="aspect-[4/3] w-full" />
            <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-5 w-12" />
                </div>
                <Skeleton className="h-4 w-full mb-4" />
                <Skeleton className="h-11 w-full rounded-xl" />
            </div>
        </div>
    );
}

// Product Details Skeleton
export function ProductDetailsSkeleton() {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Image */}
            <Skeleton className="aspect-square w-full rounded-2xl" />

            {/* Info */}
            <div className="flex flex-col gap-6">
                <Skeleton className="h-10 w-3/4" />
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-8 w-32" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                </div>
                <Skeleton className="h-px w-full" />
                <div className="grid grid-cols-4 gap-2">
                    {[...Array(4)].map((_, i) => (
                        <Skeleton key={i} className="h-16 rounded-xl" />
                    ))}
                </div>
                <Skeleton className="h-64 w-full rounded-2xl" />
            </div>
        </div>
    );
}

// Order Tracking Skeleton
export function OrderTrackingSkeleton() {
    return (
        <div className="bg-card dark:bg-[#1F3240] rounded-2xl p-6 border border-border shadow-lg">
            <div className="flex justify-between mb-6 pb-6 border-b border-border">
                <div>
                    <Skeleton className="h-4 w-16 mb-2" />
                    <Skeleton className="h-6 w-32" />
                </div>
                <div>
                    <Skeleton className="h-4 w-16 mb-2" />
                    <Skeleton className="h-6 w-24" />
                </div>
            </div>

            {/* Steps */}
            <div className="flex justify-between mb-8">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="flex flex-col items-center">
                        <Skeleton className="w-12 h-12 rounded-full" />
                        <Skeleton className="h-3 w-16 mt-2" />
                    </div>
                ))}
            </div>

            {/* Info cards */}
            <div className="grid grid-cols-2 gap-4">
                <Skeleton className="h-20 rounded-xl" />
                <Skeleton className="h-20 rounded-xl" />
            </div>
        </div>
    );
}

// Profile Skeleton
export function ProfileSkeleton() {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4 p-6 bg-card dark:bg-[#1F3240] rounded-xl">
                <Skeleton className="w-20 h-20 rounded-full" />
                <div className="flex-1">
                    <Skeleton className="h-6 w-32 mb-2" />
                    <Skeleton className="h-4 w-48" />
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-24 rounded-xl" />
                ))}
            </div>

            {/* Orders */}
            <Skeleton className="h-48 rounded-xl" />
        </div>
    );
}

// Grid of skeletons helper
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(count)].map((_, i) => (
                <ProductCardSkeleton key={i} />
            ))}
        </div>
    );
}
