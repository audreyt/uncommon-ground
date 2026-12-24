// The words of the page itself. For another language add a block here, or put "labels": {"fr": {…}} into meta.json.
// {n} and the like are filled in by page.mjs.
const en = {
  find: "Find your question", findHint: "Type a few words of it, or its code. Nothing you type leaves this page.", none: "No question here has these words.",
  talk: "The talk", bridges: "The bridges", replies: "Every reply", receipt: "The receipt", language: "Language", skip: "Skip to the talk",
  talkLede: "The questions, in the order in which one conversation can answer them.", bridgesLede: "Where questions pull apart, one sentence is offered to both sides. It becomes uncommon ground only when people on each side agree with it.",
  repliesLede: "Each question in the words of the person who asked it, and the reply it got.", mapLede: "Every dot is one question. A larger dot had more votes. A ring marks another language.",
  summary: "This page has {asked} questions, and {replied} have a reply. ", nobodyLeft: "Nobody is left behind.", left: "{n} left behind: {who}", draft: "Draft. Still open: {n}",
  source: "Said before in {at}. ", noSource: "This line has no public source yet.", found: "The words were found there on {date}.", votes: "{n} votes", votesOne: "1 vote", anonymous: "Anonymous",
  oneSide: "One side", otherSide: "The other side", offeredSentence: "Offered to both", answeredIn: "Answered in {at}.",
  Offered: "Nobody has been asked yet whether it holds.", few: "Too few answers so far: {a} of {A} and {b} of {B} agree.", Uncommon: "Uncommon ground: {a} of {A} on one side and {b} of {B} on the other agree.", Fell: "This bridge did not hold: {a} of {A} on one side and {b} of {B} on the other agree.", askedOn: "Asked on {date}.",
  Crystalliser: "A part of the talk was built on this question. ", Bridge: "It stands on one side of a bridge. ", Keeper: "Nobody else asked this. ", Chorus: "One of {n} in this part of the talk. ", heard: "We placed it under {at}.", pending: "No reply yet.",
  wrong: "Not what you meant, or want it gone? Tell us.", printOne: "Print this one", missing: "Not translated yet",
  rAsked: "Questions asked", rWithdrawn: "Taken back by the asker", rHeld: "Held back", rHere: "On this page", rPlaced: "With a place in the talk", rReplied: "With a reply", rLeft: "Left behind", rSources: "Answers with a source", rBridges: "Bridges both sides agree on",
  countedThen: "Counted when this page was made.", countedNow: "Counted again in your browser just now: the same.", countedOff: "Counted again in your browser just now: not the same. Open:",
  proves: "The receipt counts who has a place and who has a reply. It does not show that a reply is right or that anybody agrees with it. Nor can it show whether somebody is missing from the list.",
  made: "How it was made", changes: "Changes since", contact: "Corrections and withdrawals", rights: "The words of each question belong to the person who asked it.", method: "Made with Uncommon Ground, a method that belongs to everyone. Close a loop of your own.",
};
const zh = {
  find: "找你的提問", findHint: "輸入提問中的幾個字或代碼。你輸入的內容不會離開這一頁。", none: "這裡沒有含這些字的提問。",
  talk: "談話", bridges: "搭橋", replies: "每則回覆", receipt: "收據", language: "語言", skip: "跳到談話",
  talkLede: "把提問排好順序，就能在一場對話裡逐一回答。", bridgesLede: "提問出現分歧時，向兩邊提出同一句話。兩邊都有人同意，才稱得上罕見共識。",
  repliesLede: "每則提問都是提問人的原話，後面附上回覆。", mapLede: "每一點是一則提問。點愈大，附議愈多；有外圈的是用其他語言提出的。",
  summary: "這一頁有 {asked} 則提問，{replied} 則有回覆。", nobodyLeft: "無人被遺漏。", left: "{n} 則被遺漏：{who}", draft: "草稿。尚待完成：{n} 項",
  source: "出處：{at}。", noSource: "這句話還沒有公開出處。", found: "{date}在該處查到這段原話。", votes: "{n} 人附議", votesOne: "1 人附議", anonymous: "匿名",
  oneSide: "這一邊", otherSide: "另一邊", offeredSentence: "向兩邊提出", answeredIn: "在「{at}」這一段回答。",
  Offered: "還沒有問過任何人是否同意。", few: "回答還太少：這一邊 {A} 人中有 {a} 人、另一邊 {B} 人中有 {b} 人同意。", Uncommon: "罕見共識：這一邊 {A} 人中有 {a} 人、另一邊 {B} 人中有 {b} 人同意。", Fell: "這座橋沒有搭成：這一邊 {A} 人中有 {a} 人、另一邊 {B} 人中有 {b} 人同意。", askedOn: "徵詢日期：{date}。",
  Crystalliser: "談話中有一段由這則提問而起。", Bridge: "在「搭橋」裡，它代表其中一邊。", Keeper: "只有這則提問談到這一點。", Chorus: "這一段共有 {n} 則提問，這是其中之一。", heard: "我們把它放在「{at}」這一段。", pending: "還沒有回覆。",
  wrong: "不是你的意思，或想撤下？請告訴我們。", printOne: "列印這一則", missing: "尚未翻譯",
  rAsked: "收到的提問", rWithdrawn: "提問人撤回", rHeld: "未公開", rHere: "在這一頁", rPlaced: "已納入談話", rReplied: "有回覆", rLeft: "被遺漏", rSources: "有出處的回答", rBridges: "兩邊都同意的說法",
  countedThen: "以上是製作本頁時的統計。", countedNow: "剛才在你的瀏覽器裡重新數過：結果相同。", countedOff: "剛才在你的瀏覽器裡重新數過：結果不同。有問題的是：",
  proves: "收據只統計哪些提問納入了談話、哪些有回覆。它不能說明回覆是否正確、是否有人同意，也看不出名單有沒有漏掉誰。",
  made: "製作方式", changes: "後來的更動", contact: "更正與撤下", rights: "每則提問的文字屬於提問的人。", method: "以「罕見共識」方法製作，這套方法屬於每一個人。也來完成一個你自己的閉環。",
};
export default { en, zh };
