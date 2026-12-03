/* PRISMA · AI 视频提示词工作台 · 零依赖 */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* 模块切换 */
  $$('.rail-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.rail-btn').forEach(function (x) { x.classList.remove('active'); });
      $$('.mod').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      $('#mod-' + b.getAttribute('data-mod')).classList.add('active');
    });
  });

  /* 复制 */
  function copy(text, btn) {
    if (!text) return;
    var done = function () { var o = btn.textContent; btn.textContent = '已复制'; setTimeout(function () { btn.textContent = o; }, 1200); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { fb(text, done); });
    else fb(text, done);
  }
  function fb(t, cb) {
    var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); cb(); } catch (e) {} document.body.removeChild(ta);
  }

  /* 01 生成器 */
  var FIELDS = ['Subject','Action','Scene','Camera','Light','Style','Mood','Quality'];
  function genUpdate() {
    var parts = [];
    FIELDS.forEach(function (f) {
      var v = $('#g' + f).value.trim();
      if (v) parts.push(v);
    });
    $('#genOut').textContent = parts.length ? parts.join(', ') : '填写左侧字段后，提示词将在这里生成';
  }
  FIELDS.forEach(function (f) { $('#g' + f).addEventListener('input', genUpdate); });
  genUpdate();
  $('#genCopy').addEventListener('click', function () { copy($('#genOut').textContent, this); });
  function negUpdate() { $('#negOut').textContent = $('#negInput').value.trim(); }
  $('#negInput').addEventListener('input', negUpdate);
  $('#negCopy').addEventListener('click', function () { copy($('#negOut').textContent, this); });

  /* 02 镜头库 */
  var SHOTS = [
    {g:'镜头运动',items:[['推镜头','dolly in'],['拉镜头','dolly out'],['摇镜头','pan'],['移镜头','truck / tracking shot'],['跟镜头','follow shot'],['升降镜头','crane shot'],['航拍','aerial shot'],['手持','handheld'],['斯坦尼康','steadicam']]},
    {g:'景别',items:[['大特写','extreme close-up'],['特写','close-up'],['中景','medium shot'],['全景','wide shot'],['远景','long shot'],['鸟瞰','bird\'s eye view'],['低角度','low angle shot'],['过肩镜头','over-the-shoulder']]},
    {g:'镜头语言',items:[['慢动作','slow motion'],['延时','time-lapse'],['定格','freeze frame'],['一镜到底','one continuous take'],['蒙太奇','montage'],['分屏','split screen'],['主观视角','POV shot'],['焦点转移','rack focus']]},
    {g:'光学效果',items:[['浅景深','shallow depth of field'],['镜头光晕','lens flare'],['散景','bokeh'],['畸变','fisheye lens'],['长焦压缩','telephoto compression'],['运动模糊','motion blur']]}
  ];
  var libHtml = '';
  SHOTS.forEach(function (group) {
    libHtml += '<div class="lib-group"><h3>' + group.g + '</h3>';
    group.items.forEach(function (it) {
      libHtml += '<div class="lib-item" data-copy-text="' + it[1].replace(/"/g, '&quot;') + '"><span class="zh">' + it[0] + '</span><span class="en">' + it[1] + '</span></div>';
    });
    libHtml += '</div>';
  });
  $('#shotLib').innerHTML = libHtml;
  $$('.lib-item').forEach(function (item) {
    item.addEventListener('click', function () { copy(item.getAttribute('data-copy-text'), item); });
  });

  /* 03 风格模板 */
  var TPLS = [
    {name:'赛博朋克',desc:'霓虹灯、雨夜、未来都市，冷色调与高对比',tags:['cyberpunk','neon','night','rain'],v:{Style:'cyberpunk, neon-lit',Light:'vibrant neon reflections, high contrast',Mood:'mysterious, energetic'}},
    {name:'电影质感',desc:'胶片颗粒、柔光、叙事感镜头，经典电影语言',tags:['cinematic','film grain','35mm'],v:{Style:'cinematic, film grain, 35mm',Light:'soft key light, shallow depth of field',Mood:'dramatic, emotional'}},
    {name:'日系清新',desc:'柔和自然光、低饱和、安静治愈的氛围',tags:['japanese','minimal','soft'],v:{Style:'Japanese aesthetic, minimal',Light:'soft natural daylight',Mood:'calm, healing, serene'}},
    {name:'纪录片',desc:'真实感、自然光、手持镜头，客观记录',tags:['documentary','realistic','handheld'],v:{Style:'documentary style, realistic',Light:'natural light',Mood:'authentic, raw'}},
    {name:'梦幻童话',desc:'柔焦、光斑、柔和色彩，童话般的想象',tags:['dreamy','fantasy','pastel'],v:{Style:'dreamy, fantasy, pastel tones',Light:'soft glow, fairy lights',Mood:'whimsical, romantic'}},
    {name:'暗黑哥特',desc:'低照度、深色调、神秘压抑的氛围',tags:['gothic','dark','moody'],v:{Style:'gothic, dark fantasy',Light:'low-key lighting, deep shadows',Mood:'eerie, melancholic'}},
    {name:'商业广告',desc:'干净明亮、产品突出、高级质感',tags:['commercial','clean','premium'],v:{Style:'commercial, clean, premium',Light:'studio lighting, softbox',Mood:'confident, polished'}},
    {name:'自然风光',desc:'广阔天地、黄金时刻、壮丽景观',tags:['nature','landscape','golden hour'],v:{Style:'nature documentary, landscape',Light:'golden hour, natural',Mood:'majestic, peaceful'}}
  ];
  var tplHtml = '';
  TPLS.forEach(function (t, i) {
    tplHtml += '<div class="tpl" data-i="' + i + '"><div class="tpl-name">' + t.name + '</div><div class="tpl-desc">' + t.desc + '</div><div class="tpl-tags">' + t.tags.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div></div>';
  });
  $('#tplGrid').innerHTML = tplHtml;
  $$('.tpl').forEach(function (el) {
    el.addEventListener('click', function () {
      var t = TPLS[+el.getAttribute('data-i')];
      $('#gStyle').value = t.v.Style; $('#gLight').value = t.v.Light; $('#gMood').value = t.v.Mood;
      genUpdate();
      $$('.rail-btn')[0].click();
    });
  });

  /* 04 优化器 */
  var DICT = {
    '女孩':'a young girl','女人':'a woman','男孩':'a young boy','男人':'a man','老人':'an elderly person',
    '雨中':'in the rain','雨':'rain','雪':'snow','奔跑':'running','跑步':'running','走':'walking',
    '站':'standing','坐':'sitting','笑':'smiling','哭':'crying','跳舞':'dancing','飞':'flying',
    '赛博朋克':'cyberpunk','霓虹':'neon','夜晚':'at night','白天':'daytime','黄昏':'dusk','日出':'sunrise',
    '城市':'city','街道':'street','森林':'forest','海边':'by the sea','山':'mountains','沙漠':'desert',
    '阳光':'sunlight','慢动作':'slow motion','特写':'close-up','航拍':'aerial shot','电影':'cinematic',
    '唯美':'aesthetic','孤独':'lonely','开心':'joyful','忧伤':'melancholic','未来':'futuristic','古代':'ancient',
    '科幻':'sci-fi','梦幻':'dreamy','浪漫':'romantic','神秘':'mysterious','恐怖':'horror',
    '红色':'red','蓝色':'blue','白色':'white','黑色':'black','金色':'golden',
    '中国':'Chinese','日本':'Japanese','复古':'retro','极简':'minimal'
  };
  function optimize() {
    var raw = $('#optInput').value.trim();
    if (!raw) { $('#optOut').value = ''; return; }
    var translated = [], remaining = raw;
    Object.keys(DICT).forEach(function (k) {
      if (remaining.indexOf(k) !== -1) { translated.push(DICT[k]); remaining = remaining.split(k).join(''); }
    });
    // 保留原句中已有的英文词组
    var engWords = remaining.match(/[A-Za-z][A-Za-z0-9 .'-]{1,}/g) || [];
    engWords.forEach(function (w) { w = w.trim(); if (w.length > 1) translated.push(w); });
    // 去重保序
    var seen = {}, parts = [];
    translated.forEach(function (p) { var key = p.toLowerCase(); if (!seen[key]) { seen[key] = 1; parts.push(p); } });
    var extras = [];
    if (/cinematic|电影/.test(raw)) extras.push('35mm film grain');
    if (/neon|cyberpunk|霓虹|赛博/.test(raw)) extras.push('volumetric lighting, wet reflections');
    if (/rain|雨/.test(raw)) extras.push('raindrops on lens');
    if (/dreamy|梦幻/.test(raw)) extras.push('soft glow, pastel tones');
    extras.push('4K, highly detailed', 'shallow depth of field');
    $('#optOut').value = parts.join(', ') + ', ' + extras.join(', ');
  }
  $('#optGo').addEventListener('click', optimize);
  $('#optCopy').addEventListener('click', function () { copy($('#optOut').value, this); });
})();
