import json,urllib.request as U,urllib.parse as P
def g(u):return json.load(U.urlopen(U.Request(u,headers={'User-Agent':'asset-fetch/1.0'}),timeout=25))
seen=set()
for q in('adhan','azan','call to prayer'):
    import time;time.sleep(6)
    try:d=g('https://commons.wikimedia.org/w/api.php?'+P.urlencode(dict(action='query',format='json',generator='search',gsrsearch=q+' filetype:audio',gsrnamespace=6,gsrlimit=25,prop='imageinfo',iiprop='url|size|extmetadata|mediatype')))
    except Exception as e:print(q,e);continue
    for x in d.get('query',{}).get('pages',{}).values():
        if x['title'] in seen:continue
        seen.add(x['title']);i=x['imageinfo'][0];m=i['extmetadata'];print(x['title'][5:80],'|',i.get('duration') and round(i['duration']),'s',i['size']//1024,'KB |',m.get('LicenseShortName',{}).get('value'),'|',m.get('Artist',{}).get('value','')[:70].replace('\n',' '),'|',i['url'])
