import type { SVGProps } from 'react';

interface Props extends SVGProps<SVGSVGElement> {
    title?: string;
}

export default function PixelLogo({ title = 'Logo LanggananKu', className, ...props }: Props) {
    return (
        <svg
            viewBox="0 0 16 16"
            xmlns="http://www.w3.org/2000/svg"
            shapeRendering="crispEdges"
            role="img"
            aria-label={title}
            className={className}
            {...props}
        >
            <rect width="16" height="16" fill="#FFF8F2" />

            <rect x="2" y="1" width="9" height="13" fill="#FFFCFA" />
            <path fill="#4A3F5C" d="M2 1h9v1H2zM2 14h9v1H2zM1 2h1v12H1zM11 2h1v12h-1z" />

            <rect x="2" y="2" width="9" height="2" fill="#D7C6F3" />
            <rect x="2" y="4" width="9" height="1" fill="#4A3F5C" />
            <rect x="3" y="2" width="1" height="1" fill="#F6D6E3" />
            <rect x="9" y="3" width="1" height="1" fill="#F6D6E3" />

            <rect x="3" y="6" width="5" height="1" fill="#7A6F8A" />
            <rect x="3" y="8" width="4" height="1" fill="#C7BDD6" />
            <rect x="3" y="10" width="5" height="1" fill="#C7BDD6" />
            <rect x="3" y="12" width="2" height="1" fill="#C7BDD6" />

            <rect x="9" y="9" width="5" height="5" fill="#FBE9A8" />
            <path fill="#4A3F5C" d="M9 9h5v1H9zM9 13h5v1H9zM8 10h1v3H8zM14 10h1v3h-1z" />
            <rect x="10" y="10" width="3" height="3" fill="#FFDCCB" />
            <path fill="#4A3F5C" d="M11 10h1v1h-1zM10 11h1v1h-1zM12 11h1v1h-1zM11 12h1v1h-1z" />

            <path fill="#F2B8B5" d="M13 1h1v2h-1zM12 2h3v1h-3z" />
            <rect x="13" y="2" width="1" height="1" fill="#4A3F5C" />
        </svg>
    );
}
