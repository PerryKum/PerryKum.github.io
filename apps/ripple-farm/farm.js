(() => {
  const $ = s => document.querySelector(s);
  const art = id => './art/' + id + '.png';
  const dialog = $('#downloads');
  const packages = [...dialog.querySelectorAll('.package')];
  const notes = dialog.querySelector('.notes');
  let loading = false;
  async function loadDownloads() {
    if (loading || packages[0].hasAttribute('href')) return;
    loading = true;
    notes.textContent = '正在获取下载地址…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch('https://api.github.com/repos/PerryKum/RippleFarm/releases/latest',
        {signal: controller.signal, credentials: 'omit'});
      if (response.status === 404) {
        notes.textContent = '游戏暂未发布';
        return;
      }
      if (!response.ok) throw new Error();
      const release = await response.json();
      const base = 'https://github.com/PerryKum/RippleFarm/releases/';
      const tag = release.tag_name;
      if (release.draft || release.prerelease || !/^v\d+\.\d+\.\d+$/.test(tag)) throw new Error();
      const files = packages.map(link => {
        const name = link.dataset.file;
        const item = release.assets.find(asset => asset.name === name);
        const url = base + 'download/' + tag + '/' + name;
        if (!item || item.browser_download_url !== url || !(item.size > 0)) throw new Error();
        return {url, size: item.size};
      });
      packages.forEach((link, i) => {
        link.href = files[i].url;
        link.querySelector('em').append(' · ' + (files[i].size / 1048576).toFixed(1) + ' MB');
        link.hidden = false;
      });
      dialog.querySelector('small').textContent = 'RIPPLE FARM · ' + tag.toUpperCase();
      const log = document.createElement('a');
      log.href = base + 'tag/' + tag;
      log.textContent = '版本说明 ↗';
      log.target = '_blank';
      log.rel = 'noopener';
      notes.replaceChildren(log);
    } catch {
      notes.textContent = '暂时无法获取下载地址，请稍后重试';
    } finally {
      clearTimeout(timeout);
      loading = false;
    }
  }
  $('[data-download]').onclick = () => {
    dialog.showModal();
    loadDownloads();
  };
  $('.close').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const {left, right, top, bottom} = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right ||
        event.clientY < top || event.clientY > bottom) dialog.close();
  };

  const menu = $('.menu');
  function toggleNav(open) {
    $('#nav').classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
  }
  document.addEventListener('click', e => toggleNav(menu.contains(e.target) && !$('#nav').classList.contains('open')));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#nav').classList.contains('open')) {
      toggleNav(false);
      menu.focus();
    }
  });

  const scenes = [
    ['start', '第一块田', '第一块地里长出了胡萝卜'],
    ['growing', '发芽到成熟', '不同生长阶段的作物'],
    ['harvest', '丰收时节', '稻草人守着满田的蔬果']
  ];
  const dots = scenes.map(([, title], i) => {
    const dot = document.createElement('button');
    dot.setAttribute('aria-label', title);
    dot.onclick = () => showScene(i);
    $('.dots').append(dot);
    return dot;
  });
  let scene = 0;
  function showScene(index) {
    scene = (index + scenes.length) % scenes.length;
    const [file, title, alt] = scenes[scene];
    $('.preview').src = art(file);
    $('.preview').alt = alt;
    $('.selection strong').textContent = title;
    dots.forEach((dot, i) => dot.setAttribute('aria-pressed', i === scene));
  }
  $('.selection button:first-child').onclick = () => showScene(scene - 1);
  $('.selection button:last-child').onclick = () => showScene(scene + 1);
  showScene(0);
})();
