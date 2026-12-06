const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../core.js');
test('新版默认配置为平铺网站且可往返序列化',()=>{const d=C.defaults();assert.equal(d.version,2);assert.equal(d.sites.length,20);assert.deepEqual(C.validate(d),d);});
test('旧版分类迁移保留所有网站、顺序、ID 和设置',()=>{const d=C.defaults();const legacy={version:1,settings:d.settings,categories:[{id:'cat-a',name:'分类一',sites:d.sites.slice(0,8)},{id:'cat-b',name:'分类二',sites:d.sites.slice(8)}]};assert.deepEqual(C.validate(legacy),d);});
test('空网站列表可以保存和导入',()=>{const d=C.defaults();d.sites=[];assert.deepEqual(C.validate(d).sites,[]);});
test('拒绝错误版本、重复 ID、危险 URL 和无效图片',()=>{for(const change of [d=>d.version=99,d=>d.sites[1].id=d.sites[0].id,d=>d.sites[0].url='javascript:alert(1)',d=>d.settings.backgroundImage='data:text/html,x']){const d=C.defaults();change(d);assert.throws(()=>C.validate(d));}});
test('网址补全和网站排序',()=>{assert.equal(C.normalizeUrl('example.com'),'https://example.com/');const sites=[{id:'a'},{id:'b'},{id:'c'}];C.reorder(sites,'a','c');assert.deepEqual(sites.map(s=>s.id),['b','c','a']);});

test('交换非相邻网站时不移动中间网站',()=>{const sites=[{id:'a'},{id:'b'},{id:'c'},{id:'d'}];assert.equal(C.swap(sites,'a','d'),true);assert.deepEqual(sites.map(s=>s.id),['d','b','c','a']);assert.equal(C.swap(sites,'x','d'),false);assert.equal(C.swap(sites,'a','a'),false);});
