/* Keep every editable label in Chinese first, with its English translation below.
   The observer also covers labels replaced by the existing gallery and treasure scripts. */
(() => {
  const dictionary = new Map();
  const add = (zh, en, ...aliases) => [zh, en, ...aliases].forEach(key => dictionary.set(key, [zh, en]));

  // Additional galleries share the same Chinese-first renderer.
  [
    ['03 人形纹展厅','03 Figure Gallery'],['05 器形纹展厅','05 Vessel Gallery'],
    ['人形纹','Figure Motifs'],['器形纹','Vessel Motifs'],['上一件','Previous item'],['下一件','Next item'],
    ['发现器上人物','Discover the figure'],['纹样提取','Extracted Motif'],['原照对照','Original Photograph'],
    ['褐斑贴花舞蹈人物壶','Ewer with Applied Dancer'],['模印贴舞乐纹执壶 · 侧面一','Music and Dance Ewer · Side One'],
    ['模印贴舞乐纹执壶 · 正面','Music and Dance Ewer · Front'],['模印贴舞乐纹执壶 · 侧面二','Music and Dance Ewer · Side Two'],
    ['青釉褐彩贴花人物纹壶','Celadon Ewer with Applied Figure'],['舞蹈人物纹壶 · 另一照片','Dancer Ewer · Another Photograph'],['贴花舞乐人物纹残壶','Damaged Ewer with Applied Musicians'],
    ['放射线纹盘','Radiating Line Plate'],['四瓣旋纹盘','Four-petal Spiral Plate'],['褐绿彩曲线纹盘','Brown and Green Curved-line Plate'],['同心弧线纹盘','Concentric Arc Plate'],['卷叶纹盘','Leaf Scroll Plate'],['褐绿彩流线纹盘','Brown and Green Flowing-line Plate'],['七旋纹盘','Seven-spiral Plate'],['褐绿彩云纹盘','Brown and Green Cloud Plate'],['青釉褐绿彩云气纹瓷碗','Celadon Bowl with Brown and Green Clouds'],
    ['横向探索器上的人物与舞乐。','Explore the figures, music and dance on ceramics.'],['横向探索盘碗器形与纹饰。','Explore the shapes and motifs of bowls and plates.'],
    ['收藏保存在当前浏览器中；也可以下载透明 WebP 留存。','Saved in this browser. Download a transparent WebP to keep a copy.'],
    ['保留原照供观察人物衣褶、釉面与残损，放大不会补绘原照细节。','Examine clothing, glaze and damage in the original photograph. Zooming does not reconstruct details.'],
    ['七张照片包含同一器物的不同角度，并不代表七件独立文物。拖动、触控滑动或使用前后按钮浏览；方向键切换，Enter 提取。名称依据素材标注。','The seven photographs include different views of the same objects. Drag, swipe or use the buttons to browse; use arrow keys to navigate and Enter to extract. Names follow the supplied material.'],
    ['拖动、触控滑动或使用前后按钮浏览；键盘方向键可切换器物。名称按照片特征标注，展示编号为本站索引。','Drag, swipe or use the buttons to browse. Arrow keys navigate the objects. Names describe the photographs; numbers are site references.'],
    ['下载透明纹样 WebP ↓','Download transparent motif WebP ↓'],
    ['提取器上纹样','Extract the Vessel Motif'],['选择上方器物，查看透明纹饰','Select an object above to view its transparent motif'],
    ['从纹饰区域取色。釉面反光会影响提取，可对照原图。','Colours are sampled from the motif. Glaze reflections affect extraction; compare with the original.'],
    ['AI-REFINED · 纹样设计版','AI-refined Motif Design'],
    ['依据照片清理纹样，供设计使用；可切换原照对照。器物与人物纹样经 AI 辅助去背景，细节请以原照为准。','Motifs are cleaned from photographs for design use. AI assists background removal; consult the originals for authentic details.'],
    ['依据照片清理纹样，供设计使用；可切换原照对照。器物展示图清理了背景与托架，局部遮挡处经补全。','Motifs are cleaned for design use. Backgrounds and supports were removed and obscured areas reconstructed; compare with the originals.']
  ].forEach(pair=>add(...pair));
  // Global navigation and main exhibition.
  add("跳至主要内容", "Skip to content");
  add("铜官窑", "Tongguan Kiln");
  add("菜单", "Menu");
  add("数字展厅", "Digital Exhibition Hall");
  add("纹样资料", "Pattern Archive", "Pattern data");
  add("创意工坊", "Creative Workshop");
  add("探寻瓷器之路", "Explore the Porcelain Road", "Exploring the Porcelain Road");
  add("黑石号寻宝", "Black Stone Ship Treasure Hunt");
  add("登录", "Log in");
  add("请选择想要进入的展厅", "Choose a gallery to begin", "Please click on the exhibition hall you want to go to");
  add("欢迎来到展厅", "Welcome to the exhibition");
  add("以纹样为线索，走进铜官窑的审美世界", "Using patterns as a clue to enter the aesthetic world of Tongguan Kiln");
  add("百种纹样，自由探索", "Explore a world of patterns", "A hundred patterns, feel free to choose");
  add("专题展厅", "Special Exhibition Hall");
  add("花鸟纹专题展厅", "Bird & Flower Special Exhibition", "Flower and Bird Special Exhibition Hall");
  add("动物纹样图解", "Animal Motif Guide", "Animal Print Explanation");
  add("纹样提取图解", "Pattern Extraction Guide", "Explanation of Pattern Extraction");
  add("数字展厅陈列", "Exhibition Hall Design", "Exhibition Hall Setup");
  add("人物纹样分析", "Figure Motif Analysis", "Analysis of Humanoid Patterns");
  add("纹样展厅", "Pattern Galleries", "Pattern galleries · 纹样展厅");
  add("专题展厅", "Exhibitions", "Exhibitions · 专题展厅");
  add("返回顶部 ↑", "Back to top ↑");
  add("搜索纹样", "Search Patterns", "Search patterns · 搜索纹样");
  add("关键词", "Keyword", "Keyword / 关键词");
  add("搜索", "Search");
  add("访客浏览", "Visitor Access", "Visitor access · 访客浏览");
  add("所有展厅内容均可直接浏览。此静态网页尚未接入账号服务，无需登录。", "All galleries are open to visitors. This static site does not require an account.");
  add("未找到纹样，请尝试“花鸟”“诗词”“人物”“几何”或“器物”。", "No matching pattern. Try bird, poetry, figure, geometry or vessel.");
  add("花鸟纹展厅", "Bird & Flower Gallery", "花鸟纹展厅 · Bird & Flower");
  add("诗词纹展厅", "Poetry & Inscription Gallery", "诗词纹展厅 · Poetry & Inscription");
  add("人物纹展厅", "Figure Motif Gallery", "人物纹展厅 · Figure Motifs");
  add("几何纹展厅", "Geometric Motif Gallery", "几何纹展厅 · Geometric Motifs");
  add("器物纹展厅", "Vessel Motif Gallery", "器物纹展厅 · Vessel Motifs");
  add("观察花枝、叶片与飞鸟的组合，欣赏设计稿中的花鸟纹样。", "Observe how flowers, leaves and birds form a decorative composition.");
  add("以文字为纹饰，观察书写的笔触、节奏与器物表面的关系。", "Explore the brushwork and rhythm of inscriptions across ceramic surfaces.");
  add("从人物姿态、衣饰与构图细节，阅读纹样中的故事。", "Read the stories in figures, clothing and composition.");
  add("观察旋转、重复与线条变化组成的装饰节奏。", "Discover the rhythm of rotation, repetition and line.");
  add("观察器形与纹饰相互呼应的方式。", "See how vessel form and ornament respond to one another.");
  add("花鸟专题展厅设计图。", "A visual design for the Bird & Flower exhibition.");
  add("查看设计稿提供的动物纹样图解。当前素材中没有对应讲解视频，因此这里展示图文内容。", "Explore the illustrated animal motif guide in the design materials.");
  add("从器物图像中观察纹样，再梳理轮廓、线条与色彩。", "Study motifs in vessel photographs, then trace their contours, lines and colours.");
  add("查看展板、空间与灯光的整体陈列设计。", "Explore the exhibition panels, space and lighting.");
  add("查看人物纹样分析图。当前素材中没有对应讲解视频，因此这里展示图文内容。", "Explore the illustrated analysis of figure motifs.");

  // Gallery navigation, objects and interaction.
  add("02 诗词纹展厅", "02 Poetry Gallery");
  add("01 花鸟纹展厅", "01 Bird & Flower Gallery");
  add("探索", "Explore");
  add("纹样", "Patterns");
  add("收藏", "Collection");
  add("诗词纹", "Poetic Inscriptions");
  add("花鸟纹", "Bird & Flower Motifs");
  add("发现诗文纹", "Poetic inscription found");
  add("发现器上纹饰", "A motif is revealed");
  add("点击提取 ↗", "Tap to extract ↗");
  add("残口诗文壶", "Poetry Ewer with Damaged Rim");
  add("诗文碗", "Poetry Bowl");
  add("馆藏诗文执壶", "Museum Poetry Ewer");
  add("方寸心诗文壶 · 侧视", "Poetry Ewer · Side View");
  add("方寸心诗文壶 · 正视", "Poetry Ewer · Front View");
  add("花鸟纹执壶", "Bird & Flower Ewer");
  add("水鸟纹执壶", "Waterbird Ewer");
  add("褐绿彩云纹双耳罐", "Brown-Green Cloud Jar");
  add("花叶纹碗", "Flower & Leaf Bowl");
  add("鱼纹盘", "Fish Motif Plate");
  add("卷草花叶纹碗", "Scroll & Leaf Bowl");
  add("展示编号为本站索引；后两件为同一诗文壶的不同视角。提供原照片提取与 AI 修饰设计版；设计版中的字形请对照原图使用。", "Numbers are site references. The final two views show one ewer. Compare AI refined lettering with the original photograph.");
  add("展示编号为本站索引。除花鸟与花叶纹外，另展示所提供的云纹罐与鱼纹盘，名称按照片纹饰标注。", "Numbers are site references. The collection also includes a cloud jar and fish plate; names follow the photographed motifs.");
  add("唤醒器上诗", "Awaken the Verse on the Vessel");
  add("发现器上生机", "Discover Nature on the Vessel");
  add("探索器物", "Explore the Vessel");
  add("发现笔迹", "Find the Brushwork");
  add("发现纹饰", "Find the Motif");
  add("提取纹样", "Extract the Pattern");
  add("细节观察", "Examine the Details");
  add("收藏纹样", "Save the Pattern");
  add("将鼠标移到器物上，或用 Tab 选中后按 Enter。", "Hover over a vessel, or focus it with Tab and press Enter.");
  add("查看原始照片 ↗", "View Original Photo ↗");
  add("修饰设计版", "Refined Design");
  add("金色显纹", "Gold Overlay");
  add("原色笔迹", "Original Brushwork");
  add("原色纹饰", "Original Motif");
  add("等待唤醒", "Waiting to Reveal");
  add("选择上方器物，查看题字与修饰版", "Select a vessel to view its inscription and refined design.");
  add("选择上方器物，查看纹饰与修饰版", "Select a vessel to view its motif and refined design.");
  add("＋ 收藏纹样", "Save Pattern");
  add("✓ 已收藏 · 取消", "Saved · Remove");
  add("↓ 下载透明纹样", "Download Transparent Pattern");
  add("修饰设计版", "AI Refined Design", "AI-REFINED · 修饰设计版");
  add("基于原纹饰清理与矫正，供二次设计；非文物原貌复原。可切换原提取对照。", "Cleaned and corrected for reuse in design. Compare with the original extraction; this is not a reconstruction of the original artefact.");
  add("高清纹样展示", "High-Resolution Pattern View");
  add("＋ 数字放大镜", "Digital Magnifier");
  add("笔触", "Brushwork", "笔触 / BRUSHWORK");
  add("釉面", "Glaze", "釉面 / GLAZE");
  add("器物色谱", "Vessel Colour Palette");
  add("从所选照片的题字区域取色。釉面裂纹与光影可能残留于提取结果，可对照原图。", "Colours come from the selected inscription photo. Compare the extraction with the original for glaze cracks and lighting.");
  add("从所选照片的纹饰区域取色。釉面裂纹与光影可能残留于提取结果，可对照原图。", "Colours come from the selected motif photo. Compare the extraction with the original for glaze cracks and lighting.");
  add("切换花鸟纹 →", "Switch to Bird & Flower →");
  add("← 切换诗词纹", "← Switch to Poetry");
  add("← 返回首页", "← Back to Home");
  add("从器物中，唤醒千年诗意。", "Awaken a thousand years of poetry through objects.");
  add("从器物中，唤醒千年生机。", "Awaken a thousand years of nature through objects.");
  add("我的纹样档案 ↗", "My Pattern Archive ↗");
  add("我的纹样档案", "My Pattern Archive");
  add("请开启 JavaScript 以使用光束、题字提取和收藏功能。仍可点击“查看原始照片”浏览素材。", "Enable JavaScript for the light beam, extraction and collection. Original photos remain available.");
  add("请开启 JavaScript 以使用光束、纹饰提取和收藏功能。仍可点击“查看原始照片”浏览素材。", "Enable JavaScript for the light beam, extraction and collection. Original photos remain available.");
  add("笔触与釉面 · 原像素观察", "Brushwork & Glaze · Original Pixel View");
  add("放大倍率", "Magnification");
  add("放大原始照片，不以 AI 补绘细节。放大后可滚动观察。", "Zoom into the original photograph without AI generated detail. Scroll to inspect it.");
  add("收藏保存在当前浏览器中；也可以下载透明 WebP 留存。", "Your collection is saved in this browser. You can also download a transparent WebP.");
  add("档案尚空。探索一件器物，提取并收藏它的纹饰。", "Your archive is empty. Explore a vessel, extract a motif and save it.");
  add("下载修饰版透明 WebP ↓", "Download Refined Transparent WebP ↓");
  add("已存入本机纹样档案，可从顶部“收藏”查看。", "Saved to your local pattern archive. Open Collection in the top navigation.");
  add("已加入本次浏览的收藏；浏览器禁止持久保存，请下载 WebP 留存。", "Saved for this visit. Download the WebP to keep a copy.");
  add("已取消此纹样的收藏。", "This pattern has been removed from your collection.");

  // Black Stone Ship journey and object viewer.
  add("海上寻宝", "BLACK STONE SHIP", "BLACK STONE · 海上寻宝");
  add("移动手掌改变航向，沿船身寻找沉睡在货舱里的铜官窑器物。", "Move your palm to steer along the ship and uncover Tongguan ceramics hidden in its hold.");
  add("开启手势探索", "Start Gesture Exploration");
  add("关闭手势探索", "Stop Gesture Exploration");
  add("拖动船体探索；握拳靠近宝物可解锁。", "Drag the ship to explore. Make a fist near a treasure to unlock it.");
  add("手势识别已开启", "Gesture Tracking On");
  add("拖动航行", "Drag to Sail");
  add("靠近宝物", "Approach a Treasure");
  add("握拳解锁", "Make a Fist to Unlock");
  add("捏住旋转器物", "Pinch to Rotate");
  add("船体为参照模型照片制作的情境复原图；器物使用本站原有文物照片。摄像头画面仅在本机用于手势识别。", "The ship is a visual reconstruction based on a model photograph. Vessels use the site's original photographs. Camera frames are processed on your device.");
  add("已发现 0 / 3 件器物", "0 of 3 artefacts found");
  add("寻得器物", "TREASURE FOUND", "TREASURE FOUND · 器物观察");
  add("拖动器物或在摄像头前捏合手指，旋转 3D 概念复原模型。照片可供查看原始纹饰；模型并非文物实物扫描件。", "Drag the vessel or pinch in front of the camera to rotate its 3D concept model. Switch to the original photo to see authentic details.");
  add("返回船体继续寻宝", "Return to the Ship");
  add("查看原始照片", "View Original Photo");
  add("查看 3D 复原", "View 3D Reconstruction");
  add("从诗文纹饰入手观察器身、釉色和题字。船首的发光线索带你进入器物观察。", "Observe the vessel's form, glaze and inscription. The glowing clue at the bow opens the object viewer.");
  add("残缺的口沿保留了器物的历史痕迹。靠近船舱，观察壶身上的诗文。", "The damaged rim bears traces of its history. Approach the hold to examine the inscription.");
  add("从船尾发现诗文碗。转动观察碗的轮廓，再放大阅读原始照片中的题字。", "Find the poetry bowl near the stern. Rotate its form, then study the inscription in the original photograph.");
  add("摄像头已关闭；可继续拖动船体并点击宝物。", "Camera off. Continue by dragging the ship and tapping treasures.");
  add("正在加载手势识别并请求摄像头权限…", "Loading gesture tracking and requesting camera access…");
  add("手势已开启：移动手掌改变船体位置；握拳解锁；双手张合缩放。", "Gesture tracking on: move your palm to steer, make a fist to unlock, and spread your hands to zoom.");
  add("手势识别暂时中断，可继续使用拖动和点击。", "Gesture tracking paused. You can still drag and tap.");
  add("握拳已识别；把手移动到发光宝物附近解锁。", "Fist detected. Move it close to a glowing treasure to unlock it.");

  const special = {
    ".hero__title": ["铜官窑纹样", "Patterns of Tongguan"],
    ".patterns__intro p:first-child": ["铜官窑纹样", "Patterns of Tongguan"],
    ".patterns__heading h2": ["选择你的纹样", "Choose Your Pattern"],
    ".patterns__closing": ["从窑火到海洋，连接世界", "From Kiln Fire to the Ocean · Connecting the World"]
  };
  const galleryNames = {
    bird: ["花鸟纹展厅", "Bird & Flower Gallery"],
    poetry: ["诗词纹展厅", "Poetry & Inscription Gallery"],
    figure: ["人物纹展厅", "Figure Motif Gallery"],
    geometric: ["几何纹展厅", "Geometric Motif Gallery"],
    vessel: ["器物纹展厅", "Vessel Motif Gallery"]
  };
  const exhibitionNames = [
    ["花鸟纹专题展厅", "Bird & Flower Special Exhibition"],
    ["动物纹样图解", "Animal Motif Guide"],
    ["纹样提取图解", "Pattern Extraction Guide"],
    ["数字展厅陈列", "Exhibition Hall Design"],
    ["人物纹样分析", "Figure Motif Analysis"]
  ];

  function makePair(zh, en) {
    const wrapper = document.createElement("span");
    wrapper.className = "bi-pair";
    const first = document.createElement("span");
    first.className = "bi-zh";
    first.lang = "zh-CN";
    first.textContent = zh;
    const second = document.createElement("span");
    second.className = "bi-en";
    second.lang = "en";
    second.textContent = en;
    wrapper.append(first, second);
    return wrapper;
  }
  function setPair(element, zh, en) {
    if (!element) return;
    element.replaceChildren(makePair(zh, en));
    element.dataset.biCustom = "true";
  }
  for (const [selector, [zh, en]] of Object.entries(special)) {
    setPair(document.querySelector(selector), zh, en);
  }
  for (const [key, [zh, en]] of Object.entries(galleryNames)) {
    setPair(document.querySelector(`.hero__gallery--${key} a > span`), zh, en);
  }
  document.querySelectorAll('.pattern-provenance').forEach(element => {
    const note=element.querySelector('span');
    const title=element.firstChild;
    if(title && title.nodeType===Node.TEXT_NODE && title.textContent.includes('AI-REFINED')) title.replaceWith(makePair('AI 修饰设计版','AI-refined Design'));
  });
  document.querySelectorAll(".extraction__guide").forEach(guide => {
    const category = guide.querySelector(".hall-eyebrow");
    const heading = guide.querySelector("h3");
    if (category && heading) heading.after(category);
  });
  document.querySelectorAll(".exhibition h3").forEach((heading, index) => {
    const arrow = heading.querySelector("span");
    const pair = exhibitionNames[index];
    if (!pair) return;
    heading.replaceChildren(makePair(...pair));
    if (arrow) heading.append(arrow);
    heading.dataset.biCustom = "true";
  });

  function translate(value) {
    const exact = dictionary.get(value);
    if (exact) return exact;
    let m;
    if ((m = value.match(/^(\d+)–(\d+) \/ 共 (\d+) [件项]$/))) return [value, `${m[1]}–${m[2]} / ${m[3]} items`];
    if (value.startsWith('照片来源：')) return [value, 'Photo credit: ' + value.slice(5)];
    if ((m = value.match(/^已发现 (\d+) \/ 3 件器物$/))) return [value, `${m[1]} of 3 artefacts found`];
    if (value.includes("3 / 3 件器物已发现")) return [value, "All 3 artefacts found · Treasure archive complete"];
    if ((m = value.match(/^船体缩放 (\d+)%；/))) return [value, `Ship zoom ${m[1]}%. Drag or move your palm to keep exploring.`];
    if (value.startsWith("已解锁")) return [value, "Treasure unlocked. Return to the ship to find the others."];
    if (value.startsWith("无法开启手势：")) return [value, "Gesture tracking is unavailable. Continue with mouse or touch."];
    if (value.startsWith("正在从")) return [value, "Separating the original motif from the selected vessel…"];
    if (value.startsWith("已载入 ")) return [value, "Pattern loaded. Download the refined version or compare with the original extraction."];
    if (value.startsWith("发现") && value.endsWith("上的纹饰，点击器物提取。")) return [value, "Motif found. Select the vessel to extract it."];
    if (/^[A-Z]{2}-\d{3} · AI 修饰设计版$/.test(value)) return [value, "AI Refined Design"];
    return null;
  }
  const skip = [
    "script", "style", "noscript", "option", ".bi-pair", "[data-bi-custom]",
    ".hall-brand", ".hall-nav__links", ".hall-intro__copy h2",
    ".hall-intro__copy .hall-eyebrow", ".hall-intro__description",
    ".hall-intro__english", ".hall-motto", ".hall-explore__instruction",
    ".artifact__plinth small", ".archive-action small",
    ".extraction__guide .hall-eyebrow", ".extraction__subtitle",
    ".extraction__detail h4", ".extraction__detail .hall-eyebrow",
    ".hall-dialog__header", ".blackstone__cursor"
  ].join(",");
  function enhance(element) {
    if (!(element instanceof Element) || element.closest(skip)) return;
    if (element.childElementCount === 0) {
      const value = element.textContent.trim().replace(/\s+/g, " ");
      const pair = translate(value);
      if (pair) {
        element.replaceChildren(makePair(...pair));
        element.classList.add("bi-host");
      }
      return;
    }
    for (const node of [...element.childNodes]) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const value = node.textContent.trim().replace(/\s+/g, " ");
      const pair = translate(value);
      if (pair) node.replaceWith(makePair(...pair));
    }
  }
  function scan(root) {
    if (root instanceof Element) enhance(root);
    if (root.querySelectorAll) root.querySelectorAll("*").forEach(enhance);
  }
  scan(document.body);
  const pending = new Set();
  let scheduled = false;
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.target instanceof Element) pending.add(record.target);
      record.addedNodes.forEach(node => { if (node instanceof Element) pending.add(node); });
    }
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      const targets = [...pending];
      pending.clear();
      targets.forEach(scan);
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
})();
