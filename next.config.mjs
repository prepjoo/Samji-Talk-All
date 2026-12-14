/** @type {import('next').NextConfig} */
const nextConfig = {
  // 생각코딩은 옛 화면을 그대로 옮긴 정적 쪽입니다. 짧은 주소로도 열리게 합니다.
  async redirects() {
    return [
      { source: '/code', destination: '/code-app/index.html', permanent: false },
      { source: '/rooms', destination: '/rooms-app/index.html', permanent: false },
      // 옛 앱의 인쇄된 QR 주소 꼴을 새 자리로 넘깁니다. 물음표 뒤의 값은 그대로 따라갑니다.
      { source: '/', has: [{ type: 'query', key: 'q' }], destination: '/speak', permanent: false },
      { source: '/', has: [{ type: 'query', key: 's' }], destination: '/deck12', permanent: false },
      { source: '/', has: [{ type: 'query', key: 'f' }], destination: '/rooms-app/index.html', permanent: false },
      { source: '/', has: [{ type: 'query', key: 'r' }], destination: '/booth/result', permanent: false },
    ];
  },
};
export default nextConfig;
