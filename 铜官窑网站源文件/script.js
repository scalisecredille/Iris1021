// 原生 JavaScript：导航菜单、图片讲解弹窗与本地纹样搜索。
const menuButton = document.querySelector('.header__menu');
const navigation = document.querySelector('.header__nav');
menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  navigation.classList.toggle('header__nav--open', !isOpen);
});
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('header__nav--open');
  }
});
const details = {
  bird: ['花鸟纹展厅 · Bird & Flower', '847e435c0c171e6feef356123be112d73661df54', '观察花枝、叶片与飞鸟的组合，欣赏设计稿中的花鸟纹样。'],
  poetry: ['诗词纹展厅 · Poetry & Inscription', '310fd23bd6ce5f503b23599e6a365b22d2e27dfe', '以文字为纹饰，观察书写的笔触、节奏与器物表面的关系。'],
  figure: ['人物纹展厅 · Figure Motifs', 'f913272b7f965457126927bc05f262e140fec89e', '从人物姿态、衣饰与构图细节，阅读纹样中的故事。'],
  geometric: ['几何纹展厅 · Geometric Motifs', 'acb7f5d82e46e3b22746afa0fcbac36224fa10cb', '观察旋转、重复与线条变化组成的装饰节奏。'],
  vessel: ['器物纹展厅 · Vessel Motifs', '2735dd2f35d316ca51ec2d0f419ef556f5561979', '观察器形与纹饰相互呼应的方式。'],
  hall: ['Flower and Bird Special Exhibition Hall', '9e0543b3a72a604967e576e8a348e83d5467e6fe', '花鸟专题展厅设计图。'],
  animal: ['Animal Print Explanation · 动物纹样讲解', '10f48e5e0a64f3fb1c13683b79ce612953717fc7', '查看设计稿提供的动物纹样图解。当前素材中没有对应讲解视频，因此这里展示图文内容。'],
  extraction: ['Explanation of Pattern Extraction · 纹样提取', '7dea2f644cc13253919f977cb68df1aaf843ae01', '从器物图像中观察纹样，再梳理轮廓、线条与色彩。'],
  setup: ['Exhibition Hall Setup · 展厅陈列', 'bb9d6415966e0b0c6fcf92502289564c8571cebf', '查看展板、空间与灯光的整体陈列设计。'],
  analysis: ['Analysis of Humanoid Patterns · 人物纹样分析', 'd4556a4eb4d6c186bc91519c4a4713815d2f9570', '查看人物纹样分析图。当前素材中没有对应讲解视频，因此这里展示图文内容。']
};
const detailDialog = document.querySelector('#detail-dialog');
const searchDialog = document.querySelector('#search-dialog');
function showDetail(key) {
  const [title, image, description] = details[key];
  document.querySelector('#detail-title').textContent = title;
  const preview = document.querySelector('#detail-image');
  preview.hidden = false;
  preview.src = window.tongguanImage(`assets/${image}.webp`);
  preview.alt = title;
  document.querySelector('#detail-description').textContent = description;
  detailDialog.showModal();
}
document.querySelectorAll('[data-detail]').forEach((button) => {
  button.addEventListener('click', () => showDetail(button.dataset.detail));
});
document.querySelectorAll('.dialog').forEach((dialog) => {
  dialog.querySelector('.dialog__close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
});
document.querySelectorAll('[data-account]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelector('#detail-title').textContent = 'Visitor access · 访客浏览';
    document.querySelector('#detail-image').hidden = true;
    document.querySelector('#detail-description').textContent = '所有展厅内容均可直接浏览。此静态网页尚未接入账号服务，无需登录。';
    detailDialog.showModal();
  });
});
function searchPatterns() {
  const keyword = document.querySelector('#search-input').value.trim().toLowerCase();
  const results = document.querySelector('#search-results');
  results.replaceChildren();
  Object.entries(details).slice(0, 5).filter(([, value]) => value[0].toLowerCase().includes(keyword)).forEach(([key, value]) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = value[0];
    button.addEventListener('click', () => { searchDialog.close(); showDetail(key); });
    item.append(button);
    results.append(item);
  });
  if (!results.children.length) results.textContent = '未找到纹样，请尝试“花鸟”“诗词”“人物”“几何”或“器物”。';
}
document.querySelector('#search-open').addEventListener('click', () => { searchDialog.showModal(); searchPatterns(); document.querySelector('#search-input').focus(); });
document.querySelector('#search-form').addEventListener('submit', (event) => { event.preventDefault(); searchPatterns(); });
document.querySelector('#search-input').addEventListener('input', searchPatterns);
