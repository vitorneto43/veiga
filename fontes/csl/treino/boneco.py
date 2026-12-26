# Sinais livres (LAViD-UFPB, GPL-3.0) -> arquivos pequenos para o boneco do CSL, e a lista palavra -> sinal
import json,os,shutil,unicodedata as U,numpy as np,re
from multiprocessing import Pool
from fk import *
SAI='/home/claude/veiga/csl/sinais/'; sa=lambda t:''.join(c for c in U.normalize('NFD',t.lower()) if not U.combining(c)); FPS=12
nomes=S['signs']; W=[l.strip() for l in open('/home/claude/veiga/fontes/autonomia/tela/palavras.txt',encoding='utf8')]
dic={}; ex={}  # forma sem acento -> nome; com acento tem preferência
for n in sorted(nomes,key=lambda n:('&' in n or '(' in n,len(n),n)):
    b=re.sub(r'\(.*?\)','',n.split('&')[0]).strip('_').replace('_',' ').replace('-',' ').lower()
    if b and re.fullmatch(r'[\w ]+',b): ex.setdefault(b,n); dic.setdefault(sa(b),n)
tem=lambda x:ex.get(x) or dic.get(sa(x))
IRR={'ser':'sou é são era eram fui foi foram fomos seja sejam será serão seria fosse sido somos sendo és','estar':'estou está estão tá tô estava estavam estive esteve esteja estará estaria estamos estando','ter':'tenho tem têm tinha tinham tive teve tiveram tenha terá teria temos tendo tido tivesse tiver','ir':'vou vai vão vamos ia iam vá indo irá iria ido','vir':'venho vem vêm vinha vim veio vieram venha virá viria vindo','ver':'vejo vê veem via vi viu viram veja verá veria visto vendo','fazer':'faço faz fazem fazia fiz fez fizeram faça fará faria feito fazendo fizer','dizer':'digo diz dizem dizia disse disseram diga dirá diria dito dizendo','poder':'posso pode podem podia pude pôde puderam possa possam poderá poderia podemos podendo puder','querer':'quero quer querem queria quis quiseram queira quiser queremos querendo queriam','saber':'sei sabe sabem sabia soube saiba saberá sabemos sabendo','dar':'dou dá dão dava dei deu deram dê dará daria dado dando','trazer':'trago traz trazem trazia trouxe trouxeram traga trará trazendo','pôr':'ponho põe põem punha pus pôs ponha porá posto pondo','ouvir':'ouço ouça','pedir':'peço peça','dormir':'durmo durma','sentir':'sinto sinta','seguir':'sigo siga','conseguir':'consigo consiga','perder':'perco perca','ler':'leio lê leem li leu leia lendo lido','sair':'saio sai saem saí saiu saia','cair':'caio cai caem caiu caia','dormir':'durmo','servir':'sirvo sirva','mentir':'minto','preferir':'prefiro','vestir':'visto','haver':'há havia houve haja'}
F={'ar':'o a as amos am ei ou aram ava avam ávamos e em es emos ando ado ada ados arei ará arão aria ariam asse asse ar','er':'o e em emos i eu eram ia iam íamos a am as amos endo ido ida idos erei erá erão eria eriam esse er','ir':'o e em imos i iu iram ia iam íamos a am as amos indo ido ida idos irei irá irão iria iriam isse ir'}
mapa={}
def poe(f,n):
    if f not in ex and f not in mapa: mapa[f]=n
for v,l in IRR.items():
    n=tem(v)
    if n: [mapa.__setitem__(f,n) for f in l.split() if f not in ('visto','sai','era','for','dado')]
for b in list(ex): # plural de palavra que existe ganha de verbo: casas é de casa, não de casar
    if ' ' not in b and len(b)>2: poe(b+'s',ex[b])
for v in [x for x in ex if len(x)>3 and x[-2:] in F and ' ' not in x]:
    r=v[:-2]
    for t in F[v[-2:]].split():
        q=r
        if v.endswith('ar') and t[0] in 'eé': q=re.sub('c$','qu',re.sub('g$','gu',re.sub('ç$','c',r)))
        if v[-2:] in('er','ir') and t[0] in 'oa': q=re.sub('c$','ç',re.sub('g$','j',r))
        poe(q+t,ex[v])
for a,b in {'boa tarde':'TARDE','desculpe':'DESCULPA','obrigada':'OBRIGADO','ok':'BOM','olá':'OI','tudo bom':'TUDO_BEM','mamãe':'MÃE','papai':'PAI','pessoal':'PESSOA','cê':'VOCÊ','a gente':'NÓS','um':'1','uma':'1','num':'EM' if 'EM' in nomes else None}.items():
    if b in nomes: mapa[a]=b
