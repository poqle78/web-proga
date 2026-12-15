
/** @type {import('next').NextConfig} */
const nextConfig = {
    async rewrites() {
        return [
            {
                source: '/api/:path*',
                destination:
                    `${process.env.API_INTERNAL_URL || 'http://localhost:9080/api'}/:path*`
            }
        ];
    }
};

export default nextConfig;
