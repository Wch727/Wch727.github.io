"""Desktop-only viewer. No HTTP listener, visitor content or credentials in site data."""
import json
import os
import re
import shutil
import sqlite3
import subprocess
import tkinter as tk
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tkinter import ttk, messagebox
from urllib.request import getproxies

HERE = Path(__file__).resolve().parent
QUERY = """SELECT i.*, l.received_at,
 date(l.received_at,'+8 hours')=date('now','+8 hours') AS today,
 m.until_utc>strftime('%Y-%m-%dT%H:%M:%fZ','now') AS blocked
 FROM inbox i JOIN letters l ON l.id=i.id
 LEFT JOIN muted m ON i.visitor_id=m.visitor_id
 ORDER BY i.id DESC LIMIT 200 OFFSET """

def remote(sql):
    env = dict(os.environ, WRANGLER_HIDE_BANNER='true', NODE_OPTIONS='--dns-result-order=ipv4first')
    proxy = getproxies().get('https')
    if proxy:
        env.setdefault('HTTPS_PROXY', proxy)
    proc = subprocess.run([shutil.which('npx.cmd') or 'npx.cmd', '--offline', '--yes',
                           'wrangler@4.176.0', 'd1', 'execute', 'wangles-letters',
                           '--remote', '--json', '--command', ' '.join(sql.splitlines())],
                          cwd=HERE, capture_output=True, encoding='utf-8', errors='replace',
                          creationflags=subprocess.CREATE_NO_WINDOW, timeout=60, env=env)
    if proc.returncode:
        raise RuntimeError('无法访问 D1，请检查网络、Wrangler 缓存和登录状态。')
    result = json.loads(proc.stdout)[0]
    if not result.get('success'):
        raise RuntimeError('D1 未确认操作，请刷新。')
    return result['results']

def moderation(row):
    visitor = row['visitor_id']
    if not re.fullmatch('[0-9a-f]{16}', visitor):
        raise ValueError('编号格式错误')
    if row['blocked']:
        return f"DELETE FROM muted WHERE visitor_id='{visitor}'"
    return f"""INSERT OR REPLACE INTO muted(visitor_id,until_utc)
        SELECT visitor_id,strftime('%Y-%m-%dT%H:%M:%fZ',received_at,'+8 hours','start of day','+16 hours')
        FROM letters WHERE id={int(row['id'])} AND visitor_id='{visitor}'
        AND date(received_at,'+8 hours')=date('now','+8 hours')"""

