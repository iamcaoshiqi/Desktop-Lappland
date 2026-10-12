const path = require('node:path');
const { pathToFileURL } = require('node:url');

// Logical catalog identities remain available for architecture acceptance.
// This build deliberately resolves every media slot to Lappland's default outfit.
const entries = [
  {
    "id": "lappland-decadenza",
    "name": "荒芜拉普兰德",
    "subtitle": "Lappland the Decadenza",
    "avatarTitle": "荒芜拉普兰德",
    "avatarSubtitle": "",
    "category": "术士",
    "source": "Resources from PRTS.WIKI",
    "theme": "#7a1111",
    "themeSoft": "rgba(122, 17, 17, 0.14)"
  },
  {
    "id": "lappland-humble",
    "name": "荒芜拉普兰德 无序的谦卑 VER.",
    "subtitle": "无序的谦卑 VER.",
    "avatarTitle": "荒芜拉普兰德",
    "avatarSubtitle": "无序的谦卑 VER.",
    "category": "术士",
    "source": "Resources from PRTS.WIKI",
    "theme": "#755a80",
    "themeSoft": "rgba(117, 90, 128, 0.18)"
  },
  {
    "id": "lappland",
    "name": "拉普兰德",
    "subtitle": "Lappland",
    "avatarTitle": "拉普兰德",
    "avatarSubtitle": "",
    "category": "近卫",
    "source": "Resources from PRTS.WIKI",
    "theme": "#444444",
    "themeSoft": "rgba(68, 68, 68, 0.14)"
  },
  {
    "id": "lappland-elegant-omen",
    "name": "拉普兰德 典雅噩兆 VER.",
    "subtitle": "典雅噩兆 VER.",
    "avatarTitle": "拉普兰德",
    "avatarSubtitle": "典雅噩兆 VER.",
    "category": "近卫",
    "source": "Resources from PRTS.WIKI",
    "theme": "#2D055A",
    "themeSoft": "rgba(45, 5, 90, 0.16)"
  },
  {
    "id": "shu",
    "name": "黍",
    "subtitle": "Shu",
    "avatarTitle": "黍",
    "avatarSubtitle": "",
    "category": "重装",
    "source": "Resources from PRTS.WIKI",
    "theme": "#815A00",
    "themeSoft": "rgba(129, 90, 0, 0.16)"
  },
  {
    "id": "deepcolor",
    "name": "深海色",
    "subtitle": "Deepcolor",
    "avatarTitle": "深海色",
    "avatarSubtitle": "",
    "category": "辅助",
    "source": "Resources from PRTS.WIKI",
    "theme": "rgba(100, 36, 114, 0.81)",
    "themeSoft": "rgba(100, 36, 114, 0.14)"
  },
  {
    "id": "ptilopsis",
    "name": "白面鸮",
    "subtitle": "Ptilopsis",
    "avatarTitle": "白面鸮",
    "avatarSubtitle": "",
    "category": "医疗",
    "source": "Resources from PRTS.WIKI",
    "theme": "#16507A",
    "themeSoft": "rgba(22, 80, 122, 0.14)"
  },
  {
    "id": "wisadel",
    "name": "维什戴尔",
    "subtitle": "Wis'adel",
    "avatarTitle": "维什戴尔",
    "avatarSubtitle": "",
    "category": "狙击",
    "source": "Resources from PRTS.WIKI",
    "theme": "#B00B0B",
    "themeSoft": "rgba(176, 11, 11, 0.14)"
  },
  {
    "id": "ulpianus",
    "name": "乌尔比安",
    "subtitle": "Ulpianus",
    "avatarTitle": "乌尔比安",
    "avatarSubtitle": "",
    "category": "近卫",
    "source": "Resources from PRTS.WIKI",
    "theme": "#002561",
    "themeSoft": "rgba(0, 37, 97, 0.14)"
  },
  {
    "id": "zuo-le",
    "name": "左乐",
    "subtitle": "Zuo Le",
    "avatarTitle": "左乐",
    "avatarSubtitle": "",
    "category": "近卫",
    "source": "Resources from PRTS.WIKI",
    "theme": "#FF4141",
    "themeSoft": "rgba(255, 65, 65, 0.14)"
  }
];
const actions = [
  { id: 'relax', name: '待机', label: 'Relax', playback: 'Loop' },
  { id: 'sit', name: '坐下', label: 'Sit', playback: 'Loop' },
  { id: 'sleep', name: '睡觉', label: 'Sleep', playback: 'Loop' },
  { id: 'interact', name: '互动', label: 'Interact', playback: '1.00S' }
];
function createOperatorCatalog(appRoot, resourceRoot = path.join(appRoot, '资源')) {
  const url = (...parts) => pathToFileURL(path.join(...parts)).toString();
  const previewRoot = path.join(appRoot, 'src', 'renderer', 'assets');
  return entries.map(entry => ({
    ...entry,
    resourceOperatorId: 'lappland',
    assetDir: path.join(resourceRoot, 'Lappland'),
    portraitSrc: url(resourceRoot, 'UI', '头像', '头像-拉普兰德.png'),
    largeSrc: url(resourceRoot, 'UI', '大图', '大图样式-拉普兰德.png'),
    bannerSrc: url(previewRoot, 'lappland-full.png'),
    artworkSrc: url(previewRoot, 'lappland-full.png'),
    actions: actions.map(action => ({
      ...action,
      file: '拉普兰德-默认-基建-' + action.label + '-x1.webm',
      src: url(resourceRoot, 'Lappland', '拉普兰德-默认-基建-' + action.label + '-x1.webm'),
      previewSrc: url(previewRoot, action.id + '.png')
    }))
  }));
}
module.exports = { createOperatorCatalog };
