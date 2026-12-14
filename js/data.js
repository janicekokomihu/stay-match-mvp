// 內建假資料：之後可改由後端 API 提供
export const CITIES = ['台北', '新北', '台中', '台南', '高雄', '宜蘭', '花蓮', '台東', '屏東'];
export const ROOM_TYPES = { studio: '獨立套房', shared: '雅房', entire: '整層住家' };
export const AMENITIES = {
  desk: '工作桌椅', cowork: '近共同工作空間', pet: '可養寵物', utilities: '含水電網',
  kitchen: '可開伙', laundry: '洗衣機', quiet: '安靜環境', transit: '近捷運/車站',
};
export const ICONS = { 台北: '🏙️', 新北: '🌉', 台中: '🌳', 台南: '🏯', 高雄: '⚓', 宜蘭: '🌾', 花蓮: '🏔️', 台東: '🌊', 屏東: '🏝️' };

export const HOSTS = [
  { id: 'h1', name: '小森旅宿', intro: '在大稻埕經營老屋民宿十年，喜歡和長住客分享在地小吃。' },
  { id: 'h2', name: '海風青旅', intro: '花蓮市區青旅，有共用廚房和小工作區。' },
  { id: 'h3', name: '府城慢活', intro: '台南包租代管團隊，專做月租長住。' },
];

export const SEED_LISTINGS = [
  { id: 'l1', hostId: 'h1', title: '大稻埕老屋工作套房', city: '台北', area: '大同區', type: 'studio', monthly: 26000, weekly: 8500, minStay: 30, speed: 300, amenities: ['desk', 'utilities', 'transit', 'quiet', 'laundry'], nearby: '迪化街、雙連市場、捷運北門站步行 6 分', available: '2027-01-05', desc: '挑高老屋改建，靠窗大桌，光纖網路，樓下就是咖啡店。' },
  { id: 'l2', hostId: 'h1', title: '中山站旁簡約雅房', city: '台北', area: '中山區', type: 'shared', monthly: 15000, weekly: 5000, minStay: 30, speed: 150, amenities: ['utilities', 'transit', 'laundry'], nearby: '捷運中山站 3 分、超市、健身房', available: '2026-12-20', desc: '與 2 位長住客共用客廳廚房，適合預算有限的旅居新手。' },
  { id: 'l3', hostId: 'h3', title: '府城巷弄整層小宅', city: '台南', area: '中西區', type: 'entire', monthly: 22000, weekly: 7000, minStay: 30, speed: 200, amenities: ['desk', 'kitchen', 'laundry', 'utilities', 'pet', 'quiet'], nearby: '神農街、國華街小吃、共享機車', available: '2027-01-01', desc: '一房一廳，有小陽台與完整廚房，可帶毛孩。' },
  { id: 'l4', hostId: 'h3', title: '台南火車站遊牧套房', city: '台南', area: '東區', type: 'studio', monthly: 16000, weekly: 5200, minStay: 30, speed: 500, amenities: ['desk', 'cowork', 'utilities', 'transit'], nearby: '火車站 5 分、成大商圈、共同工作空間步行 3 分', available: '2026-12-18', desc: '專為遠端工作者設計，人體工學椅＋外接螢幕。' },
  { id: 'l5', hostId: 'h2', title: '花蓮海景青旅個人房', city: '花蓮', area: '花蓮市', type: 'studio', monthly: 14000, weekly: 4500, minStay: 7, speed: 100, amenities: ['kitchen', 'laundry', 'utilities', 'desk'], nearby: '北濱公園、東大門夜市、火車站接駁', available: '2026-12-16', desc: '早上看海、下午工作，可週租，適合先試住。' },
  { id: 'l6', hostId: 'h2', title: '七星潭旁整層木屋', city: '花蓮', area: '新城鄉', type: 'entire', monthly: 28000, weekly: 9000, minStay: 30, speed: 80, amenities: ['kitchen', 'pet', 'quiet', 'laundry'], nearby: '七星潭海灘、騎單車 10 分到市區', available: '2027-02-01', desc: '安靜木屋，有院子，適合想慢下來的旅居者。' },
  { id: 'l7', hostId: 'h1', title: '台中審計新村旁套房', city: '台中', area: '西區', type: 'studio', monthly: 17000, weekly: 5500, minStay: 30, speed: 300, amenities: ['desk', 'cowork', 'utilities', 'laundry'], nearby: '勤美綠園道、審計新村、共同工作空間', available: '2027-01-10', desc: '文青街區，步行可達多間咖啡廳與共享辦公室。' },
  { id: 'l8', hostId: 'h3', title: '高雄駁二港景套房', city: '高雄', area: '鹽埕區', type: 'studio', monthly: 15500, weekly: 5000, minStay: 30, speed: 250, amenities: ['desk', 'utilities', 'transit', 'laundry'], nearby: '駁二藝術特區、輕軌、鹽埕老店', available: '2026-12-25', desc: '看得到港口的小套房，輕軌站就在樓下。' },
  { id: 'l9', hostId: 'h2', title: '宜蘭田中央雅房', city: '宜蘭', area: '員山鄉', type: 'shared', monthly: 10000, weekly: 3500, minStay: 7, speed: 100, amenities: ['kitchen', 'quiet', 'pet', 'utilities'], nearby: '稻田、溫泉、開車 15 分到宜蘭市', available: '2026-12-15', desc: '與屋主一家同住，體驗農村生活，可換宿協助農務。' },
  { id: 'l10', hostId: 'h3', title: '台東都蘭衝浪小屋', city: '台東', area: '東河鄉', type: 'entire', monthly: 20000, weekly: 6500, minStay: 30, speed: 60, amenities: ['kitchen', 'pet', 'quiet'], nearby: '都蘭海灘、衝浪店、市集', available: '2027-03-01', desc: '離海 3 分鐘，網速普通，適合半工作半生活。' },
  { id: 'l11', hostId: 'h1', title: '板橋站共享公寓', city: '新北', area: '板橋區', type: 'shared', monthly: 12000, weekly: 4000, minStay: 30, speed: 200, amenities: ['transit', 'utilities', 'laundry', 'kitchen', 'desk'], nearby: '板橋車站高鐵、捷運、百貨', available: '2026-12-22', desc: '通勤超方便，交誼廳有共用工作桌。' },
  { id: 'l12', hostId: 'h2', title: '墾丁南灣度假套房', city: '屏東', area: '恆春鎮', type: 'studio', monthly: 18000, weekly: 6000, minStay: 14, speed: 120, amenities: ['desk', 'utilities', 'laundry'], nearby: '南灣沙灘、墾丁大街機車 10 分', available: '2027-01-15', desc: '冬天避寒首選，兩週起租。' },
];