def raiz(w):
    for a,b in (('ões','ão'),('ães','ão'),('ais','al'),('éis','el'),('óis','ol'),('ns','m'),('res','r'),('zes','z'),('ses','s'),('s','')):
        if w.endswith(a):
            x=w[:-len(a)]+b
            if tem(x) or x in mapa: return mapa.get(x) or tem(x)
    for a,b in (('inha','a'),('inho','o'),('íssimo','o'),('as','o'),('a','o'),('mente','')):
        if w.endswith(a) and len(w)>4 and tem(w[:-len(a)]+b): return tem(w[:-len(a)]+b)
for w in W:
    if len(w)>1 and not (w in ex) and w not in mapa and sa(w) not in dic:
        n=raiz(w)
        if n: mapa[w]=n
for b,n in list(ex.items()): # não quero, não tenho, não sei: um sinal só
    if b.startswith('não ') and b.count(' ')==1:
        v=b[4:]; alvo=ex.get(v)
        if alvo:
            for f,m in list(mapa.items()):
                if m==alvo and ' ' not in f: mapa.setdefault('não '+f,n)
W1=set(W); mapa={f:n for f,n in mapa.items() if f in W1 or ' ' in f}; usa=set(mapa.values())|{ex[w] for w in ex if w in W1}|{dic[sa(w)] for w in W if sa(w) in dic}|{n for b,n in ex.items() if ' ' in b and all(x in W1 for x in b.split()) and len(b)<32}|{c for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZÇ0123456789' if c in nomes}
def um(k):
    try:
        r,fps,a,b=le(*k); g=cadeia(r); L,R,f,o=pontos(r); T=len(r); el=np.stack([g(nome['LeftForeArm'])[0],g(nome['RightForeArm'])[0]],1); c=f.mean(1,keepdims=True); P=np.concatenate([L,R,el,c],1)
        i0,i1=max(0,(a-.12)*fps),min(T-1,(b+.12)*fps); t=np.arange(i0,i1+1e-6,fps/FPS); j=np.minimum(t.astype(int),T-2); w=(t-j)[:,None,None]; P=P[j]*(1-w)+P[j+1]*w
        x=np.clip((P[...,0]+.64)/1.28*255,0,255); y=np.clip((1.9-P[...,1])/1.28*255,0,255); z=np.clip((np.stack([P[:,:21,2].mean(1),P[:,21:42,2].mean(1)],1)+.3)/1.0*255,0,255)
        return np.round(np.concatenate([np.stack([x,y],-1).reshape(len(P),-1),z],1)).astype('u1')
    except Exception as e: return None
if __name__=='__main__':
    K={}; 
    for n in sorted(usa): K.setdefault(tuple(nomes[n]),len(K))
    with Pool(2) as p: R=p.map(um,list(K),chunksize=60)
    shutil.rmtree(SAI,ignore_errors=True); os.makedirs(SAI); G=256; blocos=[[] for _ in range(G)]
    for i,r in enumerate(R):
        if r is not None and 3<len(r)<200: blocos[i%G].append((i,r))
    ok={i for b in blocos for i,_ in b}
    for g,b in enumerate(blocos): # quantos; (id u16, quadros u16)*; dados: quadros x 92 bytes
        open(f'{SAI}{g}.bin','wb').write(np.uint16([len(b)]).tobytes()+np.uint16([[i,len(r)] for i,r in b]).tobytes()+b''.join(r.tobytes() for _,r in b))
    I={}
    for f,n in list(ex.items())+list(mapa.items()):
        if n in usa and K[tuple(nomes[n])] in ok: I[f]=K[tuple(nomes[n])]
    for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZÇ0123456789':
        if c in nomes and K.get(tuple(nomes[c])) in ok: I['#'+c.lower()]=K[tuple(nomes[c])]
    json.dump(I,open(SAI+'lista.json','w'),ensure_ascii=False,separators=(',',':')); tot=sum(os.path.getsize(SAI+f) for f in os.listdir(SAI)); cob=np.mean([w in I or sa(w) in dic for w in W[:3000]]); print(len(K),'sinais',len(I),'palavras',round(tot/1e6,1),'MB; cobre das 3000 mais usadas:',round(cob,2)); 
    for w in ['quero','comi','falando','filhos','casas','bonita','posso','sou','trabalhei','fiquei','pagou','mulheres','boa tarde','maçã','uma','telefones','chegou','ajudar']: print(w,[n for n,k in K.items() if 0] or next((n for n in usa if K[tuple(nomes[n])]==I.get(w)),None),end='; ')
