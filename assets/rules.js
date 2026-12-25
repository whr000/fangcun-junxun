/* 内务检查扣分细则（整理自《二团内务标准细化版》） */
const BUILDINGS = {
  Z5: { name: '紫云5舍', short: '紫5' },
  Z3: { name: '紫云3舍', short: '紫3' },
  B5: { name: '碧云5舍', short: '碧5' },
  B2: { name: '碧云2舍', short: '碧2' }
};

const RULES = [
  {
    id: 'ground', name: '地面', full: 20, mark: '地', tone: '#7c6a4d',
    items: [
      {
        id: 'dead-corner', name: '卫生死角',
        levels: [
          { score: 5, label: '差', desc: '储物间门后、床脚、桌下等处有较多的垃圾' },
          { score: 3, label: '一般', desc: '门后、床脚、桌下等处有垃圾（非絮状）' }
        ],
        notes: [
          '主要查灰尘情况：用手摸过后能感觉出是打扫过的即可不扣分；明显未打扫 -3，多个位置有灰 -5',
          '用手摸即可，不用拿灯照',
          '包括床铺下方凹槽、衣柜上方（上床下桌）、床与墙之间缝隙、床栏杆、配电箱、室内与阳台之间门框凹槽、窗缝滑轨'
        ]
      },
      {
        id: 'trash-sort', name: '垃圾分类',
        levels: [
          { score: 5, label: '差', desc: '分类垃圾桶没有摆放在一起、放在私人桌位边' },
          { score: 3, label: '一般', desc: '分类垃圾桶摆放在一起，但没有摆放在指定位置' }
        ],
        notes: ['四个人分别拥有一个垃圾桶并整齐摆放，不扣分']
      },
      {
        id: 'trash-clear', name: '垃圾清除',
        levels: [
          { score: 5, label: '差', desc: '垃圾桶及垃圾桶旁边或墙角堆满垃圾' },
          { score: 3, label: '一般', desc: '垃圾桶里的垃圾没有倒掉' }
        ],
        notes: []
      },
      {
        id: 'ground-clean', name: '地面干净',
        levels: [
          { score: 5, label: '差', desc: '未拖，或未扫，或有较多的垃圾' },
          { score: 3, label: '一般', desc: '打扫过，但有垃圾' }
        ],
        notes: ['地面有一两根头发不扣分']
      }
    ]
  },
  {
    id: 'balcony', name: '阳台', full: 20, mark: '阳', tone: '#6f7f5c',
    items: [
      {
        id: 'balcony-ground', name: '地面整洁',
        levels: [
          { score: 5, label: '差', desc: '阳台地面未打扫（有积灰、泥土、较多的头发等）' },
          { score: 3, label: '一般', desc: '打扫过，但有垃圾' }
        ],
        notes: []
      },
      {
        id: 'balcony-items', name: '物品整齐',
        levels: [
          { score: 5, label: '差', desc: '阳台物品杂乱无章（没摆过）；护栏上悬挂、搭放物品、拉线' },
          { score: 3, label: '一般', desc: '局部整齐' }
        ],
        notes: []
      },
      {
        id: 'balcony-door', name: '门窗干净',
        levels: [
          { score: 5, label: '差', desc: '门板有积灰，或有不规范的张贴物，玻璃近期未擦' },
          { score: 3, label: '一般', desc: '门、窗有一处不净，或玻璃未擦干净' }
        ],
        notes: ['有擦拭灰尘过的痕迹（留下一点落灰）不扣分', '入户大门上方不检查']
      },
      {
        id: 'balcony-rail', name: '护栏整洁',
        levels: [
          { score: 5, label: '差', desc: '阳台护栏上悬挂较多，且不整齐、不整洁' },
          { score: 3, label: '一般', desc: '阳台护栏上有悬挂，基本整洁' }
        ],
        notes: [
          '护栏上整齐平铺晾毛巾 -3',
          '阳台上挂线/栏杆等历史遗留问题无法除去则不扣分，但上面悬挂物品则 -5'
        ]
      }
    ]
  },
  {
    id: 'bath', name: '卫生间', full: 30, mark: '卫', tone: '#5c7480',
    items: [
      {
        id: 'smell', name: '无异味',
        levels: [
          { score: 5, label: '差', desc: '卫生间和房间均有异味，或有严重异味' },
          { score: 3, label: '一般', desc: '卫生间或房间有一处有异味' }
        ],
        notes: ['房间异味扣分必须至少两位检查人员认为']
      },
      {
        id: 'sink', name: '槽台干净',
        levels: [
          { score: 5, label: '差', desc: '水槽结垢，台面有污迹' },
          { score: 3, label: '一般', desc: '水槽、台面有一处有污迹' }
        ],
        notes: []
      },
      {
        id: 'bath-items', name: '物品整齐',
        levels: [
          { score: 5, label: '差', desc: '台面上洗漱用品、脸盆、毛巾未整理' },
          { score: 3, label: '一般', desc: '洗漱用品或毛巾有整理迹象，但效果不好' }
        ],
        notes: [
          '需要分类摆放，不分类摆放 -3',
          '体现明显的整理痕迹即可，不必过于整齐划一，还是要有生活气息的',
          '放脸盆的架子，如果明显可以清理而不清理，则会扣分'
        ]
      },
      {
        id: 'mirror', name: '镜子明亮',
        levels: [
          { score: 5, label: '差', desc: '洗漱镜没擦过，非常脏' },
          { score: 3, label: '一般', desc: '擦过，但有印迹' }
        ],
        notes: []
      },
      {
        id: 'bath-floor', name: '地墙干净',
        levels: [
          { score: 5, label: '差', desc: '地面有印迹，没拖；墙面有积垢；有较多垃圾' },
          { score: 3, label: '一般', desc: '拖过，但有印迹；有垃圾' }
        ],
        notes: []
      },
      {
        id: 'toilet', name: '便池干净',
        levels: [
          { score: 5, label: '差', desc: '便池结垢严重' },
          { score: 3, label: '一般', desc: '便池有结垢' }
        ],
        notes: ['结垢检查人员擦拭不掉的不扣分']
      }
    ]
  },
  {
    id: 'items', name: '物品', full: 20, mark: '物', tone: '#8a7340',
    items: [
      {
        id: 'desk', name: '桌面整洁',
        levels: [
          { score: 5, label: '差', desc: '有3个或4个桌面不整齐' },
          { score: 3, label: '一般', desc: '有1个或2个桌面不整齐' }
        ],
        notes: ['四个人需要保持整齐，不能出现其中一个人摆放的小物件特别多，或者有明显视觉上不统一的情况']
      },
      {
        id: 'bed', name: '床面整齐',
        levels: [
          { score: 5, label: '差', desc: '有2个或3个床面不整洁，有衣物等比较杂乱或被子未叠，或有2床乱挂衣物' },
          { score: 3, label: '一般', desc: '有1个床面不整齐' }
        ],
        notes: [
          '被子朝向不用管',
          '如果被子明显杂乱，或明显不统一，则扣分',
          '床单需要包裹住床垫，不能明显的“旁逸斜出”（如果出现例如凉席或床垫过大不得不伸出的情况，除外）；只是有褶皱，不扣分'
        ]
      },
      {
        id: 'room-items', name: '物品整齐',
        levels: [
          { score: 5, label: '差', desc: '扶梯杂乱、不干净，或者箱包、窗帘、热水瓶、清洁工具等有2项摆放不整齐' },
          { score: 3, label: '一般', desc: '有1项不整齐' }
        ],
        notes: [
          '有多项物品叠放不整齐 -3',
          '窗帘未拉开至两侧 -3',
          '公共的小物件（例如夹子）摆放在一个位置是可以的，但如果在某死角出现明显的杂物是需要扣分的',
          '多个垃圾桶摆放，要么统一放在每位同学桌子的某个相对位置（例如座位左侧），要么成一条直线放置',
          '物品摆放、晾衣服等体现出明显认真整理过的痕迹即可，无需过于苛求，还是要有生活气息的'
        ]
      },
      {
        id: 'dirty-clothes', name: '无脏衣物',
        levels: [
          { score: 5, label: '差', desc: '室内有用脸盆盛放的较多衣物或有乱堆放的衣物' },
          { score: 3, label: '一般', desc: '有一两件用脸盆盛放的衣物' }
        ],
        notes: []
      }
    ]
  },
  {
    id: 'vibe', name: '寝室氛围', full: 10, mark: '氛', tone: '#7a5a52',
    items: [
      {
        id: 'vibe-spider', name: '蜘蛛网',
        levels: [
          { score: 5, label: '差', desc: '有较多蜘蛛网' },
          { score: 3, label: '一般', desc: '有一小片蜘蛛网' }
        ],
        notes: []
      },
      {
        id: 'vibe-curtain', name: '窗帘、热水瓶等杂乱无序',
        levels: [{ score: 5, label: '差', desc: '窗帘、热水瓶等杂乱无序' }],
        notes: []
      },
      {
        id: 'vibe-tools', name: '清洁工具摆放不规范',
        levels: [{ score: 3, label: '一般', desc: '清洁工具摆放不规范' }],
        notes: ['无法衡量的拍照记录先不扣分；有明显更好放置方案的 -3']
      },
      {
        id: 'vibe-lamp', name: '床上有床头灯',
        levels: [
          { score: 5, label: '差', desc: '有多盏床头灯' },
          { score: 3, label: '一般', desc: '床上有 1 盏床头灯' }
        ],
        notes: []
      },
      {
        id: 'vibe-clothes', name: '乱挂衣物',
        levels: [{ score: 5, label: '差', desc: '乱挂衣物' }],
        notes: []
      },
      {
        id: 'vibe-shoes', name: '鞋子摆放不整齐',
        levels: [
          { score: 5, label: '差', desc: '鞋子摆放不整齐' },
          { score: 3, label: '一般', desc: '有一双鞋子倾斜' }
        ],
        notes: ['鞋子有一双倾斜 -3']
      },
      {
        id: 'vibe-poster', name: '乱张贴',
        levels: [{ score: 5, label: '差', desc: '乱张贴 1 处' }],
        notes: []
      },
      {
        id: 'vibe-wire', name: '乱拉线',
        levels: [{ score: 5, label: '差', desc: '乱拉线' }],
        notes: []
      },
      {
        id: 'vibe-dust', name: '表面有灰尘',
        levels: [{ score: 3, label: '一般', desc: '门板、门框、桌面、箱包、衣橱、床架等表面有灰尘' }],
        notes: ['一律扣 3 分']
      }
    ]
  }
];

