"""Đáp án nhiễu không được hợp nghĩa (25/12/2026). Sinh nhieu.js dùng chung cho mọi bài.
   Mỗi dòng: từ : các từ KHÔNG được làm nhiễu ở dạng "Điền từ vào câu" vì điền vào câu đó vẫn nghe hợp lý.
   '*' = câu không đủ dữ kiện → hiện thêm nghĩa tiếng Việt làm gợi ý.  Từ không có trong bảng = không vướng.
   SYN = các từ gần nghĩa: không đứng chung trong câu hỏi NGHĨA của từ (Luyện tập, đấu trường, khu vui chơi, sổ từ).
   python3 tools/nhieu/gen.py <nhieu.js>   (cần /tmp/cz.json hoặc lessons/*/quiz.json để soát tên từ)"""
import json,sys,pathlib
R=pathlib.Path(__file__).resolve().parents[2]
T='''
#01
touched: nervous
embarrassing: memorable
performance: experience
audience: performance
nervous: touched
confidence: experience
experience: performance
memorable: embarrassing
#02
strict: touching
outskirts: campus
touching: unforgettable, strict
#03
pursue: depend on
independent: convenient
convenient: independent
#04
late night snack: broth
traditional: boneless
broth: rice noodles
rice noodles: broth
slices: broth
boneless: traditional
#05
screen: theatre
festival: theatre, puppet show
theatre: festival
strings: screen
fantastic: traditional
traditional: fantastic
puppet show: festival, theatre
#06
communal house: riverside, boat race, competitions
boat race: communal house, referee
elders: contestants, festival goers, referee
contestants: elders, festival goers
competitions: boat race, contestants
festival goers: contestants, elders, referee
family bonds: competitions
#07
ornamental trees: kumquat trees, peach blossoms, decorations, blooming flowers, bamboo pole, offerings
blooming flowers: kumquat trees, peach blossoms, ornamental trees, decorations, offerings
offerings: admiring, decorations
peach blossoms: ornamental trees, blooming flowers, bamboo pole, decorations, offerings, kumquat trees
kumquat trees: ornamental trees, blooming flowers, bamboo pole, decorations, offerings, peach blossoms
bamboo pole: communal house
decorations: offerings, admiring
#08
pork cooked in fish sauce: *
roast chicken: *
fried vegetables: *
fried tofu: *
spring rolls: *
shrimp: *
mineral water: *
green tea: *
winter melon juice: *
#09
butter and flour: instant noodles, vermicelli, glass noodles
family gathering: anniversary party
anniversary party: family gathering
instant noodles: glass noodles, vermicelli, spring roll, sweet soup, butter and flour
#10
songwriters: musicians
musicians: songwriters
human condition: 20th century
well-known: popular
popular: well-known, translated
#11
excited: lost
excuse me: *
cross the road: turn left, turn right, go straight
turn right: turn left, go straight, cross the road
turn left: turn right, go straight, cross the road
lost: excited, nearer
go straight: *
#12
friendlier: busy, crowded
fine weather: sandy beaches, modern buildings, outdoor activities
busy: crowded
crowded: busy
modern buildings: sandy beaches, outdoor activities
outdoor activities: sandy beaches, fine weather
sandy beaches: modern buildings, fine weather, outdoor activities
neighbourhood: suburbs, outdoor activities
suburbs: neighbourhood
#13
on time: amazing, wonderful
amazing: wonderful
wonderful: amazing
natural wonders: islands, scenery
islands: natural wonders, scenery
scenery: Geography Club, large island
Geography Club: large island, islands, natural wonders, scenery
#14
islands: caves, slopes, landscapes, Sand Dunes, seafood
caves: islands, slopes, landscapes, Sand Dunes, seafood
Sand Dunes: desert, landscapes, slopes, caves, islands, tourist attraction
slopes: Sand Dunes, desert
natural wonder: tourist attraction, desert, islands, landscapes
tourist attraction: natural wonder
landscapes: seafood, Sand Dunes, slopes, desert, caves, islands
seafood: landscapes, Sand Dunes, islands, caves, slopes
desert: natural wonder, tourist attraction
#15
pleasant: quiet and peaceful, clean and tidy
dirty and unsafe: narrow and busy
clean and tidy: quiet and peaceful, pleasant
narrow and busy: dirty and unsafe, quiet and peaceful
quiet and peaceful: clean and tidy, pleasant
#16
fine spray: silver thread, highest waterfall, cliff
tumbles and foams: sparkles
sparkles: tumbles and foams
silver thread: fine spray, cliff, spectacular scenery, highest waterfall
spectacular scenery: fine spray, cliff, silver thread
#17
super fresh: exciting, spooky
exciting: super fresh, spooky
spooky: super fresh, exciting
deep, dark caves: clear blue river
#18
national dish: takeaway, deep-rooted traditions
basic ingredients: carbohydrates
carbohydrates: basic ingredients
diverse landscapes: rolling hills, bustling urban areas, deep-rooted traditions
rolling hills: diverse landscapes, bustling urban areas
bustling urban areas: diverse landscapes, rolling hills
#19
occupied: magnificent
magnificent: occupied
temple complex: religious monument, national historic site, World Heritage Site, Communal House
religious monument: temple complex, national historic site, World Heritage Site, Communal House
national historic site: temple complex, religious monument, World Heritage Site
World Heritage Site: temple complex, religious monument, national historic site, Communal House
Communal House: temple complex, religious monument, World Heritage Site, national historic site
preservation efforts: future generations
#20
subjects: poems, famous speeches, important facts
poems: subjects, famous speeches, important facts
important facts: poems, subjects, famous speeches
famous speeches: poems, subjects, important facts
reciting: memorising
memorising: reciting
said out loud: instructed
#21
historical significance: treasures
royal city: must-see
must-see: royal city
splendid: delightful, medieval
delightful: splendid, medieval
medieval: splendid, delightful
treasures: districts
#22
family gatherings: communal house, open fire
natural materials: strong posts
strong posts: natural materials
communal house: staircase, open fire
stilt houses: family gatherings, natural materials
wild animals: open fire
#23
unique culture: community, folk tales
community: ethnic groups
ethnic groups: Buddhists
Buddhists: ethnic groups
practise their religion: earn a living, behave
handicraft products: folk tales
folk tales: handicraft products, unique culture
#24
respect: longevity flag
village temple: honourable place, longevity celebration
longevity flag: five-colour sticky rice, longevity celebration
congratulate: respect
#25
grilled pork: local specialities
local specialities: grilled pork
thrilling ride: brilliant tour, gong show, memorable
brilliant tour: thrilling ride, gong show
gong show: brilliant tour, thrilling ride
magnificent scenery: flora and fauna, gong show, local specialities
species: flora and fauna
flora and fauna: species, local specialities
#26
comfort zone: destination, souvenirs
brilliant: team-building
team-building: brilliant
culture workshops: souvenirs
discipline: cleanliness
cleanliness: discipline
interactive gallery: culture workshops, discipline, cleanliness
destination: interactive gallery, culture workshops, comfort zone
#27
historic: unique
unique: historic
emerging out of: supported by
supported by: emerging out of
Buddhist temple: construction, square-shaped pond
square-shaped pond: Buddhist temple
#28
Pantomime: motion-picture, clog dancer, comic artist
motion-picture: Pantomime, background music
comic artist: composer, professional entertainer, clog dancer
composer: comic artist, professional entertainer, clog dancer
professional entertainer: comic artist, composer, clog dancer
clog dancer: comic artist, composer, professional entertainer
onstage: Pantomime, background music, classic role
classic role: background music, Pantomime
background music: Pantomime, classic role
#29
main ingredients: herbs
herbs: main ingredients, lemongrass, beef shank, rice vermicelli, broth
broth: rice vermicelli, late-night snack, pork knuckle, main ingredients, stew
late-night snack: broth, stew
lemongrass: herbs, pork knuckle, broth, rice vermicelli
beef shank: pork knuckle, herbs, broth, rice vermicelli
pork knuckle: beef shank, lemongrass, rice vermicelli, broth
#30
close to nature: peaceful
peaceful: close to nature
travel brochure: stilt house
high posts: terraced fields
folk dances: terraced fields, ethnic group
#31
events: volunteers
pavement: art gallery
art gallery: pavement
take part in: attract, support
attract: support
#32
natural habitat: campsite, cultural monument
cultural monument: campsite, natural habitat
diversity of the flora: campfire, campsite, specialities, wildlife species, natural habitat, trekking
campsite: natural habitat, cultural monument
campfire: campsite
wildlife species: specialities
ecological tourism: trekking, campsite
#33
family reunions: fireworks celebration
flip: decorate
#34
brother of the groom: couple, bride and groom
custom: lasting tradition, ceremony, couple
lasting tradition: custom, ceremony
ceremony: lasting tradition, generation, custom
generation: couple, ceremony, custom, lasting tradition
ribbons: handles
handles: ribbons
couple: bride and groom, brother of the groom
bride and groom: couple, brother of the groom
togetherness: custom, lasting tradition, generation
#35
sweetened: 100% natural, freshness
energy: lime juice, spinach, freshness
freshness: summer heat, energy
100% natural: sweetened
lime juice: spinach, a hint of mint
spinach: lime juice, a hint of mint
summer heat: regular price
#36
raise money: donate
develop themselves: raise money, donate
donate: exchange
exchange: donate
community service: community activities
community activities: community service
#37
brides: couple
good luck: sign of trust, jewellery, happy future
happy future: sign of trust
sign of trust: happy future
jewellery: scarf
scarf: jewellery
couple: brides
#38
allocate: prioritise, review and adjust
prioritise: allocate, review and adjust
review and adjust: prioritise, allocate
prevent burnout: focus on the task at hand, prioritise, review and adjust
#39
redeveloped: reconstructed
reconstructed: redeveloped
cosmopolitan: multicultural, thriving, renowned, redeveloped, reconstructed
multicultural: cosmopolitan, thriving, renowned, reconstructed, redeveloped
thriving: cosmopolitan, multicultural, renowned, redeveloped, reconstructed
#40
fresh seafood: dressing modestly
local customs: safety guidelines
safety guidelines: local customs
peaceful: humid
humid: peaceful
sandy beaches: fresh seafood, unique souvenirs, friendly atmosphere
unique souvenirs: local customs, friendly atmosphere
friendly atmosphere: sandy beaches, fresh seafood, unique souvenirs, local customs
#41
study: wake up, relax
wake up: study, relax
relax: study, wake up
brighter: comfortable, positive, relaxing
relaxing: comfortable, positive
comfortable: positive, relaxing, brighter
positive: comfortable, brighter, relaxing
'''
SYN='''amazing, wonderful
well-known, popular
musicians, songwriters
busy, crowded
suburbs, neighbourhood
cosmopolitan, multicultural
reconstructed, redeveloped
splendid, delightful
comfortable, relaxing, relax
raise money, donate
community activities, community service
reciting, memorising, said out loud
preserve, preservation efforts
custom, lasting tradition
bride and groom, couple
islands, large island
community, ethnic groups
pavement, footpath'''
NO={}; L=None
for l in T.strip().splitlines():
    if l[0]=='#': L=NO.setdefault('bai-'+l[1:],{}); continue
    a,b=l.split(': ',1)
    L[a.lower()]=['*'] if b=='*' else [z.strip().lower() for z in b.replace('deep, dark caves','deep; dark caves').split(', ')]
