import type { APIRoute } from 'astro';
import { site, adsensePublisherId } from '../site.config';

// 애드센스 게시자 라인은 설정(site.json 의 adsenseClient)에서 만든다.
// 광고가 꺼져 있으면(빈 문자열) ads.txt 는 비어 있고, 새 계정 코드를 넣는 순간 자동으로 맞는 줄이 나간다.
export const GET: APIRoute = () => {
  const pub = adsensePublisherId(site.adsenseClient);
  const body = pub ? `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n` : '';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
