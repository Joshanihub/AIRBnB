import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface AvatarProps {
  src?: string;
  alt?: string;
  fallback?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  variant?: 'circular' | 'rounded' | 'square';
  className?: string;
  icon?: LucideIcon;
  status?: 'online' | 'offline' | 'away' | 'busy';
  showStatus?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = '',
  fallback,
  size = 'md',
  variant = 'circular',
  className,
  icon: Icon,
  status,
  showStatus = false,
}) => {
  const [imageError, setImageError] = React.useState(false);
  const [imageLoaded, setImageLoaded] = React.useState(false);

  const sizeClasses = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-16 h-16 text-xl',
    '2xl': 'w-20 h-20 text-2xl',
  };

  const variantClasses = {
    circular: 'rounded-full',
    rounded: 'rounded-xl',
    square: 'rounded-lg',
  };

  const statusColors = {
    online: 'bg-green-500 border-green-500',
    offline: 'bg-neutral-300 border-neutral-300',
    away: 'bg-amber-500 border-amber-500',
    busy: 'bg-red-500 border-red-500',
  };

  const statusPositions = {
    xs: 'bottom-0 right-0 w-2 h-2',
    sm: 'bottom-0 right-0 w-2.5 h-2.5',
    md: 'bottom-0 right-0 w-3 h-3',
    lg: 'bottom-0 right-0 w-3.5 h-3.5',
    xl: 'bottom-0 right-0 w-4 h-4',
    '2xl': 'bottom-0 right-0 w-5 h-5',
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
  };

  const getBackgroundColor = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const colors = [
      'bg-red-500',
      'bg-blue-500',
      'bg-green-500',
      'bg-yellow-500',
      'bg-purple-500',
      'bg-bnb-accent',
      'bg-indigo-500',
      'bg-teal-500',
      'bg-orange-500',
      'bg-cyan-500',
    ];
    
    return colors[Math.abs(hash) % colors.length];
  };

  const renderFallback = () => {
    if (Icon) {
      return (
        <div className={cn(
          'flex items-center justify-center bg-neutral-100 text-neutral-600',
          sizeClasses[size],
          variantClasses[variant]
        )}>
          <Icon className="w-1/2 h-1/2" aria-hidden="true" />
        </div>
      );
    }

    if (fallback) {
      const initials = getInitials(fallback);
      const bgColor = getBackgroundColor(fallback);
      
      return (
        <div className={cn(
          'flex items-center justify-center text-white font-medium',
          bgColor,
          sizeClasses[size],
          variantClasses[variant]
        )}>
          {initials}
        </div>
      );
    }

    return (
      <div className={cn(
        'flex items-center justify-center bg-neutral-100 text-neutral-600',
        sizeClasses[size],
        variantClasses[variant]
      )}>
        <svg className="w-1/2 h-1/2" fill="currentColor" viewBox="0 0 24 24">
          <path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      </div>
    );
  };

  return (
    <div className={cn('relative inline-block', className)}>
      <div className={cn(
        'relative overflow-hidden bg-neutral-100',
        sizeClasses[size],
        variantClasses[variant]
      )}>
        {src && !imageError ? (
          <>
            <Image
              src={src}
              alt={alt}
              width={size === 'xs' ? 24 : size === 'sm' ? 32 : size === 'md' ? 40 : size === 'lg' ? 48 : size === 'xl' ? 64 : 80}
              height={size === 'xs' ? 24 : size === 'sm' ? 32 : size === 'md' ? 40 : size === 'lg' ? 48 : size === 'xl' ? 64 : 80}
              className={cn(
                'w-full h-full object-cover transition-opacity duration-200',
                imageLoaded ? 'opacity-100' : 'opacity-0'
              )}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
            />
            {!imageLoaded && renderFallback()}
          </>
        ) : (
          renderFallback()
        )}
      </div>
      
      {showStatus && status && (
        <div
          className={cn(
            'absolute border-2 border-white rounded-full',
            statusPositions[size],
            statusColors[status]
          )}
          aria-label={`Status: ${status}`}
        />
      )}
    </div>
  );
};

// Avatar group for showing multiple avatars
export const AvatarGroup: React.FC<{
  avatars: Array<{
    src?: string;
    alt?: string;
    fallback?: string;
    icon?: LucideIcon;
  }>;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  max?: number;
  className?: string;
}> = ({ avatars, size = 'md', max = 5, className }) => {
  const visibleAvatars = avatars.slice(0, max);
  const remainingCount = Math.max(0, avatars.length - max);

  const sizeClasses = {
    xs: '-space-x-1',
    sm: '-space-x-1.5',
    md: '-space-x-2',
    lg: '-space-x-3',
  };

  return (
    <div className={cn('flex items-center', sizeClasses[size], className)}>
      {visibleAvatars.map((avatar, index) => (
        <div key={index} className="relative">
          <Avatar
            {...avatar}
            size={size}
            className="ring-2 ring-white"
          />
        </div>
      ))}
      
      {remainingCount > 0 && (
        <div
          className={cn(
            'relative flex items-center justify-center bg-neutral-200 text-neutral-600 font-medium ring-2 ring-white',
            size === 'xs' && 'w-6 h-6 text-xs rounded-full',
            size === 'sm' && 'w-8 h-8 text-sm rounded-full',
            size === 'md' && 'w-10 h-10 text-base rounded-full',
            size === 'lg' && 'w-12 h-12 text-lg rounded-full'
          )}
        >
          +{remainingCount}
        </div>
      )}
    </div>
  );
};

// User avatar with name and role
export const UserAvatar: React.FC<{
  user: {
    name: string;
    email?: string;
    avatar?: string;
    role?: string;
    status?: 'online' | 'offline' | 'away' | 'busy';
  };
  size?: 'sm' | 'md' | 'lg';
  showName?: boolean;
  showEmail?: boolean;
  showRole?: boolean;
  showStatus?: boolean;
  className?: string;
}> = ({ 
  user, 
  size = 'md', 
  showName = true, 
  showEmail = false, 
  showRole = false,
  showStatus = false,
  className 
}) => {
  const avatarSize = size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'md';

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <Avatar
        src={user.avatar}
        alt={user.name}
        fallback={user.name}
        size={avatarSize}
        status={user.status}
        showStatus={showStatus}
      />
      
      {(showName || showEmail || showRole) && (
        <div className="flex-1 min-w-0">
          {showName && (
            <p className="font-medium text-neutral-900 truncate">
              {user.name}
            </p>
          )}
          
          {showEmail && user.email && (
            <p className="text-sm text-neutral-500 truncate">
              {user.email}
            </p>
          )}
          
          {showRole && user.role && (
            <p className="text-xs text-neutral-400 truncate">
              {user.role}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
