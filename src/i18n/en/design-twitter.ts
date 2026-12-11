import type { LessonTranslation } from '../lessons.en'

/** Faithful English text for the Design Twitter lesson. Numbers, identifiers and input formats are unchanged. */
export const translation: LessonTranslation = {
  "title": "Design Twitter",
  "summary": "Keep a per-user post list and a follow set; the news feed merges posts from followees in descending time order and returns the top 10.",
  "pattern": "Per-User Posts and Merge",
  "problem": "Design a simple Twitter. post(userId, tweetId) creates a post, follow/unfollow manages follows, and getNewsFeed(userId) returns the 10 most recent tweetIds from the user and followees in newest-first order.",
  "inputSpec": "One operation per line. post userId tweetId / follow followerId followeeId / unfollow followerId followeeId / getNewsFeed userId.",
  "outputSpec": "Represent each getNewsFeed result as [t1, t2, ...]; if there are multiple, join them with \" | \".",
  "constraints": [
    "userId, tweetId are integers",
    "getNewsFeed returns at most the latest 10",
    "unfollow does not remove yourself"
  ],
  "applicability": [
    "When you hold per-user time-series data and need to merge multiple sources to take the latest k items.",
    "When you need to manage a mutable reference set such as follow relationships."
  ],
  "counterexamples": [
    "If the number of posts or follows is very large, you need a k-way merge/heap instead of merging and sorting everything.",
    "If global recommendations or ranking scores are involved, simple time order is not enough."
  ],
  "insight": "Posts only need to be appended to a per-user list with a timestamp. On feed retrieval, collect the lists of \"self + followees\", sort by time descending, and take the first 10 to satisfy the spec.",
  "pitfalls": [
    "It is easy to forget that the user's own posts are included in the feed.",
    "Unfollowing yourself would make your own posts disappear.",
    "A wrong time comparison puts old posts at the front."
  ],
  "tags": [
    "design",
    "heap",
    "hash-map"
  ],
  "presets": [
    "Basic",
    "Multiple follows"
  ],
  "cases": [
    "Basic",
    "Multiple follows",
    "Self only"
  ],
  "complexityNote": "F = number of followees, P = posts per user, T = total posts. The implementation can be improved with a k-way heap.",
  "bruteForceName": "Scan all posts every time",
  "bruteForce": "Collect all posts from all users, then filter and sort. Simple, but proportional to the total number of posts.",
  "steps": {
    "各ユーザの投稿リストとフォロー集合を用意する。自分自身は常にフォロー扱い。": "Prepare each user's post list and follow set. The user always counts as following themselves.",
    "post: user 1 が tweet 5 を投稿（時刻 1）。": "post: user 1 posts tweet 5 (time 1).",
    "post: user 1 が tweet 3 を投稿（時刻 2）。": "post: user 1 posts tweet 3 (time 2).",
    "follow: user 1 が user 2 をフォロー。": "follow: user 1 follows user 2.",
    "post: user 2 が tweet 6 を投稿（時刻 3）。": "post: user 2 posts tweet 6 (time 3).",
    "getNewsFeed: user 1 のフォロー先投稿を時刻降順に併合し上位10件を返す。": "getNewsFeed: merge posts from user 1's followees in descending time order and return the top 10.",
    "unfollow: user 1 が user 2 を解除（自分自身は解除しない）。": "unfollow: user 1 unfollows user 2 (does not unfollow themselves).",
    "全操作完了。出力は [6, 3, 5] | [3, 5]。": "All operations complete. Output is [6, 3, 5] | [3, 5].",
    "post: user 1 が tweet 10 を投稿（時刻 1）。": "post: user 1 posts tweet 10 (time 1).",
    "post: user 2 が tweet 20 を投稿（時刻 2）。": "post: user 2 posts tweet 20 (time 2).",
    "post: user 3 が tweet 30 を投稿（時刻 3）。": "post: user 3 posts tweet 30 (time 3).",
    "follow: user 1 が user 3 をフォロー。": "follow: user 1 follows user 3.",
    "全操作完了。出力は [30, 20, 10]。": "All operations complete. Output is [30, 20, 10].",
    "post: user 7 が tweet 1 を投稿（時刻 1）。": "post: user 7 posts tweet 1 (time 1).",
    "post: user 7 が tweet 2 を投稿（時刻 2）。": "post: user 7 posts tweet 2 (time 2).",
    "getNewsFeed: user 7 のフォロー先投稿を時刻降順に併合し上位10件を返す。": "getNewsFeed: merge posts from user 7's followees in descending time order and return the top 10.",
    "全操作完了。出力は [2, 1]。": "All operations complete. Output is [2, 1]."
  },
  "details": {
    "候補 3 件から新しい順に最大10件。": "Up to 10 items in newest-first order from 3 candidates.",
    "候補 2 件から新しい順に最大10件。": "Up to 10 items in newest-first order from 2 candidates."
  }
}
