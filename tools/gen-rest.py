import sys, json; sys.path.insert(0, '/home/claude/kokoro')
from viet import make, data_url
VO = {'Waiter': 'bm_george', 'Mark': 'am_puck', "Mark's dad": 'bm_fable', "Mark's mum": 'bf_emma', "Mark's sister": 'bf_isabella'}  # 1/12: giáo viên chọn 4 giọng UK
VOICE = [  # (người nói, câu)
 ('Waiter', "Good evening. What can I get you today?"),
 ('Waiter', "Would you like any canh chua? It's a kind of Vietnamese soup. With shrimp or fish?"),
 ("Mark's dad", "With shrimp, please."),
 ('Waiter', "OK. Pork cooked in fish sauce, roast chicken, fried tofu, spring rolls, and canh chua with shrimp."),
 ("Mark's sister", "Do you have winter melon juice? One... No, wait, two please."),
 ('Mark', "The menu says it's 10,000 dong."),
 ("Mark's mum", "Mineral water for me, green tea for my husband, and juice for my children."),
 ('Waiter', "Enjoy your meal!"),
]
D = [("Waiter", ["Good evening.", "What can I get you today?"]),
 ("Mark's mum", ["We'd like rice with some pork cooked in fish sauce.", "Oh, could we also have an order of roast chicken and fried vegetables?"]),
 ("Mark", ["And I'd like some fried tofu and spring rolls too."]),
 ("Waiter", ["OK.", "Would you like any canh chua?", "It's a kind of Vietnamese soup.", "We often have it with rice."]),
 ("Mark's dad", ["Let me see ... I think we'll try some canh chua."]),
 ("Waiter", ["With shrimp or fish?"]),
 ("Mark's dad", ["With shrimp, please."]),
 ("Waiter", ["Would you like anything to drink?", "We have a lot of drinks: juice, lemonade, green tea, mineral water, ..."]),
 ("Mark's mum", ["Mineral water for me, green tea for my husband, and juice for my children."]),
 ("Waiter", ["What kind of juice would you like?"]),
 ("Mark's sister", ["Do you have winter melon juice?"]),
 ("Waiter", ["Let me see.", "Er, yes.", "How many cans would you like?"]),
 ("Mark's sister", ["One ... No, wait, two please.", "By the way, how much is a can of winter melon juice?"]),
 ("Mark", ["The menu says it's 10,000 dong."]),
 ("Waiter", ["That's right.", "I'll be right back with your order."])]
d = '/home/claude/kokoro/rest'; vs, rs = [], []
for i, (who, t) in enumerate(VOICE, 1): f = f'{d}/v{i:02d}.mp3'; make(f, t, VO[who]); vs.append(f)
n = 0
for who, ss in D:
    for t in ss:
        n += 1; f = f'{d}/r{n:02d}.mp3'; make(f, t.replace(' ...', '...'), VO[who]); rs.append(f)
js = '// Tự sinh: giọng Kokoro tốc độ 0.9. Waiter bm_george, Mark am_puck, Mark\'s dad bm_fable, Mark\'s mum bf_emma, Mark\'s sister bf_isabella. mp3 nhúng dạng data URL.\nexport const VOICE = {\n'
js += ''.join(f"  v{i}: '{data_url(f)}',\n" for i, f in enumerate(vs, 1)) + '};\nexport const READ = [\n' + ''.join(f"  '{data_url(f)}',\n" for f in rs) + '];\n'
open('/home/claude/rest/src/voices.js', 'w').write(js)
json.dump({'voice': VOICE, 'dialogue': D, 'voices': VO}, open(d + '/lines.json', 'w'), ensure_ascii=False, indent=1)
print(len(vs), len(rs), len(js) // 1024, 'KB')
