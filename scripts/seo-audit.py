"""Public HTML only. Default loopback. Never use credentials or record query strings."""
import argparse, json, re, time, xml.etree.ElementTree as ET
from collections import Counter
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit,urljoin
import requests
from bs4 import BeautifulSoup

cli=argparse.ArgumentParser()
cli.add_argument('--port',type=int,default=34266)
cli.add_argument('--production-read-only',action='store_true')
cli.add_argument('--label',default='local',type=lambda v:re.sub('[^a-z0-9-]','',v))
args=cli.parse_args()
canonical='https://www.exdells.com'
origin=canonical if args.production_read_only else 'http://127.0.0.1:'+str(args.port)
def get(path):
    assert path.startswith('/') and not path.startswith('//') and '?' not in path
    if args.production_read_only:time.sleep(.35)
    return requests.get(origin+path,timeout=18,allow_redirects=False)
report=dict(origin=origin,checked=date.today().isoformat(),pages={},errors=[],warnings=[])
pages=report['pages']
def check(ok,msg,warn=False):
    if not ok:report['warnings' if warn else 'errors'].append(msg)
robots=get('/robots.txt')
report['robots']=robots.text[:500] if robots.status_code==200 else robots.status_code
sitemap=get('/sitemap.xml')
urls=[el.text for el in ET.fromstring(sitemap.content).iter() if el.tag.endswith('}loc')]
check(len(urls)==len(set(urls)),'duplicate URLs')
check('Sitemap: '+canonical+'/sitemap.xml' in robots.text,'robots sitemap')
for url in urls:
    parts=urlsplit(url)
    path=parts.path
    if url!=canonical+path or not re.fullmatch(r'/(?:[a-z0-9-]+(?:/[a-z0-9-]+)?)?',path) or path.startswith(('/api','/admin','/solar-studio')):
        check(False,'unexpected sitemap URL withheld')
        continue
    try:r=get(path)
    except requests.RequestException:
        check(False,path+' request failed')
        continue
    soup=BeautifulSoup(r.content,'html.parser',from_encoding='utf-8')
    def meta(key):
        tag=soup.select_one('meta[name="'+key+'"],meta[property="'+key+'"]')
        return tag.get('content','') if tag else ''
    title=soup.title.get_text(strip=True) if soup.title else ''
    description=meta('description')
    can=[l.get('href') for l in soup.select('link[rel="canonical"]')]
    links=set()
    for a in soup.select('a[href]'):
        u=urlsplit(urljoin(url,a['href']))
        if u.hostname in ('127.0.0.1','www.exdells.com','exdells.com') and re.fullmatch('/[a-z0-9/-]*',u.path):
            links.add(u.path)
    types=[]
    for script in soup.select('script[type="application/ld+json"]'):
        try:
            obj=json.loads(script.get_text())
            for node in obj.get('@graph',[obj]):
                kind=node['@type']
                types.append(kind)
                if kind=='BreadcrumbList':
                    items=node['itemListElement']
                    check([x['position'] for x in items]==list(range(1,len(items)+1)) and items[-1]['item']==url,path+' breadcrumbs')
                if kind=='BlogPosting':check(node['headline']==soup.h1.get_text(strip=True),path+' headline')
                if kind=='Service':check(node['name']==soup.h1.get_text(strip=True),path+' service')
        except (ValueError,KeyError,TypeError,AttributeError,IndexError):check(False,path+' invalid graph')
    headings=[int(h.name[1]) for h in soup.select('main :is(h1,h2,h3,h4,h5,h6)')]
    imgs=soup.select('img')
    check(r.status_code==200,path+' '+str(r.status_code))
    check(title and description,path+' missing metadata')
    check([x.rstrip('/') for x in can]==[url.rstrip('/')],path+' canonical')
    check(meta('og:url').rstrip('/')==url.rstrip('/') and meta('og:title')==title and meta('twitter:title')==title and meta('og:image') and meta('twitter:image'),path+' social')
    check('noindex' not in (meta('robots')+r.headers.get('x-robots-tag','')).lower(),path+' excluded')
    check(len(soup.select('h1'))==1 and headings and headings[0]==1,path+' H1')
    check(all(y<=x+1 for x,y in zip(headings,headings[1:])),path+' skipped heading',True)
    check(all('alt' in img.attrs for img in imgs),path+' missing alt')
    check('WebPage' in types and 'Organization' in types and ('BreadcrumbList' in types or path=='/'),path+' page graph')
    if path.startswith('/services/'):check('Service' in types,path+' service graph')
    if path.startswith('/blog/'):check('BlogPosting' in types,path+' article graph')
    updated=next((t['datetime'] for t in soup.select('main time[datetime]')),None)
    if path.startswith('/blog/'):
        check(bool(updated),path+' review dates',True)
        if updated:check((date.today()-date.fromisoformat(updated[:10])).days<180,path+' freshness review',True)
    pages[path]=dict(status=r.status_code,title=title,description=description,canonical=can,types=types,links=sorted(links),headings=headings,images=len(imgs),responsive=sum('srcset' in i.attrs for i in imgs),undimensioned=sum('width' not in i.attrs or 'height' not in i.attrs for i in imgs),updated=updated,htmlBytes=len(r.content),responseMs=round(r.elapsed.total_seconds()*1000),tags=[s for s in ('googletagmanager.com','google-analytics.com','gtag(') if s in r.text])
for key in ('title','description'):
    for v,n in Counter(p[key] for p in pages.values()).items():check(n==1,'duplicate '+key+' '+v[:65])
linked={l for p in pages.values() for l in p['links']}
for path in linked-pages.keys():check(False,'unresolved internal link '+path)
for path in pages.keys()-linked:check(False,'orphan '+path,True)
if not args.production_read_only:
    for path,status in [('/admin',200),('/services/industrial-solar',308),('/blog/unpublished-example',404),('/locations/unlisted-example',404),('/services/missing-example',404)]:
        r=get(path)
        check(r.status_code==status,path+' status '+str(r.status_code))
        if status==308:check(r.headers.get('location','').endswith('/services/housing-society-solar'),'legacy redirect')
        if status==404 or path=='/admin':check('noindex' in r.text or 'noindex' in r.headers.get('x-robots-tag',''),path+' noindex')
out=Path('outputs/phase7')
out.mkdir(exist_ok=True,parents=True)
(out/(args.label+'.json')).write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf8')
print(len(pages),'pages',len(report['errors']),'errors',report['errors'][:6],report['warnings'][:8])
raise SystemExit(bool(report['errors']))
