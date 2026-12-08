import type { Lesson } from '../../engine/lesson';
import { arr, TraceBuilder, vars } from '../../engine/kit';
import { InputError } from '../../engine/parse';
import type { Trace } from '../../engine/types';

type Op =
  | { kind: 'post'; user: number; tweet: number }
  | { kind: 'follow'; follower: number; followee: number }
  | { kind: 'unfollow'; follower: number; followee: number }
  | { kind: 'getNewsFeed'; user: number };

function parse(raw: string): Op[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length === 0) throw new InputError('操作を1行ずつ入力してください。');
  const ops: Op[] = [];
  for (const line of lines) {
    const p = line.split(/\s+/);
    const cmd = p[0];
    if (cmd === 'post') {
      if (p.length !== 3 || !/^\d+$/.test(p[1]) || !/^-?\d+$/.test(p[2])) {
        throw new InputError(`post userId tweetId の形式: "${line}"`);
      }
      ops.push({ kind: 'post', user: Number(p[1]), tweet: Number(p[2]) });
    } else if (cmd === 'follow') {
      if (p.length !== 3 || !/^\d+$/.test(p[1]) || !/^\d+$/.test(p[2])) {
        throw new InputError(`follow followerId followeeId の形式: "${line}"`);
      }
      ops.push({ kind: 'follow', follower: Number(p[1]), followee: Number(p[2]) });
    } else if (cmd === 'unfollow') {
      if (p.length !== 3 || !/^\d+$/.test(p[1]) || !/^\d+$/.test(p[2])) {
        throw new InputError(`unfollow followerId followeeId の形式: "${line}"`);
      }
      ops.push({ kind: 'unfollow', follower: Number(p[1]), followee: Number(p[2]) });
    } else if (cmd === 'getNewsFeed') {
      if (p.length !== 2 || !/^\d+$/.test(p[1])) {
        throw new InputError(`getNewsFeed userId の形式: "${line}"`);
      }
      ops.push({ kind: 'getNewsFeed', user: Number(p[1]) });
    } else {
      throw new InputError(`不明な操作です: "${cmd}"`);
    }
  }
  return ops;
}

type Tweet = { time: number; tweet: number; user: number };

function run(raw: string): Trace {
  const ops = parse(raw);
  const t = new TraceBuilder();
  const tweetsByUser = new Map<number, Tweet[]>();
  const follows = new Map<number, Set<number>>();
  let time = 0;
  const outputs: string[] = [];

  const ensureUser = (u: number) => {
    if (!tweetsByUser.has(u)) tweetsByUser.set(u, []);
    if (!follows.has(u)) follows.set(u, new Set<number>([u]));
  };

  const followSummary = (): string => {
    const parts: string[] = [];
    for (const [u, s] of follows.entries()) {
      parts.push(`${u}->{${[...s].sort((a, b) => a - b).join(',')}}`);
    }
    return parts.length ? parts.join(' ') : '(none)';
  };

  t.push(
    1,
    '各ユーザの投稿リストとフォロー集合を用意する。自分自身は常にフォロー扱い。',
    {},
    { vars: vars(['ops', String(ops.length)]) },
  );

  for (const op of ops) {
    if (op.kind === 'post') {
      ensureUser(op.user);
      time += 1;
      const tw: Tweet = { time, tweet: op.tweet, user: op.user };
      tweetsByUser.get(op.user)!.push(tw);
      t.push(6,
        `post: user ${op.user} が tweet ${op.tweet} を投稿（時刻 ${time}）。`,
        {},
        {
          vars: vars(
            ['op', `post ${op.user} ${op.tweet}`],
            ['time', time],
            ['userPosts', `[${(tweetsByUser.get(op.user) ?? []).map((x) => x.tweet).join(', ')}]`, 'active'],
          ),
        },
      );
    } else if (op.kind === 'follow') {
      ensureUser(op.follower);
      ensureUser(op.followee);
      follows.get(op.follower)!.add(op.followee);
      t.push(11,
        `follow: user ${op.follower} が user ${op.followee} をフォロー。`,
        {},
        {
          vars: vars(
            ['op', `follow ${op.follower} ${op.followee}`],
            ['follows', followSummary(), 'active'],
          ),
        },
      );
    } else if (op.kind === 'unfollow') {
      ensureUser(op.follower);
      ensureUser(op.followee);
      if (op.follower !== op.followee) follows.get(op.follower)!.delete(op.followee);
      t.push(
        13,
        `unfollow: user ${op.follower} が user ${op.followee} を解除（自分自身は解除しない）。`,
        {},
        {
          vars: vars(
            ['op', `unfollow ${op.follower} ${op.followee}`],
            ['follows', followSummary(), 'warn'],
          ),
        },
      );
    } else {
      ensureUser(op.user);
      const candidates: Tweet[] = [];
      for (const followee of follows.get(op.user)!) {
        ensureUser(followee);
        candidates.push(...(tweetsByUser.get(followee) ?? []));
      }
      candidates.sort((a, b) => b.time - a.time);
      const feed = candidates.slice(0, 10).map((x) => x.tweet);
      outputs.push(`[${feed.join(', ')}]`);
      t.push(
        17,
        `getNewsFeed: user ${op.user} のフォロー先投稿を時刻降順に併合し上位10件を返す。`,
        {
          arrays: [
            arr(feed, {
              label: `feed(user ${op.user})`,
              marks: feed.map((_, i) => ({ index: i, tone: i === 0 ? 'active' : 'muted' as const })),
            }),
          ],
        },
        {
          vars: vars(
            ['op', `getNewsFeed ${op.user}`],
            ['feed', `[${feed.join(', ')}]`, 'done'],
          ),
          detail: `候補 ${candidates.length} 件から新しい順に最大10件。`,
        },
      );
    }
  }

  t.push(22, `全操作完了。出力は ${outputs.join(' | ')}。`, {}, { vars: vars(['答え', outputs.join(' | '), 'done']) });
  return t.done(outputs.join(' | '));
}

