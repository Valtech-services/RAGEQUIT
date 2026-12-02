/* =====================================================================
   botCheck.js — A-040 : reconnaître les robots et navigateurs automatisés.
   Googlebot, Bing, les aperçus de liens et nos propres tests Playwright
   exécutent le JavaScript du site : sans ce filtre, chacun comptait comme
   un nouveau visiteur. Aucune donnée personnelle : seulement une famille
   de navigateur (« ios-safari », « android-chrome »...).
   ===================================================================== */
const BOT_RE = /bot\b|bot\/|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|whatsapp|telegram|discord|skype|vkshare|google-inspectiontool|mediapartners|adsbot|feedfetcher|gtmetrix|pingdom|uptime|monitor|python|curl|wget|node-fetch|axios|go-http|java\/|phantom|selenium|puppeteer|playwright|vercel/i

export function isLikelyBot(ua = '', webdriver = false) {
  if (webdriver) return true
  if (!ua) return true
  return BOT_RE.test(ua)
}

/* Famille de navigateur, sans version ni détail identifiant. */
export function uaFamily(ua = '') {
  if (!ua) return 'inconnu'
  if (BOT_RE.test(ua)) return 'robot'
  const os = /iphone|ipad|ipod/i.test(ua) ? 'ios'
    : /android/i.test(ua) ? 'android'
    : /windows/i.test(ua) ? 'windows'
    : /mac os x|macintosh/i.test(ua) ? 'mac'
    : /cros/i.test(ua) ? 'chromeos'
    : /linux/i.test(ua) ? 'linux' : 'autre'
  const br = /edg\//i.test(ua) ? 'edge'
    : /samsungbrowser/i.test(ua) ? 'samsung'
    : /opr\/|opera/i.test(ua) ? 'opera'
    : /firefox|fxios/i.test(ua) ? 'firefox'
    : /crios|chrome/i.test(ua) ? 'chrome'
    : /safari/i.test(ua) ? 'safari' : 'autre'
  return os + '-' + br
}
