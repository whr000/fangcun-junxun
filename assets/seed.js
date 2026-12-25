/* 示例检查记录：根据《查内务记录》《师部第2次抽查》《团部第1次检查》整理。
   分数由扣分项按细则自动计算，照片为真实检查照片，标注点位置为演示标注。 */
const SEED_VERSION = 6;

const SEED_RECORDS = [
  {
    id: 's1', date: '2026-09-03', time: '上午', room: 'Z5-223', company: '2-1', type: '团部抽查', inspector: '团部检查一组',
    createdAt: 1788395400000,
    note: '整体看着非常清爽，地面的碎屑还有阳台上头发，然后镜子上的水渍，然后玻璃可以再擦一下。',
    photos: [
      { src: 'photos/9-3_Z5-223_1.webp', caption: '寝室整体' },
      { src: 'photos/9-3_Z5-223_2.webp', caption: '洗手台与镜子' },
      { src: 'photos/9-3_Z5-223_3.webp', caption: '阳台地面细节' }
    ],
    deductions: [
      { itemId: 'ground-clean', level: 3, photo: 0, x: 55, y: 82, remark: '地面有碎屑' },
      { itemId: 'mirror', level: 3, photo: 1, x: 30, y: 36, remark: '镜面水渍' },
      { itemId: 'balcony-door', level: 3, photo: 1, x: 58, y: 22, remark: '玻璃可以再擦一下' },
      { itemId: 'balcony-ground', level: 3, photo: 2, x: 42, y: 70, remark: '阳台地面头发' }
    ]
  },
  {
    id: 's4', date: '2026-09-03', time: '上午', room: 'Z5-115', company: '2-1', type: '团部抽查', inspector: '团部检查一组',
    createdAt: 1788395520000,
    note: '不能说没进步，有一点点。鞋子摆成一条线，窗轨再擦，水槽水渍，桌面都收起来，盆盆桶桶不要放椅子旁边，统一阳台靠墙摆整齐，或者放在椅子下面四个人统一一下。书柜、被子摆放再统一一下，枕头、被子都放在楼梯那一侧，开窗通风。',
    photos: [
      { src: 'photos/9-3_Z5-115_1.webp', caption: '寝室整体' },
      { src: 'photos/9-3_Z5-115_2.webp', caption: '洗手池' },
      { src: 'photos/9-3_Z5-115_3.webp', caption: '床铺' },
      { src: 'photos/9-3_Z5-115_6.webp', caption: '桶盆与窗边' }
    ],
    deductions: [
      { itemId: 'desk', level: 3, photo: 0, x: 58, y: 55, remark: '桌面物品' },
      { itemId: 'sink', level: 3, photo: 1, x: 55, y: 50, remark: '水槽水渍' },
      { itemId: 'bed', level: 3, photo: 2, x: 50, y: 55, remark: '被子摆放不统一' },
      { itemId: 'room-items', level: 3, photo: 3, x: 55, y: 65, remark: '盆桶放在椅子旁边' },
      { itemId: 'balcony-door', level: 3, photo: 3, x: 32, y: 28, remark: '窗轨再擦' }
    ]
  },
  {
    id: 's3', date: '2026-09-02', time: '晚', room: 'Z5-115', company: '2-1', type: '晚间抽查', inspector: '参训干部',
    createdAt: 1788271200000,
    note: '进门味道有点重，整体比较乱，4号同学在桌面看着还可以，其他几位线太乱太多。2号同学椅子没推进去，然后鞋子摆的也很乱，置物架上还是觉得不太好。',
    photos: [
      { src: 'photos/9-2_Z5-115_1.webp', caption: '进门视角' },
      { src: 'photos/9-2_Z5-115_4.webp', caption: '桌面区域' },
      { src: 'photos/9-2_Z5-115_5.webp', caption: '床下鞋子' },
      { src: 'photos/9-2_Z5-115_11.webp', caption: '置物架' }
    ],
    deductions: [
      { itemId: 'smell', level: 3, photo: 0, x: 50, y: 45, remark: '两位检查人员均闻到异味' },
      { itemId: 'desk', level: 3, photo: 1, x: 50, y: 50, remark: '其他几位桌面线乱' },
      { itemId: 'vibe-shoes', level: 5, photo: 2, x: 55, y: 65, remark: '鞋子摆得乱' },
      { itemId: 'room-items', level: 3, photo: 3, x: 50, y: 50, remark: '置物架摆放' }
    ]
  },
  {
    id: 's5', date: '2026-09-03', time: '上午', room: 'Z5-107', company: '2-2', type: '团部抽查', inspector: '团部检查一组',
    createdAt: 1788395580000,
    note: '整体还可以，3号同学位置比较乱，柜门也没关，水槽水渍，然后地面上需要重新再好好打扫一下，阳台上地面的头发，镜子上的水渍，窗户玻璃需要再擦一下。鞋子摆放。',
    photos: [
      { src: 'photos/9-3_Z5-107_1.webp', caption: '寝室整体' },
      { src: 'photos/9-3_Z5-107_2.webp', caption: '床架衣物' },
      { src: 'photos/9-3_Z5-107_3.webp', caption: '清洁工具' },
      { src: 'photos/9-3_Z5-107_4.webp', caption: '洗手池' },
      { src: 'photos/9-3_Z5-107_5.webp', caption: '镜子与窗户' },
      { src: 'photos/9-3_Z5-107_6.webp', caption: '窗轨细节' },
      { src: 'photos/9-3_Z5-107_7.webp', caption: '桌边地面' },
      { src: 'photos/9-3_Z5-107_8.webp', caption: '床边地面' },
      { src: 'photos/9-3_Z5-107_9.webp', caption: '阳台地面' }
    ],
    deductions: [
      { itemId: 'desk', level: 3, photo: 0, x: 55, y: 50, remark: '3号位置较乱' },
      { itemId: 'vibe-clothes', level: 5, photo: 1, x: 55, y: 35, remark: '床架乱挂衣物' },
      { itemId: 'vibe-tools', level: 3, photo: 2, x: 55, y: 50, remark: '清洁工具摆放' },
      { itemId: 'sink', level: 3, photo: 3, x: 50, y: 55, remark: '水槽水渍' },
      { itemId: 'mirror', level: 3, photo: 4, x: 30, y: 30, remark: '镜子水渍' },
      { itemId: 'balcony-door', level: 3, photo: 5, x: 50, y: 50, remark: '窗轨/玻璃' },
      { itemId: 'ground-clean', level: 3, photo: 7, x: 50, y: 60, remark: '地面需要重新打扫' },
      { itemId: 'balcony-ground', level: 3, photo: 8, x: 45, y: 60, remark: '阳台地面头发' }
    ]
  },
  {
    id: 's6', date: '2026-09-03', time: '上午', room: 'Z5-117', company: '2-3', type: '团部抽查', inspector: '团部检查一组',
    createdAt: 1788395640000,
    note: '整体看着很清爽，物品摆放也挺好的。最大的问题是地面，特别是桌子底下，然后床边，洗手池底下，那些地方都要打扫。还有就是洗手池旁边那些瓷砖擦，玻璃上的那些斑驳的水渍也要擦，窗户也是。空桶摆得整齐，但得拿下楼下去。',
    photos: [
      { src: 'photos/9-3_Z5-117_1.webp', caption: '洗手池台面' },
      { src: 'photos/9-3_Z5-117_2.webp', caption: '镜子与台面' },
      { src: 'photos/9-3_Z5-117_3.webp', caption: '桌下地面' },
      { src: 'photos/9-3_Z5-117_4.webp', caption: '床边地面' },
      { src: 'photos/9-3_Z5-117_5.webp', caption: '阳台空桶' },
      { src: 'photos/9-3_Z5-117_6.webp', caption: '窗轨细节' }
    ],
    deductions: [
      { itemId: 'sink', level: 3, photo: 0, x: 50, y: 60, remark: '水槽与台面' },
      { itemId: 'mirror', level: 3, photo: 1, x: 33, y: 40, remark: '镜子水渍' },
      { itemId: 'ground-clean', level: 3, photo: 2, x: 60, y: 70, remark: '桌下地面' },
      { itemId: 'room-items', level: 3, photo: 4, x: 45, y: 50, remark: '空桶未拿下楼' },
      { itemId: 'balcony-door', level: 3, photo: 5, x: 50, y: 50, remark: '窗轨/玻璃' }
    ]
  },
  {
    id: 's7', date: '2026-09-03', time: '上午', room: 'B5-610', company: '2-4', type: '团部抽查', inspector: '团部检查一组',
    createdAt: 1788395700000,
    note: '整体比昨天好多了，但是地面非常脏，然后阳台地面头发较多，便池头发较多，水槽还是有水渍，阳台周边瓷砖都可以再擦一下，镜子上的水渍，桌面上的一些碎屑，大的窗帘可以向两边拉开就不要盖着，特别是床底下碎屑特多。',
    photos: [
      { src: 'photos/9-3_B5-610_1.webp', caption: '寝室整体' },
      { src: 'photos/9-3_B5-610_2.webp', caption: '洗手池' },
      { src: 'photos/9-3_B5-610_3.webp', caption: '台面边缘' },
      { src: 'photos/9-3_B5-610_4.webp', caption: '便池' },
      { src: 'photos/9-3_B5-610_5.webp', caption: '地面' },
      { src: 'photos/9-3_B5-610_6.webp', caption: '桶盆' },
      { src: 'photos/9-3_B5-610_7.webp', caption: '桌角' },
      { src: 'photos/9-3_B5-610_8.webp', caption: '床底地面' },
      { src: 'photos/9-3_B5-610_9.webp', caption: '阳台地面' }
    ],
    deductions: [
      { itemId: 'bed', level: 3, photo: 0, x: 32, y: 52, remark: '床面与床帘' },
      { itemId: 'room-items', level: 3, photo: 0, x: 55, y: 35, remark: '窗帘未拉开至两侧' },
      { itemId: 'desk', level: 3, photo: 0, x: 65, y: 50, remark: '桌面碎屑' },
      { itemId: 'sink', level: 3, photo: 1, x: 55, y: 55, remark: '水槽水渍' },
      { itemId: 'mirror', level: 3, photo: 1, x: 72, y: 22, remark: '镜子水渍' },
      { itemId: 'toilet', level: 3, photo: 3, x: 50, y: 55, remark: '便池头发' },
      { itemId: 'ground-clean', level: 5, photo: 7, x: 60, y: 62, remark: '床底碎屑特多' },
      { itemId: 'balcony-ground', level: 3, photo: 8, x: 55, y: 60, remark: '阳台地面头发' }
    ]
  },
  {
    id: 's8', date: '2026-09-02', time: '晚', room: 'B5-610', company: '2-4', type: '晚间抽查', inspector: '参训干部',
    createdAt: 1788271320000,
    note: '非常乱，四个人有三个人的柜子是开的。水槽水渍。',
    photos: [
      { src: 'photos/9-2_B5-610_1.webp', caption: '寝室整体' },
      { src: 'photos/9-2_B5-610_2.webp', caption: '床铺' },
      { src: 'photos/9-2_B5-610_3.webp', caption: '床帘' },
      { src: 'photos/9-2_B5-610_4.webp', caption: '床铺' },
      { src: 'photos/9-2_B5-610_5.webp', caption: '洗手池' },
      { src: 'photos/9-2_B5-610_6.webp', caption: '镜面/天花板' }
    ],
    deductions: [
      { itemId: 'room-items', level: 5, photo: 0, x: 42, y: 42, remark: '三个柜门敞开' },
      { itemId: 'desk', level: 3, photo: 0, x: 60, y: 55, remark: '桌面杂乱' },
      { itemId: 'bed', level: 3, photo: 1, x: 50, y: 60, remark: '床面不整洁' },
      { itemId: 'sink', level: 3, photo: 4, x: 50, y: 60, remark: '水槽水渍' },
      { itemId: 'bath-items', level: 3, photo: 4, x: 75, y: 68, remark: '台面物品未整理' }
    ]
  },
  {
    id: 's9', date: '2026-09-03', time: '上午', room: 'Z5-304', company: '2-3', type: '团部抽查', inspector: '团部检查一组',
    createdAt: 1788395760000,
    note: '2号同学桌面比较乱。床底鞋子摆得要成一条线，水槽水渍。这个窗户的玻璃，还有镜子要擦。床底一些碎屑桌子边沿。',
    photos: [
      { src: 'photos/9-3_Z5-304_1.webp', caption: '寝室整体' },
      { src: 'photos/9-3_Z5-304_2.webp', caption: '窗户' },
      { src: 'photos/9-3_Z5-304_3.webp', caption: '床底鞋子' },
      { src: 'photos/9-3_Z5-304_4.webp', caption: '桌面区域' },
      { src: 'photos/9-3_Z5-304_5.webp', caption: '洗手池' },
      { src: 'photos/9-3_Z5-304_6.webp', caption: '窗轨细节' }
    ],
    deductions: [
      { itemId: 'desk', level: 3, photo: 3, x: 50, y: 50, remark: '2号桌面较乱' },
      { itemId: 'vibe-shoes', level: 5, photo: 2, x: 55, y: 60, remark: '床底鞋子未成线' },
      { itemId: 'ground-clean', level: 3, photo: 2, x: 42, y: 75, remark: '床底碎屑' },
      { itemId: 'sink', level: 3, photo: 4, x: 50, y: 60, remark: '水槽水渍' },
      { itemId: 'mirror', level: 3, photo: 4, x: 66, y: 30, remark: '镜子' },
      { itemId: 'balcony-door', level: 3, photo: 1, x: 50, y: 55, remark: '窗户玻璃' }
    ]
  },
  {
    id: 's10', date: '2026-09-06', time: '上午', room: 'B5-613', company: '2-4', type: '抽查', inspector: '参训干部',
    createdAt: 1788654600000,
    note: '极乱无匹。',
    photos: [
      { src: 'photos/9-6_B5-613_1.webp', caption: '寝室整体' }
    ],
    deductions: [
      { itemId: 'ground-clean', level: 5, photo: 0, x: 50, y: 82, remark: '地面脏乱' },
      { itemId: 'desk', level: 5, photo: 0, x: 65, y: 50, remark: '桌面杂乱' },
      { itemId: 'bed', level: 5, photo: 0, x: 30, y: 55, remark: '床面未整理' },
      { itemId: 'room-items', level: 5, photo: 0, x: 75, y: 65, remark: '物品堆放' },
      { itemId: 'vibe-clothes', level: 5, photo: 0, x: 55, y: 32, remark: '乱挂衣物' },
      { itemId: 'vibe-shoes', level: 5, photo: 0, x: 38, y: 75, remark: '鞋子散乱' }
    ]
  },
  {
    id: 's2', date: '2026-09-02', time: '晚', room: 'Z5-113', company: '1-3', type: '晚间抽查', inspector: '参训干部',
    createdAt: 1788271080000,
    note: '特别好，完全就是按照迎接团部师部检查来做的。有好好的做，晚上连垃圾桶的垃圾都带走了，水槽。加大分。唯一有一点问题的就是地面床底边沿的角落有小碎屑垃圾。我简单清扫了一下显眼的。',
    photos: [
      { src: 'photos/9-2_Z5-113_1.webp', caption: '寝室整体' },
      { src: 'photos/9-2_Z5-113_2.webp', caption: '床底边角' }
    ],
    deductions: [
      { itemId: 'dead-corner', level: 3, photo: 1, x: 55, y: 50, remark: '床底边角有小碎屑' }
    ]
  },
  {
    id: 's11', date: '2026-09-07', time: '上午', room: 'Z5-115', company: '2-1', type: '团部抽查', inspector: '团部检查一组',
    createdAt: 1789000200000,
    note: '整改后复查：桌面、床铺已整理，水槽水渍与窗轨仍有少量痕迹，其余项目达标。',
    photos: [
      { src: 'photos/9-3_Z5-115_1.webp', caption: '寝室整体' },
      { src: 'photos/9-3_Z5-115_2.webp', caption: '洗手池' },
      { src: 'photos/9-3_Z5-115_6.webp', caption: '桶盆与窗边' }
    ],
    deductions: [
      { itemId: 'sink', level: 3, photo: 1, x: 55, y: 50, remark: '水槽仍有水渍' },
      { itemId: 'balcony-door', level: 3, photo: 2, x: 32, y: 28, remark: '窗轨还有痕迹' }
    ]
  },
  {
    id: 's12', date: '2026-09-07', time: '上午', room: 'Z5-201', company: '1-1', type: '团部抽查', inspector: '团部检查一组',
    createdAt: 1789000800000,
    note: '示范寝室：床铺、桌面、地面干净整齐，物品摆放统一，作为本团内务样板寝室。',
    photos: [
      { src: 'photos/9-3_Z5-223_1.webp', caption: '寝室整体' },
      { src: 'photos/9-2_Z5-113_1.webp', caption: '寝室全景' },
      { src: 'photos/9-3_Z5-107_1.webp', caption: '桌面与过道' }
    ],
    deductions: []
  },
  {
    id: 's13', date: '2026-09-06', time: '上午', room: 'B5-512', company: '3-6', type: '团部抽查', inspector: '团部检查二组',
    createdAt: 1788655200000,
    note: '整体整洁，仅洗漱台台面和镜面有少量水渍，其余项目均达标。',
    photos: [
      { src: 'photos/9-3_Z5-223_1.webp', caption: '寝室整体' },
      { src: 'photos/9-3_Z5-223_2.webp', caption: '洗漱台与镜子' },
      { src: 'photos/9-3_Z5-223_3.webp', caption: '阳台地面' }
    ],
    deductions: [
      { itemId: 'sink', level: 3, photo: 1, x: 55, y: 55, remark: '水槽边缘有水渍' },
      { itemId: 'mirror', level: 3, photo: 1, x: 30, y: 36, remark: '镜面水渍' }
    ]
  },
  {
    id: 's14', date: '2026-09-06', time: '上午', room: 'Z5-702', company: '4-8', type: '师部抽查', inspector: '师部检查组',
    createdAt: 1788655800000,
    note: '寝室整体清爽，桌面与地面仍有少量杂物，其余良好。',
    photos: [
      { src: 'photos/9-3_Z5-107_1.webp', caption: '寝室整体' },
      { src: 'photos/9-3_Z5-107_2.webp', caption: '床架衣物' },
      { src: 'photos/9-3_Z5-107_4.webp', caption: '洗手池' }
    ],
    deductions: [
      { itemId: 'desk', level: 5, photo: 0, x: 55, y: 50, remark: '桌面略乱' },
      { itemId: 'ground-clean', level: 3, photo: 0, x: 55, y: 80, remark: '地面少量碎屑' }
    ]
  },
  {
    id: 's15', date: '2026-09-06', time: '上午', room: 'Z5-121', company: '1-2', type: '团部抽查', inspector: '团部检查二组',
    createdAt: 1788655201000,
    note: '整体整洁，桌面和地面保持较好；洗手池台面有水渍，镜面未擦干。',
    photos: [
      { src: 'photos/9-3_Z5-223_1.webp', caption: '寝室整体' },
      { src: 'photos/9-3_Z5-223_2.webp', caption: '洗漱台与镜子' },
      { src: 'photos/9-3_Z5-117_3.webp', caption: '桌下地面' }
    ],
    deductions: [
      { itemId: 'sink', level: 3, photo: 1, x: 55, y: 55, remark: '水槽边缘有水渍' },
      { itemId: 'mirror', level: 3, photo: 1, x: 30, y: 36, remark: '镜面水渍' }
    ]
  },
  {
    id: 's16', date: '2026-09-07', time: '上午', room: 'Z5-307', company: '1-1', type: '师部抽查', inspector: '师部检查组',
    createdAt: 1789000801000,
    note: '示范寝室，床铺、桌面、地面干净整齐，物品摆放统一，可作为本连样板。',
    photos: [
      { src: 'photos/9-3_Z5-223_1.webp', caption: '寝室整体' },
      { src: 'photos/9-3_Z5-223_2.webp', caption: '洗漱台与镜子' },
      { src: 'photos/9-3_Z5-117_3.webp', caption: '桌下地面' }
    ],
    deductions: []
  },
  {
    id: 's17', date: '2026-09-05', time: '晚', room: 'B5-617', company: '1-4', type: '晚间抽查', inspector: '参训干部',
    createdAt: 1788565000000,
    note: '宿舍整体较乱，桌面物品堆积，地面碎屑较多，床面未整理，鞋子散乱。',
    photos: [
      { src: 'photos/9-2_B5-610_1.webp', caption: '寝室整体' },
      { src: 'photos/9-2_B5-610_2.webp', caption: '床铺' },
      { src: 'photos/9-2_B5-610_5.webp', caption: '洗手池' }
    ],
    deductions: [
      { itemId: 'room-items', level: 5, photo: 0, x: 42, y: 42, remark: '柜门敞开' },
      { itemId: 'desk', level: 3, photo: 0, x: 60, y: 55, remark: '桌面杂物多' },
      { itemId: 'bed', level: 5, photo: 1, x: 50, y: 60, remark: '床面未整理' },
      { itemId: 'ground-clean', level: 5, photo: 0, x: 50, y: 82, remark: '地面脏乱' },
      { itemId: 'vibe-clothes', level: 5, photo: 0, x: 40, y: 30, remark: '乱挂衣物' },
      { itemId: 'vibe-shoes', level: 3, photo: 0, x: 35, y: 75, remark: '鞋子散乱' }
    ]
  },
  {
    id: 's18', date: '2026-09-06', time: '上午', room: 'Z5-123', company: '2-2', type: '团部抽查', inspector: '团部检查一组',
    createdAt: 1788655202000,
    note: '较前几日有进步，床铺基本整理，但桌面仍有杂物，水槽有水渍，阳台地面有头发。',
    photos: [
      { src: 'photos/9-3_Z5-107_1.webp', caption: '寝室整体' },
      { src: 'photos/9-3_Z5-107_2.webp', caption: '床架衣物' },
      { src: 'photos/9-3_Z5-107_4.webp', caption: '洗手池' },
      { src: 'photos/9-3_Z5-107_9.webp', caption: '阳台地面' }
    ],
    deductions: [
      { itemId: 'desk', level: 3, photo: 0, x: 55, y: 50, remark: '桌面仍有杂物' },
      { itemId: 'vibe-clothes', level: 5, photo: 1, x: 55, y: 35, remark: '床架乱挂衣物' },
      { itemId: 'sink', level: 3, photo: 2, x: 50, y: 55, remark: '水槽水渍' },
      { itemId: 'balcony-ground', level: 3, photo: 3, x: 45, y: 60, remark: '阳台地面头发' }
    ]
  },
  {
    id: 's19', date: '2026-09-05', time: '上午', room: 'B5-520', company: '2-5', type: '团部抽查', inspector: '团部检查二组',
    createdAt: 1788568801000,
    note: '整体清爽，物品摆放整齐；阳台角落有积灰，窗轨需再擦，水槽有水渍。',
    photos: [
      { src: 'photos/9-3_Z5-117_1.webp', caption: '洗漱台' },
      { src: 'photos/9-3_Z5-117_4.webp', caption: '床下地面' },
      { src: 'photos/9-3_Z5-117_6.webp', caption: '窗边地面' }
    ],
    deductions: [
      { itemId: 'balcony-ground', level: 3, photo: 1, x: 55, y: 60, remark: '阳台角落积灰' },
      { itemId: 'balcony-door', level: 3, photo: 2, x: 50, y: 50, remark: '窗轨有灰' },
      { itemId: 'balcony-items', level: 3, photo: 2, x: 35, y: 35, remark: '阳台物品未摆齐' },
      { itemId: 'sink', level: 3, photo: 0, x: 55, y: 55, remark: '水槽水渍' }
    ]
  },
  {
    id: 's20', date: '2026-09-07', time: '上午', room: 'B5-621', company: '2-6', type: '抽查', inspector: '参训干部',
    createdAt: 1789000802000,
    note: '宿舍内物品较多，桌面和置物架需要整理，椅子未归位，地面有垃圾。',
    photos: [
      { src: 'photos/9-3_B5-610_1.webp', caption: '寝室整体' },
      { src: 'photos/9-3_B5-610_2.webp', caption: '洗手池' },
      { src: 'photos/9-3_B5-610_5.webp', caption: '过道' },
      { src: 'photos/9-3_B5-610_6.webp', caption: '桌面区域' }
    ],
    deductions: [
      { itemId: 'desk', level: 5, photo: 0, x: 65, y: 50, remark: '桌面杂物多' },
      { itemId: 'room-items', level: 3, photo: 0, x: 55, y: 35, remark: '窗帘物品未整理' },
      { itemId: 'ground-clean', level: 3, photo: 2, x: 50, y: 60, remark: '地面有垃圾' },
      { itemId: 'sink', level: 3, photo: 1, x: 55, y: 55, remark: '水槽水渍' },
      { itemId: 'vibe-tools', level: 3, photo: 3, x: 55, y: 50, remark: '清洁工具摆放' }
    ]
  },
  {
    id: 's21', date: '2026-09-06', time: '下午', room: 'B5-618', company: '2-7', type: '团部抽查', inspector: '团部检查一组',
    createdAt: 1788658800000,
    note: '床铺整体不错，个别桌面线杂乱，镜子有水渍，阳台护栏悬挂衣物。',
    photos: [
      { src: 'photos/9-3_Z5-304_1.webp', caption: '寝室整体' },
      { src: 'photos/9-3_Z5-304_3.webp', caption: '床底鞋子' },
      { src: 'photos/9-3_Z5-304_4.webp', caption: '桌面区域' },
      { src: 'photos/9-3_Z5-304_5.webp', caption: '洗手池' }
    ],
    deductions: [
      { itemId: 'desk', level: 3, photo: 2, x: 50, y: 50, remark: '个别桌面杂乱' },
      { itemId: 'mirror', level: 3, photo: 3, x: 66, y: 30, remark: '镜子水渍' },
      { itemId: 'balcony-rail', level: 3, photo: 0, x: 40, y: 30, remark: '护栏悬挂衣物' },
      { itemId: 'sink', level: 3, photo: 3, x: 50, y: 60, remark: '水槽水渍' }
    ]
  },
  {
    id: 's22', date: '2026-09-07', time: '晚', room: 'B5-622', company: '2-8', type: '师部抽查', inspector: '师部检查组',
    createdAt: 1789002000000,
    note: '地面未拖，床底碎屑多，便池有头发，衣柜和桌面较乱。',
    photos: [
      { src: 'photos/9-2_B5-610_1.webp', caption: '寝室整体' },
      { src: 'photos/9-2_B5-610_2.webp', caption: '床铺' },
      { src: 'photos/9-2_B5-610_5.webp', caption: '洗手池' },
      { src: 'photos/9-3_B5-610_8.webp', caption: '便池' },
      { src: 'photos/9-3_B5-610_5.webp', caption: '床下地面' }
    ],
    deductions: [
      { itemId: 'ground-clean', level: 5, photo: 0, x: 50, y: 82, remark: '地面未拖' },
      { itemId: 'bed', level: 3, photo: 1, x: 50, y: 60, remark: '床面不整洁' },
      { itemId: 'sink', level: 3, photo: 2, x: 50, y: 60, remark: '水槽水渍' },
      { itemId: 'toilet', level: 3, photo: 3, x: 50, y: 55, remark: '便池头发' },
      { itemId: 'room-items', level: 3, photo: 0, x: 42, y: 42, remark: '柜门未关' },
      { itemId: 'dead-corner', level: 5, photo: 4, x: 60, y: 62, remark: '床底碎屑多' }
    ]
  },
  {
    id: 's23', date: '2026-09-06', time: '上午', room: 'Z3-104', company: '3-1', type: '团部抽查', inspector: '团部检查二组',
    createdAt: 1788655203000,
    note: '整体良好，桌面物品偏多，椅子未归位，水槽有水渍，卫生间地面需再拖。',
    photos: [
      { src: 'photos/9-3_Z5-304_1.webp', caption: '寝室整体' },
      { src: 'photos/9-3_Z5-304_2.webp', caption: '窗户' },
      { src: 'photos/9-3_Z5-304_5.webp', caption: '洗手池' }
    ],
    deductions: [
      { itemId: 'desk', level: 3, photo: 0, x: 50, y: 50, remark: '桌面物品偏多' },
      { itemId: 'room-items', level: 3, photo: 0, x: 55, y: 35, remark: '椅子未归位' },
      { itemId: 'sink', level: 3, photo: 2, x: 50, y: 60, remark: '水槽水渍' },
      { itemId: 'bath-floor', level: 3, photo: 2, x: 55, y: 75, remark: '卫生间地面有污渍' }
    ]
  },
  {
    id: 's24', date: '2026-09-07', time: '晚', room: 'Z3-106', company: '3-2', type: '晚间抽查', inspector: '参训干部',
    createdAt: 1789002001000,
    note: '物品摆放较整齐，地面干净；阳台地面有少量头发，阳台物品未摆齐，床底边角有灰。',
    photos: [
      { src: 'photos/9-3_Z5-117_1.webp', caption: '洗漱台' },
      { src: 'photos/9-3_Z5-117_4.webp', caption: '床下地面' },
      { src: 'photos/9-3_Z5-117_5.webp', caption: '阳台物品' }
    ],
    deductions: [
      { itemId: 'balcony-ground', level: 3, photo: 1, x: 55, y: 60, remark: '阳台地面少量头发' },
      { itemId: 'balcony-items', level: 3, photo: 2, x: 50, y: 50, remark: '阳台物品未摆齐' },
      { itemId: 'sink', level: 3, photo: 0, x: 55, y: 55, remark: '水槽水渍' },
      { itemId: 'dead-corner', level: 3, photo: 1, x: 40, y: 70, remark: '床底边角有灰' }
    ]
  },
  {
    id: 's25', date: '2026-09-07', time: '上午', room: 'B5-523', company: '4-1', type: '师部抽查', inspector: '师部检查组',
    createdAt: 1789000803000,
    note: '整体整洁，床铺整齐；洗漱台有少量水渍，台面物品未统一。',
    photos: [
      { src: 'photos/9-3_Z5-223_1.webp', caption: '寝室整体' },
      { src: 'photos/9-3_Z5-223_2.webp', caption: '洗漱台与镜子' },
      { src: 'photos/9-2_Z5-113_2.webp', caption: '床底边角' }
    ],
    deductions: [
      { itemId: 'sink', level: 3, photo: 1, x: 55, y: 55, remark: '洗漱台水渍' },
      { itemId: 'bath-items', level: 3, photo: 1, x: 75, y: 68, remark: '台面物品未统一' }
    ]
  },
  {
    id: 's26', date: '2026-09-06', time: '下午', room: 'B5-405', company: '4-2', type: '团部抽查', inspector: '团部检查二组',
    createdAt: 1788658801000,
    note: '地面有碎屑，桌面较乱，床面不整齐，鞋子未摆成线，阳台物品未摆齐。',
    photos: [
      { src: 'photos/9-2_Z5-115_1.webp', caption: '寝室整体' },
      { src: 'photos/9-2_Z5-115_4.webp', caption: '桌面区域' },
      { src: 'photos/9-2_Z5-115_5.webp', caption: '床铺与鞋' },
      { src: 'photos/9-3_Z5-115_6.webp', caption: '阳台与物品' }
    ],
    deductions: [
      { itemId: 'ground-clean', level: 3, photo: 0, x: 50, y: 82, remark: '地面碎屑' },
      { itemId: 'desk', level: 3, photo: 1, x: 50, y: 50, remark: '桌面较乱' },
      { itemId: 'bed', level: 5, photo: 2, x: 45, y: 60, remark: '床面不整齐' },
      { itemId: 'vibe-shoes', level: 5, photo: 2, x: 55, y: 80, remark: '鞋子未摆成线' },
      { itemId: 'balcony-items', level: 3, photo: 3, x: 55, y: 45, remark: '阳台物品未摆齐' }
    ]
  }
];

