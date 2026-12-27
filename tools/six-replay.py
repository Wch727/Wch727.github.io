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
games=[]
a,b=nets
for black,white in [(a,a),(a,b),(b,a),(b,b)]:
    np.random.seed(727)
    env=Connect6Env()
    env.reset()
    frames=[]
    while not env.game_over:
        net=nets[black if int(env.current_player)==1 else white]
        policy,value=net.predict(env.get_state())
        valid=env.get_valid_moves().reshape(-1)
        policy*=valid
        policy/=policy.sum()
        dist=MCTS(net,num_simulations=16,temperature=1).search(env,add_noise=False)
        action=int(dist.argmax())
        assert valid[action]
        frames.append([action,round(value,4),[[int(i),round(float(policy[i]),5)] for i in policy.argsort()[::-1][:6] if policy[i]>0]])
        env.step(action)
    print(black,white,len(frames),env.winner,flush=True)
    games.append(dict(black=black,white=white,winner=int(env.winner),frames=frames))
Path('public/assets/projects/six.json').write_text(json.dumps(games,separators=(',',':')))
