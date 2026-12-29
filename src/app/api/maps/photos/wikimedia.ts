type Page = {
  title: string;
  pageimage?: string;
  extract?: string;
  imageinfo?: {
    thumburl: string;
    descriptionurl: string;
    extmetadata: Record<string, { value: string }>;
  }[];
};
type WikiResult = { pages: Page[]; redirects?: { from: string; to: string }[] };

async function query(host: string, params: Record<string, string>, signal: AbortSignal): Promise<WikiResult> {
  const url = new URL('https://' + host + '/w/api.php');
  url.search = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', ...params }).toString();
  const response = await fetch(url, {
    cache: 'no-store', signal, redirect: 'error',
    headers: { 'User-Agent': 'ViVuPlacePhotos/1.0 (https://github.com/colnat412/vivu)' },
  });
  if (!response.ok) throw new Error('Wikimedia unavailable');
  const result = await response.json();
  if (!Array.isArray(result.query?.pages)) throw new Error('Invalid Wikimedia response');
  return result.query;
}

const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/đ/g, 'd').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export function readPhoto(page: Page) {
  const info = page.imageinfo?.[0];
  if (!info) return;
  const meta = info.extmetadata;
  if (!meta) return;
  const license = meta.LicenseShortName?.value;
  const author = (meta.Attribution?.value || meta.Artist?.value || '').replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&').replace(/\[(?:https?:)?\/\/[^\s\]]+ ([^\]]+)\]/g, '$1').trim();
  if (!author || !license) return;
  const attribution = /^CC (BY(?:-SA)?) ([1-4]\.0|2\.5)$/.exec(license);
  if (!attribution && license !== 'CC0' && license !== 'Public domain') return;
  const licenseUrl = meta.LicenseUrl?.value?.replace(/^http:/, 'https:');
  if (attribution) {
    const [, family, version] = attribution;
    const expected = `https://creativecommons.org/licenses/${family.toLowerCase()}/${version}`;
    if (licenseUrl !== expected && !licenseUrl?.startsWith(expected + '/')) return;
  }
  if (!/^https:\/\/(upload|thumb)\.wikimedia\.org\/wikipedia\/commons\//.test(info.thumburl)
    || !info.descriptionurl?.startsWith('https://commons.wikimedia.org/wiki/File:')) return;
  return { src: info.thumburl.split('?')[0], source: info.descriptionurl, author, license,
    licenseUrl: licenseUrl?.startsWith('https://creativecommons.org/') ? licenseUrl : info.descriptionurl };
}

// A locality can have a Commons gallery even when the individual sights have no article.
// Accept an exact filename (apart from camera/Flickr numbers), never a generic area photo.
async function districtPhotos(district: string, signal: AbortSignal) {
  const name = district.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/^(huyen|xa|phuong|thi tran|thi xa) /i, '').trim();
  if (!/^[a-zA-Z][a-zA-Z 0-9-]{2,70}$/.test(name)) return [];
  const category = name.replace(/\b[a-z]/g, letter => letter.toUpperCase());
  const result = await query('commons.wikimedia.org', {
    generator: 'categorymembers', gcmtitle: 'Category:' + category + ' District',
    gcmtype: 'file', gcmlimit: '500', prop: 'info',
  }, signal);
  return result.pages.filter(p => /^File:.+\.(jpe?g|png|webp)$/i.test(p.title))
    .map(p => ({ file: p.title, key: normalize(p.title.slice(5).replace(/(?: \(\d+\))?\.[^.]+$/, '')) }));
}

export async function lookupPhotos(titles: string[], destination: string, signal: AbortSignal, district?: string) {
  const city = normalize(destination.split(',')[0]).replace(/^(tp|thanh pho|tinh) /, '')
    .replace(/^(hcm|tphcm|sai gon|saigon|ho chi minh city)$/, 'ho chi minh')
    .replace(/^dalat$/, 'da lat').replace(/^hanoi$/, 'ha noi');
  if (city.length < 2) return [];
  const gallery = district ? districtPhotos(district, signal).catch(() => []) : [];
  // Map providers capitalize every word. Wikipedia titles are case sensitive after the first letter.
  const locality = destination.split(',')[0].trim().replace(/^(?:tp\.?|thành phố|tỉnh)\s+/iu, '');
  const candidates = titles.map(title => {
    const name = title.trim().normalize('NFC').replace(/[_\s]+/g, ' ').replace(/^./u, c => c.toUpperCase());
    const canonical = name.replace(/^(công viên|quảng trường|vườn hoa|thiền viện|nhà thờ(?: chính tòa)?|thung lũng|bảo tàng|khu du lịch|chợ đêm|bưu điện|nhà hát|phố cổ|bãi biển|sân bay|rạp chiếu phim) /iu,
      prefix => prefix[0].toUpperCase() + prefix.slice(1).toLowerCase());
    const variants = [name, canonical];
    if (!normalize(canonical).includes(city) && !/[|:\p{Cc}]/u.test(locality)) {
      variants.push(canonical + ' (' + locality + ')');
    }
    return { title, variants: [...new Set(variants)] };
  });
  const names = [...new Set(candidates.flatMap(item => item.variants))];
  const pages = new Map<string, Page>();
  const redirects = new Map<string, string>();
  // TextExtracts returns at most 20 introductions per request.
  for (let i = 0; i < names.length; i += 20) {
    const articles = await query('vi.wikipedia.org', {
      titles: names.slice(i, i + 20).join('|'), redirects: '1', prop: 'pageimages|extracts', piprop: 'name',
      pilicense: 'free', pilimit: '20', exintro: '1', explaintext: '1', exchars: '900', exlimit: '20',
    }, signal).catch(error => {
      if (!district || signal.aborted) throw error;
      return { pages: [], redirects: [] };
    });
    for (const page of articles.pages) pages.set(page.title, page);
    for (const redirect of articles.redirects ?? []) redirects.set(redirect.from, redirect.to);
  }
  const matches = candidates.flatMap(({ title, variants }) => {
    for (const name of variants) {
      const page = pages.get(redirects.get(name) ?? name);
      if (page?.pageimage && /\.(jpe?g|png|webp)$/i.test(page.pageimage)
        && (' ' + normalize(page.extract ?? '') + ' ').includes(' ' + city + ' ')) {
        return [{ title, file: 'File:' + page.pageimage.replaceAll('_', ' ') }];
      }
    }
    return [];
  });
  const filesInArea = await gallery;
  for (const title of titles) {
    if (matches.some(match => match.title === title)) continue;
    const key = normalize(title);
    const file = filesInArea.find(item => item.key === key);
    if (file) matches.push({ title, file: file.file });
  }
  if (!matches.length) return [];
  const files = await query('commons.wikimedia.org', {
    titles: [...new Set(matches.map(m => m.file))].join('|'), prop: 'imageinfo', iiprop: 'extmetadata|url',
    iiextmetadatafilter: 'Artist|Attribution|LicenseShortName|LicenseUrl', iiurlwidth: '500',
  }, signal);
  return matches.flatMap(({ title, file }) => {
    const page = files.pages.find(p => p.title === file);
    const photo = page && readPhoto(page);
    return photo ? [{ title, ...photo }] : [];
  });
}