const RULE_INDEX = {};
RULES.forEach((cat) => {
  cat.items.forEach((item) => {
    RULE_INDEX[item.id] = Object.assign({}, item, {
      categoryId: cat.id,
      categoryName: cat.name,
      categoryMark: cat.mark,
      categoryTone: cat.tone
    });
  });
});

/* 整改建议 */
const TIPS = {
  'dead-corner': '先处理床底、桌下、门后、衣柜顶部和窗轨等死角。用湿抹布擦床架与柜顶，再扫拖地面；头发碎屑可用湿纸巾或粘毛器。',
  'trash-sort': '四个垃圾桶统一放在每人书桌固定一侧，或排成一条直线，不要放在私人桌位边。',
  'trash-clear': '检查前清空垃圾桶，桶边和墙角不堆放垃圾。',
  'ground-clean': '先扫后拖，重点清理桌下、床底和洗手池下方；地面头发和碎屑及时清除。',
  'balcony-ground': '阳台地面单独扫拖，注意头发、脚印和积灰。',
  'balcony-items': '阳台物品靠墙分类码放，护栏上不挂、不搭物品，不拉线。',
  'balcony-door': '擦拭门板、窗框和玻璃，清除不规范张贴物。',
  'balcony-rail': '护栏保持整洁，毛巾平铺晾挂，不悬挂杂物。',
  'smell': '开窗通风，清理垃圾桶和卫生间地漏；如有异味，需两位检查人员共同确认。',
  'sink': '用清洁剂擦洗水槽和台面，重点处理水渍、结垢和边角污迹。',
  'bath-items': '洗漱用品分类归位，毛巾挂整齐，脸盆放在置物架上。',
  'mirror': '用湿布擦镜子再用干布收干，避免水渍和印迹。',
  'bath-floor': '卫生间地面先冲后拖，墙面水渍及时擦干。',
  'toilet': '便池勤刷洗，结垢处用清洁剂浸泡后擦除。',
  'desk': '四人桌面保持统一，减少零散小物件，椅子推进桌下。',
  'bed': '被子叠放统一、枕头摆放一致；床单包住床垫，避免明显褶皱和外露。',
  'room-items': '箱包、窗帘、热水瓶、清洁工具分类摆好；窗帘拉开至两侧，垃圾桶成线摆放。',
  'dirty-clothes': '换洗衣物及时清洗或收进盆内，不堆放在室内明显位置。',
  'vibe-spider': '清扫墙角、床架上方和卫生间顶部蜘蛛网。',
  'vibe-curtain': '窗帘拉开，热水瓶等杂物统一归置。',
  'vibe-tools': '清洁工具放在指定角落，拖把、扫帚不散放。',
  'vibe-lamp': '床头灯不用时收起，避免床上出现额外灯具。',
  'vibe-clothes': '衣物整齐晾挂，不在床架、椅背乱挂。',
  'vibe-shoes': '鞋子成双成线摆在床下，鞋头朝向一致。',
  'vibe-poster': '不在墙面、柜面、门板随意张贴。',
  'vibe-wire': '插线板、充电线收纳规整，不私拉乱接。',
  'vibe-dust': '门板、门框、桌面、柜顶、床架等表面用湿布擦净。'
};