sys.path.insert(0,str(R/'tools/unit6'))
from data import NO as U6
for k,v in U6.items(): NO[k]={a.lower():[z.lower() for z in b] for a,b in v.items() if b}
import importlib.util   # các bài lớp 7, 8, 9 viết sau: tools/unit7, unit8, unit9, rieng/bai-NN/data.py
for f in sorted([*(R/'tools').glob('unit[789]/bai-*/data.py'), *(R/'tools').glob('rieng/bai-*/data.py')]):
    if not (R/f'lessons/{f.parent.name}/quiz.json').exists(): continue   # bài mới có dữ liệu, chưa dựng
    sp=importlib.util.spec_from_file_location('u9_'+f.parent.name[-2:],f); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m); NO.update({k:{a.lower():[z.lower() for z in b] for a,b in v.items() if b} for k,v in m.NO.items()})
bad=0
for k,v in NO.items():
    V=[w.lower() for w in json.load(open(R/f'lessons/{k}/quiz.json'))['vocab']]
    for a,b in v.items():
        for z in [a]+[z for z in b if z!='*']:
            if z not in V: print('KHÔNG CÓ TỪ',k,z); bad=1
        if a in b: print('TRÙNG',k,a); bad=1
        if '*' not in b and len(V)-1-len(set(b))<3: print('THIẾU NHIỄU',k,a,len(V)-1-len(b)); bad=1
G=[[z.strip() for z in l.split(',')] for l in SYN.splitlines()]
if bad: sys.exit(1)
js=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
s="""/* TỰ SINH bởi tools/nhieu/gen.py — đừng sửa tay. Từ nào không được làm đáp án nhiễu.
   khongDien(bài, từ): dạng Điền từ vào câu, các từ điền vào vẫn hợp lý ('*' = hiện gợi ý nghĩa).  khacNghia(a, b): false nếu hai từ gần nghĩa. */
const NO = {
"""+''.join(f"  {js(k)}: {js(v)},\n" for k,v in sorted(NO.items()))+"};\nconst SYN = "+js(G)+""";
const lo = s => String(s).trim().toLowerCase();
export const khongDien = (bai, w) => (NO[bai] || {})[lo(w)] || [];
export const khacNghia = (a, b) => !SYN.some(g => g.includes(lo(a)) && g.includes(lo(b)));
"""
open(sys.argv[1],'w').write(s); print('OK',len(NO),'bài',sum(map(len,NO.values())),'từ',len(s)//1024,'KB')
