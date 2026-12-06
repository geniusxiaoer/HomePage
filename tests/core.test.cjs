const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');
test('默认配置可以往返序列化，含四个分类', () => { const d = C.defaults(); assert.equal(d.categories.length,4); assert.deepEqual(C.validate(JSON.parse(JSON.stringify(d))),d); });
test('规范化网址并阻止危险协议和嵌入凭据', () => { assert.equal(C.normalizeUrl('example.com'),'https://example.com/'); for(const u of ['javascript:alert(1)','data:text/html,x','file:///C:/x','https://name:pass@example.com']) assert.throws(()=>C.normalizeUrl(u)); });
test('拒绝错误版本、空分类、重复 ID、超限名称和非法图片', () => { for(const change of [d=>d.version=2,d=>d.categories=[],d=>d.categories[1].id=d.categories[0].id,d=>d.categories[0].name='x'.repeat(25),d=>d.settings.backgroundImage='javascript:x',d=>d.settings.engine='__proto__']) { const d=C.defaults(); change(d); assert.throws(()=>C.validate(d)); } });
test('配置只提取已知字段，保留合法的纯文本名称', () => { const d=C.defaults(); d.extra='untrusted'; d.categories[0].sites[0].name='<img src=x onerror=alert(1)>'; const v=C.validate(d); assert.equal(v.extra,undefined); assert.equal(v.categories[0].sites[0].name,d.categories[0].sites[0].name); });
test('拖拽排序支持前后移动和无效目标', () => { const list=[{id:'a'},{id:'b'},{id:'c'}]; assert.ok(C.reorder(list,'a','c')); assert.deepEqual(list.map(x=>x.id),['b','c','a']); assert.ok(C.reorder(list,'a','b')); assert.deepEqual(list.map(x=>x.id),['a','b','c']); assert.equal(C.reorder(list,'x','a'),false); });
