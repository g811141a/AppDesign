import subprocess,sys,os,tempfile,re
# Aufruf: python3 merge.py <Ordner des Repos> <Zweig> <alt=neu> … (z. B. 5.19.2=5.20.0)
repo,theirs,subs=sys.argv[1],sys.argv[2],[x.split('=') for x in sys.argv[3:]]
os.chdir(repo)
g=lambda *a:subprocess.run(['git',*a],capture_output=True)
g('merge','--no-commit','--no-ff',theirs)
names=g('diff','--name-only','--diff-filter=U','-z').stdout.decode().split('\0')[:-1]
def norm(b):
    for a,c in subs: b=re.sub(rb'(?<=[/\'"v-])'+re.escape(a.encode()),c.encode(),b)
    return b
left=[]
for n in names:
    fs=[]
    for st in (2,1,3):
        b=g('show',f':{st}:{n}').stdout
        if st!=2 and re.search(r'\.(mjs|js|html|css)$',n): b=norm(b)
        f=tempfile.NamedTemporaryFile(delete=False); f.write(b); f.close(); fs.append(f.name)
    r=subprocess.run(['git','merge-file','-p','--diff3','-L','5.20','-L','basis','-L','5.19.2',*fs],capture_output=True)
    open(n,'wb').write(r.stdout)
    if r.returncode==0: g('add','--',n)
    else: left.append((n,r.returncode))
print(repo.split('/')[-1],len(names),'Konflikte, offen:',left)