/* 示例学生账号：按连队归属，登录后只能查看自己绑定的寝室。
   初始密码均为 123456（应用内以 FNV-1a 哈希保存，示例中直接给出哈希值）。 */
const SEED_STUDENTS = [
  { id: 'stu-01', name: '高远', room: 'Z5-201', company: '1-1', username: 'gaoyuan', passHash: '9995b6aa', active: true },
  { id: 'stu-02', name: '陈思远', room: 'Z5-113', company: '1-3', username: 'chensiyuan', passHash: '9995b6aa', active: true },
  { id: 'stu-03', name: '王浩', room: 'Z5-223', company: '2-1', username: 'wanghao', passHash: '9995b6aa', active: true },
  { id: 'stu-04', name: '李想', room: 'Z5-115', company: '2-1', username: 'lixiang', passHash: '9995b6aa', active: true },
  { id: 'stu-05', name: '周子涵', room: 'Z5-107', company: '2-2', username: 'zhouzihan', passHash: '9995b6aa', active: true },
  { id: 'stu-06', name: '赵一鸣', room: 'Z5-117', company: '2-3', username: 'zhaoyiming', passHash: '9995b6aa', active: true },
  { id: 'stu-07', name: '吴昊', room: 'Z5-304', company: '2-3', username: 'wuhao', passHash: '9995b6aa', active: true },
  { id: 'stu-08', name: '孙可', room: 'B5-610', company: '2-4', username: 'sunke', passHash: '9995b6aa', active: true },
  { id: 'stu-09', name: '何宇', room: 'B5-613', company: '2-4', username: 'heyu', passHash: '9995b6aa', active: true },
  { id: 'stu-10', name: '马骁', room: 'B5-512', company: '3-6', username: 'maxiao', passHash: '9995b6aa', active: true },
  { id: 'stu-11', name: '林一', room: 'Z5-702', company: '4-8', username: 'linyi', passHash: '9995b6aa', active: true }
];