const codeTs = `class Twitter {
  private time = 0;
  private tweets = new Map<number, { t: number; id: number }[]>();
  private follows = new Map<number, Set<number>>();

  post(userId: number, tweetId: number): void {
    if (!this.tweets.has(userId)) this.tweets.set(userId, []);
    this.tweets.get(userId)!.push({ t: this.time++, id: tweetId });
  }

  follow(followerId: number, followeeId: number): void {
    if (!this.follows.has(followerId)) this.follows.set(followerId, new Set([followerId]));
    this.follows.get(followerId)!.add(followeeId);
  }

  unfollow(followerId: number, followeeId: number): void {
    if (followerId !== followeeId) this.follows.get(followerId)?.delete(followeeId);
  }

  getNewsFeed(userId: number): number[] {
    const users = this.follows.get(userId) ?? new Set([userId]);
    const all: { t: number; id: number }[] = [];
    for (const u of users) for (const tw of this.tweets.get(u) ?? []) all.push(tw);
    all.sort((a, b) => b.t - a.t);
    return all.slice(0, 10).map((x) => x.id);
  }
}`;

const codePython = `class Twitter:
    def __init__(self):
        self.time = 0
        self.tweets = {}   # userId -> [(time, tweetId)]
        self.follows = {}  # userId -> set of followeeId

    def postTweet(self, userId, tweetId):
        self.tweets.setdefault(userId, []).append((self.time, tweetId))
        self.time += 1

    def follow(self, followerId, followeeId):
        self.follows.setdefault(followerId, set([followerId])).add(followeeId)

    def unfollow(self, followerId, followeeId):
        if followerId != followeeId:
            self.follows.setdefault(followerId, set([followerId])).discard(followeeId)

    def getNewsFeed(self, userId):
        users = self.follows.get(userId, set([userId]))
        all_posts = []
        for u in users:
            for t, tid in self.tweets.get(u, []):
                all_posts.append((t, tid))
        all_posts.sort(key=lambda x: -x[0])
        return [tid for _, tid in all_posts[:10]]`;

const codeGo = `type Tweet struct { t int; id int }
type Twitter struct {
  time    int
  tweets  map[int][]Tweet
  follows map[int]map[int]bool
}

func Constructor() Twitter {
  return Twitter{tweets: map[int][]Tweet{}, follows: map[int]map[int]bool{}}
}

func (tw *Twitter) PostTweet(userId, tweetId int) {
  tw.tweets[userId] = append(tw.tweets[userId], Tweet{tw.time, tweetId})
  tw.time++
}

func (tw *Twitter) Follow(followerId, followeeId int) {
  if tw.follows[followerId] == nil { tw.follows[followerId] = map[int]bool{followerId: true} }
  tw.follows[followerId][followeeId] = true
}

func (tw *Twitter) Unfollow(followerId, followeeId int) {
  if followerId != followeeId && tw.follows[followerId] != nil { delete(tw.follows[followerId], followeeId) }
}

func (tw *Twitter) GetNewsFeed(userId int) []int {
  users := tw.follows[userId]
  if users == nil { users = map[int]bool{userId: true} }
  all := []Tweet{}
  for u := range users { all = append(all, tw.tweets[u]...) }
  sort.Slice(all, func(i, j int) bool { return all[i].t > all[j].t })
  res := []int{}
  for i := 0; i < len(all) && i < 10; i++ { res = append(res, all[i].id) }
  return res
}`;

