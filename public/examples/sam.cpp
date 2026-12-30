#include <algorithm>
#include <iostream>
#include <string>
using namespace std;

constexpr int N = 2 * 100000 + 5;
int nxt[N][26], len[N], link[N];
int tot = 1, last = 1;

int extend(int c) {
    int cur = ++tot;
    len[cur] = len[last] + 1;
    int p = last;
    while (p && !nxt[p][c]) {
        nxt[p][c] = cur;
        p = link[p];
    }

    if (!p) {
        link[cur] = 1;
    } else {
        int q = nxt[p][c];
        if (len[p] + 1 == len[q]) {
            link[cur] = q;
        } else {
            int clone = ++tot;
            len[clone] = len[p] + 1;
            link[clone] = link[q];
            copy(nxt[q], nxt[q] + 26, nxt[clone]);
            while (p && nxt[p][c] == q) {
                nxt[p][c] = clone;
                p = link[p];
            }
            link[q] = link[cur] = clone;
        }
    }
    last = cur;
    return len[cur] - len[link[cur]];
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    cin >> s;
    long long ans = 0;
    for (char c : s) {
        ans += extend(c - 'a');
        cout << ans << '\n';
    }
}
