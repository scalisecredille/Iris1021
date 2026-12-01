from pathlib import Path
root = Path(__file__).resolve().parent.parent / '铜官窑网站源文件'
for name in ['index.html', 'poetry.html', 'birds.html']:
    p = root / name
    s = p.read_text(encoding='utf-8')
    if 'href="responsive.css"' not in s:
        s = s.replace('</head>', '<link rel="stylesheet" href="responsive.css">\n</head>')
    if name == 'index.html' and 'class="hero__picture"' not in s:
        s = s.replace('<h1 class="hero__title"', '''<picture class="hero__picture" aria-hidden="true">
        <source media="(max-width: 767px)" srcset="assets/hero-mobile.png">
        <img src="https://res.cloudinary.com/cnyrn2ex/image/upload/tg20260924--assets--dfc9826ac709879b1686ab74ef9c5ec762ea6c22.webp" alt="" width="1920" height="1000" fetchpriority="high">
      </picture>
      <h1 class="hero__title"''')
    p.write_text(s, encoding='utf-8')
