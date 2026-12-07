import urllib.request,urllib.parse,json,time,datetime,sys,re,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
d=json.load(open('games.json')) if os.path.exists('games.json') else {}
for q in sys.argv[1:]:
 i=re.fullmatch(r'(?:https://apps.apple.com/.*id)?(\d+).*',q)
 u='https://itunes.apple.com/'+('lookup?id='+i[1] if i else 'search?term='+q+'&entity=software&limit=200')+'&country=jp'
 for k in range(2):
  try:
   r=urllib.request.urlopen(urllib.parse.quote(u,safe=":/?&="),timeout=20);a=json.load(r)['results'];break
  except Exception as e:print(q,e);time.sleep(4)
 else:continue
 for x in a:
  if x.get('primaryGenreId')!=6014 or re.search('カジノ|パチ|スロット|casino|ポーカー|競馬予想|脱衣|麻雀賭',x['trackName'],re.I) or '7006' in x['genreIds']:continue
  id=str(x['trackId'])
  if any(y['trackName']==x['trackName'] and j!=id for j,y in d.items()):continue
  d[id]={**{f:x.get(f) for f in 'trackName trackId trackViewUrl artworkUrl100 artworkUrl512 artistName genres averageUserRating userRatingCount releaseDate contentAdvisoryRating bundleId'.split()},'source':r.url,'date':datetime.datetime.now(datetime.timezone.utc).isoformat(),**{f:d.get(id,{}).get(f,v) for f,v in dict(rank='N',enabled=True,permission='未確認',local=None,google=None,android=None,show=True,short=x['trackName'][:14]).items()}}
 print(q,len(a),len(d),flush=True);json.dump(d,open('games.json','w'),ensure_ascii=False,indent=1);time.sleep(3.2)
