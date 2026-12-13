import siteData from './data/site.json';
import providers from './data/providers.json';

const env = import.meta.env;

export type ProviderId = 'coupang' | 'ohou' | 'toss' | 'naver' | 'amazon';

export const site = {
  ...siteData,
  // 아래 ID는 site.json(설정 파일)에 넣으면 그대로 <head>에 출력된다. 환경변수가 있으면 그쪽이 우선.
  // 빈 문자열이면 아무것도 출력하지 않는다(광고 흔적 0건).
  ga4Id: (env.PUBLIC_GA4_ID as string | undefined) || siteData.ga4Id || '',
  gscVerification: (env.PUBLIC_GSC_VERIFICATION as string | undefined) || siteData.gscVerification || '',
  naverVerification: (env.PUBLIC_NAVER_VERIFICATION as string | undefined) || siteData.naverVerification || '',
  /** 새 애드센스 계정(withchcompany)의 ca-pub-… 값을 site.json에 넣으면 계정 메타·로더·광고단위가 켜진다. */
  adsenseClient: (env.PUBLIC_ADSENSE_CLIENT as string | undefined) || siteData.adsenseClient || '',
  /** Site-level affiliate home links (e.g. a provider storefront). Empty until the owner configures them. */
  affiliate: {
    coupang: '',
    ohou: '',
    toss: '',
    naver: '',
  } as Record<string, string>,
  /** Consent Mode v2: regions where storage defaults to denied. */
  consentDeniedRegions: [
    'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU',
    'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH',
  ],
};

export function providerInfo(id: ProviderId) {
  return providers[id];
}

export function categoryBySlug(slug: string) {
  return site.categories.find((c) => c.slug === slug);
}

export const abs = (p: string) => new URL(p, site.url).href;

/** ads.txt에 쓰는 게시자 ID: ca-pub-… → pub-… (설정이 비었으면 null) */
export const adsensePublisherId = (client: string) => {
  const m = String(client || '').match(/^(?:ca-)?(pub-\d{10,20})$/);
  return m ? m[1] : null;
};
