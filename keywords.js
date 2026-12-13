// ============================================================
// BLjang Index - KEYWORD GROUPS (used by the Keyword Picker and Advanced Search)
// Each category has a list of items: { id: "unique-id", label: "English label", term: "한글 검색어" }.
// The id must be unique and must never change once published (favorites are saved by id).
// Tip: open your site with ?check at the end of the address to detect duplicates and typos.
// ============================================================
const KEYWORD_GROUPS = [
  {
    category: "Paper Goods",
    items: [
      { id: "s1-photocard", label: "Photocard", term: "포카" },
      { id: "s1-special-benefit", label: "Special benefit / bonus", term: "특전" },
      { id: "s1-postcard", label: "Postcard", term: "엽서" },
      { id: "s1-poster", label: "Poster", term: "포스터" },
      { id: "s1-mini-poster", label: "Mini poster", term: "미니포스터" },
      { id: "s1-photobook", label: "Photobook", term: "포토북" },
      { id: "s1-photo-collection-artbook", label: "Photo collection / artbook", term: "화보집" },
      { id: "s1-illustration-book", label: "Illustration book", term: "일러스트북" },
      { id: "s1-bookmark", label: "Bookmark", term: "책갈피" },
      { id: "s1-sticker", label: "Sticker", term: "스티커" },
      { id: "s1-sticker-pack", label: "Sticker pack", term: "스티커팩" },
      { id: "s1-memo-paper", label: "Memo paper", term: "메모지" },
      { id: "s1-memo-pad", label: "Memo pad", term: "떡메모지" },
      { id: "s1-postcard-set", label: "Postcard set", term: "엽서세트" },
      { id: "s1-photo-ticket", label: "Photo ticket", term: "포토티켓" },
      { id: "s1-ticket", label: "Ticket", term: "티켓" },
      { id: "s1-lenticular-card", label: "Lenticular card", term: "렌티큘러" },
      { id: "s1-transparent-photocard", label: "Transparent photocard", term: "투명포카" },
      { id: "s1-holographic-photocard", label: "Holographic photocard", term: "홀로그램포카" },
      { id: "s1-photocard-holder", label: "Photocard holder", term: "포카홀더" }
    ]
  },
  {
    category: "Acrylic Items",
    items: [
      { id: "s2-acrylic", label: "Acrylic", term: "아크릴" },
      { id: "s2-acrylic-standee", label: "Acrylic standee", term: "아크릴스탠드" },
      { id: "s2-acrylic-block", label: "Acrylic block", term: "아크릴블록" },
      { id: "s2-acrylic-keyring", label: "Acrylic keyring", term: "아크릴키링" },
      { id: "s2-acrylic-charm", label: "Acrylic charm", term: "아크릴참" },
      { id: "s2-acrylic-co-lotto", label: "Acrylic co-lotto", term: "아크릴코롯토" },
      { id: "s2-acrylic-diorama", label: "Acrylic diorama", term: "아크릴디오라마" },
      { id: "s2-acrylic-frame", label: "Acrylic frame", term: "아크릴액자" },
      { id: "s2-acrylic-clip", label: "Acrylic clip", term: "아크릴집게" },
      { id: "s2-acrylic-stand-set", label: "Acrylic stand set", term: "아크릴스탠드세트" },
      { id: "s2-acrylic-card", label: "Acrylic card", term: "아크릴카드" }
    ]
  },
  {
    category: "Accessories & small collectibles",
    items: [
      { id: "s3-keyring", label: "Keyring", term: "키링" },
      { id: "s3-key-holder", label: "Key holder", term: "키홀더" },
      { id: "s3-badge", label: "Badge", term: "뱃지" },
      { id: "s3-tin-badge", label: "Tin badge", term: "캔뱃지" },
      { id: "s3-pin-button", label: "Pin button", term: "핀버튼" },
      { id: "s3-brooch", label: "Brooch", term: "브로치" },
      { id: "s3-charm", label: "Charm", term: "참" },
      { id: "s3-strap", label: "Strap", term: "스트랩" },
      { id: "s3-magnet", label: "Magnet", term: "마그넷" },
      { id: "s3-coaster", label: "Coaster", term: "코스터" },
      { id: "s3-bookmark-acc", label: "Bookmark", term: "북마크" },
      { id: "s3-ring", label: "Ring", term: "반지" },
      { id: "s3-necklace", label: "Necklace", term: "목걸이" },
      { id: "s3-bracelet", label: "Bracelet", term: "팔찌" }
    ]
  },
  {
    category: "Plushies and Figures",
    items: [
      { id: "s4-doll-plushie", label: "Doll / Plushie", term: "인형" },
      { id: "s4-cotton-plush-doll", label: "Cotton plush doll", term: "솜인형" },
      { id: "s4-stuffed-animal-plushie", label: "Stuffed animal / plushie", term: "봉제인형" },
      { id: "s4-mini-doll", label: "Mini doll", term: "미니인형" },
      { id: "s4-figure", label: "Figure", term: "피규어" },
      { id: "s4-mini-figure", label: "Mini figure", term: "미니피규어" },
      { id: "s4-acrylic-figure", label: "Acrylic figure", term: "아크릴피규어" },
      { id: "s4-random-figure", label: "Random figure", term: "랜덤피규어" },
      { id: "s4-doll-clothes", label: "Doll clothes", term: "인형옷" }
    ]
  },
  {
    category: "Home & lifestyle merchandise",
    items: [
      { id: "s5-tapestry", label: "Tapestry", term: "태피스트리" },
      { id: "s5-pillow", label: "Pillow", term: "베개" },
      { id: "s5-blanket", label: "Blanket", term: "담요" },
      { id: "s5-cup", label: "Cup", term: "컵" },
      { id: "s5-mug", label: "Mug", term: "머그컵" },
      { id: "s5-tumbler", label: "Tumbler", term: "텀블러" },
      { id: "s5-glass", label: "Glass", term: "유리컵" },
      { id: "s5-pouch", label: "Pouch", term: "파우치" },
      { id: "s5-tote-bag", label: "Tote bag", term: "에코백" },
      { id: "s5-bag", label: "Bag", term: "가방" },
      { id: "s5-mirror", label: "Mirror", term: "거울" },
      { id: "s5-hand-mirror", label: "Hand mirror", term: "손거울" },
      { id: "s5-calendar", label: "Calendar", term: "달력" },
      { id: "s5-mouse-pad", label: "Mouse pad", term: "마우스패드" },
      { id: "s5-desk-mat", label: "Desk mat", term: "데스크매트" },
      { id: "s5-lamp", label: "Lamp", term: "조명" }
    ]
  },
  {
    category: "Books & printed publications",
    items: [
      { id: "s6-physical-book", label: "Physical book", term: "단행본" },
      { id: "s6-comic-book", label: "Comic book", term: "만화책" },
      { id: "s6-webtoon-physical-edition", label: "Webtoon physical edition", term: "웹툰 단행본" },
      { id: "s6-novel", label: "Novel", term: "소설책" },
      { id: "s6-script-book", label: "Script book", term: "대본집" },
      { id: "s6-artbook", label: "Artbook", term: "설정집" },
      { id: "s6-art-collection", label: "Art collection", term: "화집" },
      { id: "s6-original-artwork-collection", label: "Original artwork collection", term: "원화집" },
      { id: "s6-doujinshi", label: "Doujinshi", term: "동인지" },
      { id: "s6-fan-publication", label: "Fan publication", term: "회지" },
      { id: "s6-special-edition", label: "Special edition", term: "특별판" },
      { id: "s6-limited-edition", label: "Limited edition", term: "한정판" },
      { id: "s6-first-edition", label: "First edition", term: "초판" },
      { id: "s6-side-story-spin-off", label: "Side story / spin-off", term: "외전" },
      { id: "s6-supplement-included-extra", label: "Supplement / included extra", term: "부록" }
    ]
  },
  {
    category: "Special items & event merchandise",
    items: [
      { id: "s7-seasons-greetings", label: "Season's Greetings", term: "시즌그리팅" },
      { id: "s7-limited-merchandise", label: "Limited merchandise", term: "한정굿즈" },
      { id: "s7-pop-up-store", label: "Pop-up store", term: "팝업스토어" },
      { id: "s7-pop-up-store-merchandise", label: "Pop-up store merchandise", term: "팝업굿즈" },
      { id: "s7-exhibition-merchandise", label: "Exhibition merchandise", term: "전시굿즈" },
      { id: "s7-collaboration-merchandise", label: "Collaboration merchandise", term: "콜라보굿즈" },
      { id: "s7-birthday-merchandise", label: "Birthday merchandise", term: "생일굿즈" },
      { id: "s7-commemorative-merchandise", label: "Commemorative merchandise", term: "기념굿즈" },
      { id: "s7-merchandise-set", label: "Merchandise set", term: "굿즈세트" },
      { id: "s7-full-set", label: "Full set", term: "풀세트" },
      { id: "s7-set", label: "Set", term: "세트" },
      { id: "s7-bulk", label: "Bulk", term: "일괄" },
      { id: "s7-package", label: "Package", term: "패키지" },
      { id: "s7-lucky-draw", label: "Lucky draw", term: "럭키드로우" },
      { id: "s7-random-merchandise", label: "Random merchandise", term: "랜덤굿즈" },
      { id: "s7-special-benefit-set", label: "Special benefit set", term: "특전세트" }
    ]
  }
];

