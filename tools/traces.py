"""Generate small execution traces from a local ICPC template checkout."""
import sys,subprocess,json,tempfile
from pathlib import Path
cases=[
('LCT','链接剖分','LCT tree(5);for(int i=1;i<5;i++)tree.link(i,i+1);tree.makeroot(3);ll ans;tree.query(1,5,ans);','void rotate(','x tr[x].fa'),
('Rollback','可回滚','RollbackDSU d(5);d.merge(1,2);d.merge(3,4);d.merge(4,1);d.rollback(0);','history.push_back|history.pop_back','history.size()'),
('ChairTree','主席树','n=5;int v[]={0,3,1,2,1,4};copy(v,v+6,a);build();','int insert(','old l r pos'),
('CDQ','CDQ分治','a={{1,2,3},{2,1,3},{4,5,6},{2,3,4},{4,1,1}};dominance();','auto cdq=','l r'),
('AC','AC自动机','insert("he");insert("she");insert("hers");build_fail();query("ushershe");','p=trie[p][txt','i p nxt[p] cnt[p]'),
('MCMF','费用流','n=4;s=1;t=4;add_edge(1,2,2,1);add_edge(2,4,2,3);add_edge(1,3,1,2);add_edge(3,4,1,1);mcmf();','ans_flow+=f','f ans_flow ans_cost'),
('NTT','NTT','ll v[]={1,2,3,4,0,0,0,0};ntt(v,8,0);','a[i+k+len/2]=','len i k u v a[i+k] a[i+k+len/2]'),
('Slope DP','斜率优化','n=6;L=4;for(int i=1;i<=6;i++)a[i]=i;slope_dp();','f[i]=(ll)','i j head tail f[i]')]
results=[]
for name,key,main,match,fields in cases:
 p=next(Path(sys.argv[1]).glob('*/'+key+'*.cpp'))
 lines=p.read_text(encoding='utf-8-sig').splitlines()
 code=lines.copy()
 if name=='LCT':
  fields+=' '+' '.join(f'tr[{x}].ch[{k}]' for x in range(1,6) for k in range(2))
 for i,line in enumerate(lines):
  if any(x in line for x in match.split('|')):
   j=i+int(line.strip().startswith(('int insert','auto cdq','void rotate')))
   code[j]+=' cerr<<'+str(j+1)+''.join('<<" "<<'+v for v in fields.split())+'<<endl;'
 with tempfile.TemporaryDirectory() as tmp:
  exe=Path(tmp)/'test.exe'
  subprocess.run(['g++','-std=c++17','-x','c++','-','-o',exe],input=('\n'.join(code)+'\nint main(){'+main+'}').encode(),check=True)
  data=subprocess.run([exe],capture_output=True,check=True).stderr.decode()
  rows=[list(map(int,s.split())) for s in data.splitlines()]
  print(name,len(rows),flush=True)
  assert rows
  results.append(dict(name=name,file=p.relative_to(sys.argv[1]).as_posix(),main=main,fields=fields.split(),rows=rows,lines=lines))
Path('src/data/traces.json').write_text(json.dumps(results,ensure_ascii=False),encoding='utf8')
