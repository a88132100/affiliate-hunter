export function calculateHotScore(likes: number, replies: number, reposts: number) {
  return likes + replies * 3 + reposts * 4;
}

export function calculateEngagementRate(
  likes: number,
  replies: number,
  reposts: number,
  views?: number | null,
) {
  if (!views || views <= 0) {
    return 0;
  }

  return (likes + replies + reposts) / views;
}
