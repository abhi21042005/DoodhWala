/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    localPatterns: [
      { pathname: '/uploads/**' },
      { pathname: '/images/products/**' },
    ],
  },
};

export default nextConfig;