/* 标准答疑 */
const FAQ = [
  { q: '被子朝向有要求吗？', a: '不用管。检查重点是床面是否整洁、被子和枕头是否明显杂乱或不统一。' },
  { q: '卫生死角怎么判断？', a: '用手摸即可，不用拿灯照。摸过后能感觉出打扫过就不扣分；明显未打扫 -3，多个位置有灰 -5。包括床底凹槽、衣柜上方、床与墙缝隙、床栏杆、配电箱、门框凹槽、窗缝滑轨。' },
  { q: '垃圾桶怎么放才不扣分？', a: '四个人分别有一个垃圾桶并整齐摆放，不扣分。若放一起，须放在指定位置，否则 -3；放在私人桌位边 -5。' },
  { q: '地面有一两根头发扣分吗？', a: '不扣分。未扫未拖或有较多垃圾才扣分。' },
  { q: '房间有异味怎么认定？', a: '房间异味扣分必须至少两位检查人员都认为有异味。' },
  { q: '鞋子怎样算不整齐？', a: '鞋子摆放不整齐 -5；有一双鞋子倾斜 -3。' },
  { q: '清洁工具摆放不规范都扣分吗？', a: '无法衡量的拍照记录先不扣分；有明显更好放置方案的 -3。' },
  { q: '镜子有水渍扣几分？', a: '擦过但有印迹 -3；没擦过、非常脏 -5。' },
  { q: '床单有褶皱就扣分吗？', a: '只是有褶皱不扣分。床单需包住床垫，不能明显“旁逸斜出”（凉席或床垫过大不得不伸出的情况除外）。' }
];