export const designTwitter: Lesson = {
  id: 'design-twitter',
  plate: 148,
  title: 'Design Twitter',
  pattern: 'ユーザ別投稿と併合',
  category: 'search-stack',
  difficulty: 'intermediate',
  summary: 'ユーザごとの投稿リストとフォロー集合を持ち、ニュースフィードはフォロー先投稿を時刻降順に併合して上位10件を返す。',
  tags: ['design', 'heap', 'hash-map'],
  problem:
    '簡易Twitterを設計せよ。post(userId, tweetId) で投稿、follow/unfollow でフォロー管理、getNewsFeed(userId) で自分とフォロー先の最新10件の tweetId を新しい順に返す。',
  inputSpec: '1行に1操作。post userId tweetId / follow followerId followeeId / unfollow followerId followeeId / getNewsFeed userId。',
  outputSpec: '各 getNewsFeed の結果を [t1, t2, ...] で表し、複数ある場合は " | " で連結する。',
  constraints: ['userId, tweetId は整数', 'getNewsFeed は最新10件まで', 'unfollow で自分自身は外さない'],
  applicability: [
    'ユーザごとの時系列データを持ち、複数ソースを併合して最新 k 件を取るとき。',
    'フォロー関係のような可変な参照集合を管理するとき。',
  ],
  counterexamples: [
    '投稿数やフォロー数が非常に大きい場合は全件併合ソートではなく k-way マージ/ヒープが必要。',
    'グローバル推薦やランキングスコアが絡む場合は単純な時刻順では足りない。',
  ],
  insight:
    '投稿はユーザ別リストに時刻付きで追加するだけでよい。フィード取得時に「自分 + フォロー先」のリストを集め、時刻降順に並べて先頭10件を取れば仕様を満たす。',
  pitfalls: [
    '自分自身の投稿もフィードに含まれる点を忘れやすい。',
    'unfollow で自分自身を外してしまうと自分の投稿が見えなくなる。',
    '時刻順の比較を誤ると古い投稿が先頭に来る。',
  ],
  complexity: { time: 'O(F * P log (F*P)) per feed', space: 'O(U + T)', note: 'F=フォロー数, P=各ユーザ投稿数, T=総投稿数。実装では k-way ヒープで改善可能。' },
  bruteForce: {
    name: '全投稿を毎回走査',
    time: 'O(T log T) per feed',
    space: 'O(T)',
    description: '全ユーザの全投稿を集めてフィルタ・ソートする。単純だが投稿総数に比例する。',
  },
  defaultInput: 'post 1 5\npost 1 3\nfollow 1 2\npost 2 6\ngetNewsFeed 1\nunfollow 1 2\ngetNewsFeed 1',
  presets: [
    {
      label: '基本',
      input: 'post 1 5\npost 1 3\nfollow 1 2\npost 2 6\ngetNewsFeed 1\nunfollow 1 2\ngetNewsFeed 1',
    },
    {
      label: '複数フォロー',
      input: 'post 1 10\npost 2 20\npost 3 30\nfollow 1 2\nfollow 1 3\ngetNewsFeed 1',
    },
  ],
  code: {
    ts: codeTs,
    python: codePython,
    go: codeGo,
  },
  run,
  cases: [
    {
      label: '基本',
      input: 'post 1 5\npost 1 3\nfollow 1 2\npost 2 6\ngetNewsFeed 1\nunfollow 1 2\ngetNewsFeed 1',
      expect: '[6, 3, 5] | [3, 5]',
    },
    {
      label: '複数フォロー',
      input: 'post 1 10\npost 2 20\npost 3 30\nfollow 1 2\nfollow 1 3\ngetNewsFeed 1',
      expect: '[30, 20, 10]',
    },
    {
      label: '自分のみ',
      input: 'post 7 1\npost 7 2\ngetNewsFeed 7',
      expect: '[2, 1]',
    },
  ],
  related: ['merge-k-sorted-lists', 'top-k-frequent'],
};
