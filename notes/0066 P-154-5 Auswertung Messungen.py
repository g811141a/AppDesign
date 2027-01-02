import re
D='/root/.claude/uploads/d547a65a-446e-5ed9-b839-e9f7644c8573/'
for f in ['57d0d683-messung-2026-12-23-1724.txt','9a49d0e8-messung-2026-12-23-1751.txt']:
    ev=[(int(l.split()[0]),l.split('! ',1)[1]) for l in open(D+f).read().split('\n') if '! ' in l and l[0].isdigit()]
    T=[]
    for i,(t,e) in enumerate(ev):
        if e.startswith('zeiger down'):
            T.append(dict(t=t,x='ad-field-clear' in e,neben=' neben ' in e,ende=None,w=[]))
        elif T and re.match('zeiger (up|cancel)',e): T[-1]['ende']=e.split()[1]
        elif T and e.startswith('eingabe'): T[-1]['w'].append(t-T[-1]['t'])
    x=[a for a in T if a['x']]; o=[a for a in T if not a['x']]
    print(f[9:]); print('  ⓧ/Pfeil',len(x),'mit Ende',sum(bool(a['ende']) for a in x),'neben',sum(a['neben'] for a in x),'gewirkt',sum(bool(a['w']) for a in x),'nach ms',[a['w'][0] for a in x if a['w']])
    nach=[(T[i-1]['x'],a['neben'],a['ende']) for i,a in enumerate(T) if i and not a['x']]; print('  andere',len(o),'mit Ende',sum(bool(a['ende']) for a in o)); print('  andere (davor ⓧ?, neben?, Ende)',nach)
    print('  ⓧ neben nach ⓧ:',[a['neben'] for i,a in enumerate(T) if i and a['x'] and T[i-1]['x']].count(True),'von',sum(1 for i,a in enumerate(T) if i and a['x'] and T[i-1]['x']),'| ⓧ neben nach anderem:',[a['neben'] for i,a in enumerate(T) if i and a['x'] and not T[i-1]['x']])
