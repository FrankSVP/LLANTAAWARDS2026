import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function iconProps(props: IconProps): IconProps {
    return {
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.5,
        'aria-hidden': true,
        ...props,
    };
}

export function WheelIcon(props: IconProps) {
    return (
        <svg {...iconProps(props)}>
            <circle cx="12" cy="12" r="8.5" />
            <circle cx="12" cy="12" r="2.75" />
            <path
                strokeLinecap="round"
                d="M12 3.5v5.75M12 14.75v5.75M3.5 12h5.75M14.75 12h5.75"
            />
        </svg>
    );
}

export function CheckIcon(props: IconProps) {
    return (
        <svg {...iconProps(props)}>
            <path strokeLinecap="round" strokeLinejoin="round" d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
    );
}

export function LockIcon(props: IconProps) {
    return (
        <svg {...iconProps(props)}>
            <rect x="5.5" y="10.5" width="13" height="9" rx="2" />
            <path strokeLinecap="round" d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
        </svg>
    );
}

export function AlertIcon(props: IconProps) {
    return (
        <svg {...iconProps(props)}>
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.3 4.3 2.9 17.4a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0Z"
            />
            <path strokeLinecap="round" d="M12 9.5v4M12 16.5h.01" />
        </svg>
    );
}

export function InboxIcon(props: IconProps) {
    return (
        <svg {...iconProps(props)}>
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 13.5h4.2l1.4 2.5h4.8l1.4-2.5H20"
            />
            <path
                strokeLinejoin="round"
                d="M6.2 5h11.6L21 13v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4L6.2 5Z"
            />
        </svg>
    );
}

export function TrophyIcon(props: IconProps) {
    return (
        <svg {...iconProps(props)}>
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M7 4h10v5a5 5 0 0 1-10 0V4Z"
            />
            <path
                strokeLinecap="round"
                d="M7 6H4.5v1a3.5 3.5 0 0 0 3 3.49M17 6h2.5v1a3.5 3.5 0 0 1-3 3.49"
            />
            <path strokeLinecap="round" d="M12 14v3M10 17h4M8.5 20h7" />
        </svg>
    );
}
