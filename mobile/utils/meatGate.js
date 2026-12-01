// Urutan harus sama dengan export CLIP: ["sapi", "kambing", "babi", "bukan daging"]
const NOT_MEAT_INDEX = 3;

export function checkIsMeat(probs) {
  let maxIndex = 0;
  for (let i = 1; i < probs.length; i++) {
    if (probs[i] > probs[maxIndex]) maxIndex = i;
  }
  return {
    isMeat: maxIndex !== NOT_MEAT_INDEX,
    index: maxIndex,
    prob: probs[maxIndex],
  };
}