from pathlib import Path
import base64
root=Path(__file__).resolve().parents[1]/'site/assets'
def data(n):return 'data:image/jpeg;base64,'+base64.b64encode((root/n).read_bytes()).decode()
for lang in ['zh','en']:
 title=['自在，是一种','向前的力量。'] if lang=='zh' else ['MOVE WITH EASE.','MOVE FORWARD.']
 sub='为你的品牌，发现下一款轻盈之选。' if lang=='zh' else 'Discover the next essential for your brand.'
 btn='探索全部款式' if lang=='zh' else 'EXPLORE ALL STYLES'
 svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="920" viewBox="0 0 2400 920"><defs><linearGradient id="bg"><stop stop-color="#e5e4ed"/><stop offset="1" stop-color="#f2eff3"/></linearGradient></defs><rect width="2400" height="920" fill="url(#bg)"/><image href="{data('p14-0.jpg')}" x="75" y="-30" width="660" height="990" preserveAspectRatio="xMidYMid slice" style="mix-blend-mode:multiply"/><image href="{data('p10-1.jpg')}" x="645" y="55" width="580" height="870" preserveAspectRatio="xMidYMid slice" style="mix-blend-mode:multiply"/><g fill="#272530" font-family="Arial, PingFang SC, sans-serif"><text x="1390" y="225" font-size="21" letter-spacing="7">EASEMOTION · ACTIVE ESSENTIALS</text><text x="1380" y="380" font-size="{88 if lang=='zh' else 65}" font-weight="500">{title[0]}</text><text x="1380" y="495" font-size="{88 if lang=='zh' else 65}" font-weight="500">{title[1]}</text><text x="1390" y="580" font-size="28" fill="#62606c">{sub}</text><rect x="1390" y="655" width="420" height="82" fill="#292731"/><text x="1430" y="707" font-size="23" fill="white" letter-spacing="2">{btn} ↗</text><text x="1390" y="835" font-size="17" letter-spacing="5" fill="#7f7b89">EASE MIND · EASE BODY · EASE MOTION</text></g></svg>'''
 (root/f'home-banner-{lang}.svg').write_text(svg)
