(function (root) {
  'use strict';
  const uid = () => 'id-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2));
  const engines = { google: 'https://www.google.com/search?q=', baidu: 'https://www.baidu.com/s?wd=', bing: 'https://www.bing.com/search?q=' };
  function normalizeUrl(value) {
    if (typeof value !== 'string') throw new Error('网址必须是文本。');
    let text = String(value).trim();
    if (!text || text.length > 2048) throw new Error('请输入有效的网址（最长 2048 字符）。');
    if (!/^[a-z][a-z\d+.-]*:/i.test(text)) text = 'https://' + text;
    let url;
    try { url = new URL(text); } catch { throw new Error('网址格式不正确，请检查后重试。'); }
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password) throw new Error('仅支持不含账号密码的 HTTP 或 HTTPS 网址。');
    return url.href;
  }
  function defaults() {
    const make = (name, icon, sites) => ({ id: uid(), name, icon, sites: sites.map(([name, url, description]) => ({ id: uid(), name, url, description })) });
    return validate({ version: 1, settings: { theme: 'light', engine: 'google', background: 'plain', backgroundImage: '', newTab: true }, categories: [
      make('AI 工具', 'sparkles', [['ChatGPT', 'https://chatgpt.com/', '让灵感变成可能'], ['Claude', 'https://claude.ai/', '你的思考搭档'], ['Gemini', 'https://gemini.google.com/', '探索更多可能'], ['DeepSeek', 'https://chat.deepseek.com/', '深度思考，轻松解答'], ['豆包', 'https://www.doubao.com/', '随时聊聊新想法'], ['Perplexity', 'https://www.perplexity.ai/', '带着好奇，发现答案'], ['Kimi', 'https://www.kimi.com/', '长文阅读与智能助手'], ['即梦 AI', 'https://jimeng.jianying.com/', '把想象变成画面']]),
      make('学习', 'book', [['中国大学 MOOC', 'https://www.icourse163.org/', '好课，随时开始'], ['哔哩哔哩', 'https://www.bilibili.com/', '发现有趣的知识'], ['Coursera', 'https://www.coursera.org/', '拓宽知识的边界'], ['Wikipedia', 'https://www.wikipedia.org/', '保持好奇心']]),
      make('编程', 'code', [['GitHub', 'https://github.com/', '代码与创意的相遇'], ['MDN', 'https://developer.mozilla.org/zh-CN/', 'Web 开发参考'], ['Stack Overflow', 'https://stackoverflow.com/', '一起解决问题'], ['LeetCode', 'https://leetcode.cn/', '每天进步一点点']]),
      make('娱乐', 'headphones', [['网易云音乐', 'https://music.163.com/', '找到今天的旋律'], ['YouTube', 'https://www.youtube.com/', '打开另一种视角'], ['豆瓣', 'https://www.douban.com/', '书影音与生活'], ['小红书', 'https://www.xiaohongshu.com/', '发现生活的小美好']])
    ] });
  }
  function validate(raw) {
    const fail = message => { throw new Error(message); };
    if (raw?.version === 2) {
      if (!Array.isArray(raw.sites)) fail('网站列表格式不正确。');
      raw = { ...raw, version: 1, categories: [{ id: uid(), name: '全部网站', icon: 'folder', sites: raw.sites }] };
    }
    if (!raw || raw.version !== 1 || !Array.isArray(raw.categories)) fail('不是受支持的 MyHomepage 配置（支持版本 1 和 2）。');
    if (raw.categories.length < 1 || raw.categories.length > 40) fail('分类数量须在 1–40 之间。');
    const ids = new Set();
    const id = value => { if (typeof value !== 'string' || !/^[\w-]{1,100}$/.test(value) || ids.has(value)) fail('配置中存在无效或重复的 ID。'); ids.add(value); return value; };
    const str = (value, max, label, empty = false) => { if (typeof value !== 'string' || value.length > max || (!empty && !value.trim())) fail(label + '格式不正确。'); return value.trim(); };
    let count = 0;
    const categories = raw.categories.map(c => {
      if (!c || !Array.isArray(c.sites)) fail('分类格式不正确。');
      count += c.sites.length;
      if (count > 1000) fail('最多支持 1000 个网站。');
      return { id: id(c.id), name: str(c.name, 24, '分类名称'), icon: ['sparkles', 'book', 'code', 'headphones', 'folder'].includes(c.icon) ? c.icon : 'folder', sites: c.sites.map(s => {
        if (!s) fail('网站格式不正确。');
        return { id: id(s.id), name: str(s.name, 40, '网站名称'), url: normalizeUrl(s.url), description: str(s.description ?? '', 80, '网站描述', true) };
      }) };
    });
    const settings = raw.settings;
    if (!settings || !['light', 'dark', 'system'].includes(settings.theme) || !Object.hasOwn(engines, settings.engine) || !['plain', 'mist', 'dusk', 'custom'].includes(settings.background) || typeof settings.newTab !== 'boolean') fail('外观或搜索设置格式不正确。');
    const backgroundImage = settings.backgroundImage || '';
    if (typeof backgroundImage !== 'string' || backgroundImage.length > 3000000 || (backgroundImage && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(backgroundImage))) fail('背景图片数据无效或过大。');
    if (settings.background === 'custom' && !backgroundImage) fail('自定义背景缺少图片。');
    return { version: 2, sites: categories.flatMap(c => c.sites), settings: { theme: settings.theme, engine: settings.engine, background: settings.background, backgroundImage, newTab: settings.newTab } };
  }
  function reorder(list, fromId, toId) {
    const from = list.findIndex(item => item.id === fromId), to = list.findIndex(item => item.id === toId);
    if (from < 0 || to < 0 || from === to) return false;
    list.splice(to, 0, list.splice(from, 1)[0]); return true;
  }
  function swap(list, fromId, toId) {
    const from = list.findIndex(item => item.id === fromId), to = list.findIndex(item => item.id === toId);
    if (from < 0 || to < 0 || from === to) return false;
    [list[from], list[to]] = [list[to], list[from]];
    return true;
  }
  const api = { uid, defaults, validate, normalizeUrl, reorder, swap, engines };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HomeCore = api;
})(globalThis);
