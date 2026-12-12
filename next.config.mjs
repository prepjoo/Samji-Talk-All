/** @type {import('next').NextConfig} */
const nextConfig = {
  // 생각코딩은 옛 화면을 그대로 옮긴 정적 쪽입니다. 짧은 주소로도 열리게 합니다.
  async redirects() {
    return [
      { source: '/code', destination: '/code-app/index.html', permanent: false },
      { source: '/rooms', destination: '/rooms-app/index.html', permanent: false },
    ];
  },
};
export default nextConfig;
