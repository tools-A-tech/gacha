import json,sys,urllib.request as u,os,re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
d=json.load(open('games.json'));i,cmd,*args=sys.argv[1:];x=d[i]
if cmd=='check':
 print('Apple',json.load(u.urlopen('https://itunes.apple.com/lookup?country=jp&id='+i,timeout=25))['resultCount'],'画像',u.urlopen(x['artworkUrl100'],timeout=25).status);quit()
elif cmd=='rank' and args[0] in ['UR','SSR','SR','R','N']:x['rank']=args[0]
elif cmd=='disable':x['enabled']=False
elif cmd=='google':
 url=args[0];m=re.fullmatch(r'https://play.google.com/store/apps/details\?id=([\w.]+)',url);assert m and u.urlopen(url,timeout=20).status==200
 print(x['trackName'],x['artistName'],url)
 if input('タイトルと開発元の一致を確認済みなら yes: ')!='yes':quit()
 x.update(google=url,android=m[1])
else:quit('unknown command')
assert all(any(y['enabled'] and y['rank']==r for y in d.values()) for r in ['UR','SSR','SR','R','N'])
json.dump(d,open('new.tmp','w'),ensure_ascii=False,indent=1);os.replace('new.tmp','games.json')
