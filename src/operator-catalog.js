const path = require('node:path');
const { pathToFileURL } = require('node:url');
const snapshot = require('./data/operator-catalog.json');

// Only retain classifications already present in the application. Notion currently
// provides id/name/skin, so new operators must not inherit Lappland's profession.
const categories = {
  lappland: '近卫', lappland_skin_ezdy: '近卫',
  splappland: '术士', splappland_skin_wxdqb: '术士',
  shu: '重装', deepcolor: '辅助', ptilopsis: '医疗',
  wisadel: '狙击', ulpianus: '近卫', zuole: '近卫'
};
const subtitles = {
  lappland: 'Lappland', splappland: 'Lappland the Decadenza',
  shu: 'Shu', deepcolor: 'Deepcolor', ptilopsis: 'Ptilopsis',
  wisadel: "Wis'adel", ulpianus: 'Ulpianus', zuole: 'Zuo Le'
};
const actionPresets = [
  { id: 'relax', name: '待机', label: 'Relax', playback: 'Loop' },
  { id: 'sit', name: '坐下', label: 'Sit', playback: 'Loop' },
  { id: 'sleep', name: '睡觉', label: 'Sleep', playback: 'Loop' },
  { id: 'interact', name: '互动', label: 'Interact', playback: '1.00S' }
];

function buildOperatorCatalog(resourceRoot) {
  return snapshot.entries.map(({ id, name, skin }) => ({
    id, name, skin,
    subtitle: subtitles[id.split('_skin_')[0]] || '',
    avatarTitle: name,
    avatarSubtitle: skin === 'default' ? '' : skin,
    category: categories[id] || '未分类',
    // Logical identity is independent from the temporary artwork/animation set.
    resourceId: 'lappland',
    source: 'Resources from PRTS.WIKI',
    theme: '#444444',
    themeSoft: 'rgba(68, 68, 68, 0.14)',
    assetDir: path.join(resourceRoot, 'Lappland'),
    portraitFile: path.join('UI', '头像', '头像-拉普兰德.png'),
    largeFile: path.join('UI', '立绘_拉普兰德_2.png'),
    bannerFile: path.join('UI', '立绘_拉普兰德_2.png'),
    actions: actionPresets.map(action => ({
      ...action, file: `拉普兰德-默认-基建-${action.label}-x1.webm`
    }))
  }));
}
function createOperatorCatalog(appRoot, resourceRoot = path.join(appRoot, '资源')) {
  const url = (...parts) => pathToFileURL(path.join(...parts)).toString();
  const previewRoot = path.join(appRoot, 'src', 'renderer', 'assets');
  return buildOperatorCatalog(resourceRoot).map(entry => ({
    ...entry,
    resourceOperatorId: entry.resourceId,
    portraitSrc: url(resourceRoot, entry.portraitFile),
    largeSrc: url(previewRoot, 'lappland-full.png'),
    bannerSrc: url(previewRoot, 'lappland-full.png'),
    artworkSrc: url(previewRoot, 'lappland-full.png'),
    actions: entry.actions.map(action => ({
      ...action,
      src: url(entry.assetDir, action.file),
      previewSrc: url(previewRoot, action.id + '.png')
    }))
  }));
}
module.exports = { buildOperatorCatalog, createOperatorCatalog };
