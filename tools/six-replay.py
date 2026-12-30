"""python tools/six-replay.py PATH_TO_CONNECT6 CHECKPOINT_A CHECKPOINT_B"""
import sys,json,torch,numpy as np
from pathlib import Path
root=Path(sys.argv[1])
sys.path.insert(0,str(root))
from game.connect6_env import Connect6Env
from model.network import PolicyValueNetHybrid
from mcts.mcts import MCTS
torch.set_num_threads(3)
torch.serialization.add_safe_globals([np._core.multiarray.scalar,np.dtype,np.dtypes.Float64DType,np.dtypes.Float32DType])
nets={}
if len(sys.argv)!=4: raise SystemExit("Pass project directory and two distinct checkpoint filenames")
for name,filename in zip("AB",sys.argv[2:]):
    data=torch.load(root/'checkpoints'/filename,map_location='cpu',weights_only=True)
    net=PolicyValueNetHybrid()
    net.load_state_dict(data.get('model_state_dict',data))
    nets[name]=net.eval()
class RecordedSearch(MCTS):
    """Log the visited branch and the actual increments to W, after each backup."""
    def _backup(self, search_path, value, leaf_player):
        before=[node.value_sum for node,_ in search_path]
        super()._backup(search_path,value,leaf_player)
        path=[]
        for i in range(1,len(search_path)):
            parent=search_path[i-1][0]
            child=search_path[i][0]
            move=next(k for k,v in parent.children.items() if v is child)
            path.append([int(move),round(float(child.prior),6),round(float(child.value_sum-before[i]),6)])
        self.branches.append(path)

games=[]
records=[]

a,b=nets
for black,white in [(a,a),(a,b),(b,a),(b,b)]:
    np.random.seed(727)
    env=Connect6Env()
    env.reset()
    frames=[]
    records.append([])
    while not env.game_over:
        net=nets[black if int(env.current_player)==1 else white]
        policy,value=net.predict(env.get_state())
        valid=env.get_valid_moves().reshape(-1)
        policy*=valid
        policy/=policy.sum()
        search=RecordedSearch(net,num_simulations=16,temperature=1)
        search.branches=[]
        win,defense=env.get_urgent_moves()
        dist=search.search(env,add_noise=False)
        records[-1].append([float(search.c_puct),2 if win else int(bool(defense)),search.branches])
        action=int(dist.argmax())
        assert valid[action]
        frames.append([action,round(value,4),[[int(i),round(float(policy[i]),5)] for i in policy.argsort()[::-1][:6] if policy[i]>0]])
        env.step(action)
    print(black,white,len(frames),env.winner,flush=True)
    games.append(dict(black=black,white=white,winner=int(env.winner),frames=frames))
dest=Path('public/assets/projects/six.json')
if dest.exists():
    original=json.loads(dest.read_text())
    assert len(original)==len(games)
    for old,new in zip(original,games):
        assert old['black']==new['black'] and old['white']==new['white']
        assert [f[0] for f in old['frames']]==[f[0] for f in new['frames']], 'Replay changed'
else:
    dest.write_text(json.dumps(games,separators=(',',':')))
dest.with_name('six-search.json').write_text(json.dumps(records,separators=(',',':')))
