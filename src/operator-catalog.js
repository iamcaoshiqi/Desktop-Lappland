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

// UI artwork can be shipped independently of the beta's shared animation set.
const artwork = {
  lappland: ['拉普兰德', '拉普兰德'],
  lappland_skin_ezdy: ['拉普兰德-skin', '拉普兰德-典雅鹅爪 VER.'],
  splappland: ['荒芜拉普兰德', '荒芜拉普兰德'],
  splappland_skin_wxdqb: ['荒芜拉普兰德-skin', '荒芜拉普兰德-无序的谦卑VER. '],
  zuole: ['左乐', '左乐'], shu: ['黍', '黍'], wisadel: ['维什戴尔', '维什戴尔'],
  ulpianus: ['乌尔比安', '乌尔比安'], ptilopsis: ['白面鸮', '白面鸮'], deepcolor: ['深海色', '深海色']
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
  const placeholder = url(previewRoot, 'operator-placeholder.svg');
  return buildOperatorCatalog(resourceRoot).map(entry => {
    const images = artwork[entry.id];
    const art = entry.id === 'lappland' ? url(previewRoot, 'lappland-full.png')
      : images ? url(resourceRoot, 'UI', '大图', `大图样式-${images[1]}.png`) : placeholder;
    return {
      ...entry,
      resourceOperatorId: entry.resourceId,
      artworkMissing: !images,
      resourceNotice: entry.id === 'lappland' ? '' : '当前动作使用拉普兰德资源',
      portraitSrc: images ? url(resourceRoot, 'UI', '头像', `头像-${images[0]}.png`) : placeholder,
      largeSrc: images ? url(resourceRoot, 'UI', '大图', `大图样式-${images[1]}.png`) : placeholder,
      bannerSrc: art,
      artworkSrc: entry.id === 'lappland' ? art : images ? url(resourceRoot, 'UI', '详情', `详情-${images[0]}.png`) : placeholder,
      actions: entry.actions.map(action => ({
        ...action,
        src: url(entry.assetDir, action.file),
        previewSrc: url(previewRoot, action.id + '.png')
      }))
    };
  });
}
module.exports = { buildOperatorCatalog, createOperatorCatalog };
