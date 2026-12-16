import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const base = {
    width: 16,
    height: 16,
    viewBox: '0 0 16 16',
    fill: 'currentColor',
    xmlns: 'http://www.w3.org/2000/svg',
    'aria-hidden': true as const,
    shapeRendering: 'crispEdges' as const,
};

export function PixelCoin(props: IconProps) {
    return (
        <svg {...base} {...props}>
            <path d="M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2H2V5h1V3h2V2zm1 2v2h1v4H6v2h4v-2H9V6h1V4H6z" />
        </svg>
    );
}

export function PixelCalendar(props: IconProps) {
    return (
        <svg {...base} {...props}>
            <path d="M3 2h2v1h6V2h2v1h1v11H2V3h1V2zm0 4v6h10V6H3zm2 2h2v2H5V8zm4 0h2v2H9V8z" />
        </svg>
    );
}

export function PixelPlus(props: IconProps) {
    return (
        <svg {...base} {...props}>
            <path d="M7 2h2v5h5v2H9v5H7V9H2V7h5V2z" />
        </svg>
    );
}

export function PixelArrowLeft(props: IconProps) {
    return (
        <svg {...base} {...props}>
            <path d="M7 2h2v2H7v2H5v1h9v2H5v1h2v2H7v-2H5V8H3V7h2V5h2V2z" />
        </svg>
    );
}

export function PixelLogout(props: IconProps) {
    return (
        <svg {...base} {...props}>
            <path d="M2 2h7v2H4v8h5v2H2V2zm7 3h2v2h3v2h-3v2H9V9H6V7h3V5z" />
        </svg>
    );
}