class Inbox:
    def __init__(self, root, db):
        self.root, self.db = root, db
        self.pool = ThreadPoolExecutor(max_workers=1)
        self.rows = {}
        self.busy = False
        self.offset = 0
        db.execute('CREATE TABLE IF NOT EXISTS flags(k TEXT PRIMARY KEY, seen INTEGER, star INTEGER, archived INTEGER)')
        root.title('Wangles  /  私人收件箱')
        root.geometry('1020x600')
        root.minsize(880, 450)
        bar = ttk.Frame(root, padding=14)
        bar.pack(fill='x')
        self.mode = ttk.Combobox(bar, state='readonly', values=['收件箱','未读','收藏','归档','全部'], width=9)
        self.mode.current(0)
        self.mode.pack(side='left')
        self.mode.bind('<<ComboboxSelected>>', self.render)
        self.search = tk.StringVar()
        ttk.Entry(bar, textvariable=self.search, width=24).pack(side='left', padx=8)
        self.search.trace_add('write', self.render)
        for label, step in [('刷新',0),('上一页',-200),('下一页',200)]:
            ttk.Button(bar, text=label, command=lambda n=step:self.load(n)).pack(side='left')
        self.status = ttk.Label(bar)
        self.status.pack(side='right')
        body = ttk.Panedwindow(root, orient='horizontal')
        body.pack(fill='both', expand=True, padx=14, pady=8)
        self.list = ttk.Treeview(body, columns=('who','date'), show='headings', selectmode='browse')
        for key,label in [('who','寄信人'),('date','北京时间')]:
            self.list.heading(key,text=label)
            self.list.column(key,width=158)
        self.list.bind('<<TreeviewSelect>>', self.show)
        body.add(self.list, weight=1)
        right = ttk.Frame(body, padding=(14,0))
        body.add(right, weight=3)
        self.text = tk.Text(right, wrap='char', width=48, height=16, font=('Microsoft YaHei UI',11),
                            relief='flat', padx=20, pady=18, spacing3=6, bg='#f6faf9', fg='#173b41',state='disabled')
        self.text.pack(fill='both', expand=True)
        self.buttons = []
        for i in range(4):
            button = ttk.Button(right,command=lambda n=i:self.act(n))
            button.pack(side='left', pady=12)
            self.buttons.append(button)
        self.show()

    def load(self, step=0, sql=None):
        if self.busy:
            return
        offset = max(0,self.offset+step)
        self.busy = True
        self.status.config(text='正在连接 Cloudflare…')
        def query():
            if sql:
                remote(sql)
            return remote(QUERY+str(offset))
        job = self.pool.submit(query)
        def finish():
            if not job.done():
                self.root.after(100,finish)
                return
            self.busy = False
            try:
                rows = job.result()
            except Exception as err:
                self.status.config(text='连接失败，显示旧数据')
                messagebox.showerror('请刷新确认状态',str(err))
                return
            if not rows and offset:
                if step>0:
                    self.status.config(text='已到最后一页')
                else:
                    self.offset = offset-200
                    self.load()
                return
            self.rows = {str(r['id']):r for r in rows}
            self.offset = offset
            self.render()
        finish()

    def flags(self,r):
        k = str(r['id'])+'@'+r['received_at']
        return k,list(self.db.execute('SELECT seen,star,archived FROM flags WHERE k=?',(k,)).fetchone() or (0,0,0))

    def render(self,*_):
        self.list.delete(*self.list.get_children())
        term = self.search.get().strip().casefold()
        for key,r in self.rows.items():
            _,(seen,star,archived) = self.flags(r)
            if not [not archived,not seen and not archived,star,archived,True][self.mode.current()]:
                continue
            if term not in ' '.join(r[k] for k in ('nickname','visitor_id','message')).casefold():
                continue
            label = ('' if seen else '● ')+('★ ' if star else '')+r['nickname']
            self.list.insert('','end',iid=key,values=(label,r['beijing_time'][:16]))
        self.status.config(text=f'第 {self.offset//200+1} 页 · 本页匹配 {len(self.list.get_children())} 封')
        self.show()

    def selected(self):
        items = self.list.selection()
        return self.rows.get(items[0]) if items else None

    def show(self,*_):
        r = self.selected()
        value = '选择左侧的来信。搜索范围为本页的昵称、正文和当日编号。'
        seen = star = archived = blocked = False
        if r:
            _,(seen,star,archived) = self.flags(r)
            blocked = r['blocked']
            meta = ' · '.join(filter(None,(r['country'],r['device'],r['browser'])))
            value = (f"{r['nickname']}    {r['beijing_time']}\n当日编号  {r['visitor_id']}    {meta}\n"
                     f"Ray ID  {r['ray_id'] or '—'}\n\n{r['message']}")
        self.text.config(state='normal')
        self.text.delete('1.0','end')
        self.text.insert('1.0',value)
        self.text.config(state='disabled')
        labels = ['标为未读' if seen else '标为已读','取消收藏' if star else '收藏',
                  '移回收件箱' if archived else '归档','解除禁言' if blocked else '禁言至零点']
        for i,b in enumerate(self.buttons):
            b.config(text=labels[i],state='normal' if r and (i<3 or r['today']) else 'disabled')

    def act(self,i):
        r = self.selected()
        if not r or self.busy:
            return
        if i==3:
            if messagebox.askyesno(self.buttons[i]['text'],'这将修改线上规则。同一网络出口可能有多人共用当日编号。确定继续？'):
                self.load(sql=moderation(r))
            return
        key,flags = self.flags(r)
        flags[i] ^= 1
        with self.db:
            self.db.execute('INSERT OR REPLACE INTO flags VALUES (?,?,?,?)',(key,*flags))
        self.render()
        if self.list.exists(str(r['id'])):
            self.list.selection_set(str(r['id']))

if __name__=='__main__':
    folder = Path(os.environ['LOCALAPPDATA'])/'WanglesInbox'
    folder.mkdir(exist_ok=True)
    window = tk.Tk()
    app = Inbox(window,sqlite3.connect(folder/'flags.db'))
    app.load()
    window.mainloop()
