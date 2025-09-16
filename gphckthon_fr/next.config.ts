// import type { NextConfig } from "next";

const nextConfig = {
    async rewrites() {
        return [
            {
                source: '/api/external/:path*',
                destination: 'https://amazoff.shop/api/:path*/',
            },
        ];
    },
};

module.exports = nextConfig;

export default nextConfig;
