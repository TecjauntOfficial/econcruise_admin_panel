'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Breadcrumbs() {
    const pathname = usePathname();

    // Split path: ['', 'admin', 'user', 'edit'] => ['admin', 'user', 'edit']
    const pathSegments = pathname.split('/').filter(Boolean);

    const buildPath = (index: number) => {
        return '/' + pathSegments.slice(0, index + 1).join('/');
    };

    return (
        <div className="flex items-center space-x-1 text-sm text-muted-foreground">
            {pathSegments.map((segment, index) => {
                const isLast = index === pathSegments.length - 1;
                const formatted = segment
                    .replace(/-/g, ' ')
                    .replace(/\b\w/g, (char) => char.toUpperCase());

                return (
                    <span key={index} className="flex items-center space-x-1">
                        {index > 0 && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                        {isLast ? (
                            <span className="font-medium text-foreground">{formatted}</span>
                        ) : (
                            <Link
                                href={buildPath(index)}
                                className={cn(
                                    'hover:underline hover:text-foreground transition-colors'
                                )}
                            >
                                {formatted}
                            </Link>
                        )}
                    </span>
                );
            })}
        </div>
    );
}
