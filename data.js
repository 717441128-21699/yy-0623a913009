const MOCK_DATA = {
  currentUser: {
    name: '李静',
    role: '回访专员',
    store: '上海静安旗舰店',
    avatar: 'L'
  },
  stores: ['上海静安旗舰店', '北京朝阳门店', '广州天河店', '深圳南山店', '成都春熙店'],

  projects: [
    { id: 'p1', name: '双眼皮', icon: '👁️', category: '眼部整形' },
    { id: 'p2', name: '隆鼻', icon: '👃', category: '鼻部整形' },
    { id: 'p3', name: '吸脂', icon: '💪', category: '形体雕塑' },
    { id: 'p4', name: '水光针', icon: '💉', category: '注射美容' },
    { id: 'p5', name: '热玛吉', icon: '🔥', category: '抗衰紧致' },
    { id: 'p6', name: '玻尿酸填充', icon: '✨', category: '注射美容' },
    { id: 'p7', name: '假体隆胸', icon: '🎀', category: '胸部整形' },
    { id: 'p8', name: '下颌角整形', icon: '🦴', category: '轮廓整形' }
  ],

  doctors: [
    { id: 'd1', name: '王建华', title: '主任医师', specialty: '眼部整形' },
    { id: 'd2', name: '陈思远', title: '副主任医师', specialty: '鼻部整形' },
    { id: 'd3', name: '刘美琳', title: '主治医师', specialty: '注射美容' },
    { id: 'd4', name: '张明辉', title: '主任医师', specialty: '形体雕塑' },
    { id: 'd5', name: '赵雅琴', title: '副主任医师', specialty: '抗衰紧致' }
  ],

  symptoms: [
    { id: 's1', name: '红肿', level: 'medium' },
    { id: 's2', name: '渗液', level: 'high' },
    { id: 's3', name: '疼痛', level: 'medium' },
    { id: 's4', name: '发热', level: 'high' },
    { id: 's5', name: '瘙痒', level: 'low' },
    { id: 's6', name: '淤青', level: 'low' },
    { id: 's7', name: '疤痕增生', level: 'high' },
    { id: 's8', name: '形态异常', level: 'high' },
    { id: 's9', name: '麻木感', level: 'low' },
    { id: 's10', name: '感染迹象', level: 'high' }
  ],

  projectTemplates: [
    {
      id: 'tpl1',
      projectId: 'p1',
      projectName: '双眼皮',
      nodes: [
        { day: 1, title: '术后第1天', focus: ['冷敷消肿', '伤口清洁', '观察渗血情况'] },
        { day: 3, title: '术后第3天', focus: ['消肿进展', '疼痛程度', '睁眼练习'] },
        { day: 7, title: '术后第7天', focus: ['拆线情况', '疤痕护理', '形态观察'] },
        { day: 30, title: '术后第30天', focus: ['最终效果', '满意度', '复购意向'] }
      ],
      doctorOrders: ['术后48小时内冰敷，每次15-20分钟', '保持伤口清洁干燥', '避免沾水', '饮食清淡，忌辛辣刺激', '避免剧烈运动', '遵医嘱用药'],
      scripts: [
        { day: 1, text: '您好，我是XX医美客服小X，请问是XX女士吗？今天是您双眼皮术后第一天，想了解一下您的恢复情况，方便耽误您几分钟吗？首先想问一下，眼部红肿情况怎么样？有没有渗血或分泌物？疼痛程度大概几分（1-10）？是否按时服药了？饮食和休息情况如何？有什么疑问吗？' },
        { day: 3, text: '您好，术后三天了，恢复得怎么样？红肿有没有消退一些？眼睛能正常睁开吗？有没有进行睁眼练习？伤口有没有发痒或其他不适？' },
        { day: 7, text: '一周了，该拆线了对吧？拆线后恢复感觉怎么样？形态满意吗？疤痕情况如何？' },
        { day: 30, text: '术后一个月了，最终效果怎么样？有没有什么不满意的地方？身边朋友有没有看出来做了手术？对我们的服务还满意吗？方便给我们一个评价吗？' }
      ]
    },
    {
      id: 'tpl2',
      projectId: 'p4',
      projectName: '水光针',
      nodes: [
        { day: 1, title: '术后第1天', focus: ['针孔护理', '红肿情况'] },
        { day: 3, title: '术后第3天', focus: ['皮肤状态', '脱皮情况', '补水情况'] },
        { day: 7, title: '术后第7天', focus: ['效果显现', '水润度', '过敏情况'] },
        { day: 30, title: '术后第30天', focus: ['整体效果', '复购意向', '满意度'] }
      ],
      doctorOrders: ['6小时内不沾水', '连续敷医用面膜3天', '避免高温环境', '注意防晒补水', '避免辛辣刺激食物'],
      scripts: [
        { day: 1, text: '您好，今天是水光针对术后第一天，针孔部位有没有红肿？有没有按时敷面膜？有没有不适感？' },
        { day: 3, text: '三天了，皮肤感觉怎么样？有没有干燥或脱皮？补水做得怎么样？' },
        { day: 7, text: '一周了，皮肤状态有没有改善？水润度满意吗？' },
        { day: 30, text: '一个月了，整体效果如何？考虑下次治疗时间？' }
      ]
    }
  ],

  customers: [
    {
      id: 'c1',
      name: '张美丽',
      phone: '138****5678',
      age: 28,
      gender: '女',
      avatar: '张',
      store: '上海静安旗舰店',
      consultant: '王芳',
      tags: ['VIP', '高满意度'],
      surgeries: [
        {
          id: 'sur1',
          projectId: 'p1',
          projectName: '双眼皮',
          doctorId: 'd1',
          doctorName: '王建华',
          surgeryDate: '2026-06-15',
          photos: [
            { date: '2026-06-15', type: '术前', url: 'https://images.unsplash.com/photo-1596462502207-1ce72f6b?w=300&h=300&fit=crop' },
            { date: '2026-06-16', type: '术后第1天', url: 'https://images.unsplash.com/photo-1616394584738-fc6e612e7147?w=300&h=300&fit=crop' },
            { date: '2026-06-18', type: '术后第3天', url: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&h=300&fit=crop' }
          ],
          followUps: [
            { day: 1, date: '2026-06-16', status: 'done', channel: 'phone', symptoms: ['红肿'], notes: '客户反馈轻微红肿，疼痛2分，已指导冷敷', satisfaction: '满意' },
            { day: 3, date: '2026-06-18', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null },
            { day: 7, date: '2026-06-22', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null },
            { day: 30, date: '2026-07-15', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null }
          ],
          currentNode: 7,
          riskLevel: 'low',
          doctorOrders: ['术后48小时内冰敷', '保持伤口清洁', '饮食清淡']
        }
      ]
    },
    {
      id: 'c2',
      name: '李优雅',
      phone: '139****1234',
      age: 32,
      gender: '女',
      avatar: '李',
      store: '上海静安旗舰店',
      consultant: '陈明',
      tags: ['新客'],
      surgeries: [
        {
          id: 'sur2',
          projectId: 'p4',
          projectName: '水光针',
          doctorId: 'd3',
          doctorName: '刘美琳',
          surgeryDate: '2026-06-21',
          photos: [
            { date: '2026-06-21', type: '术前', url: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=300&h=300&fit=crop' }
          ],
          followUps: [
            { day: 1, date: '2026-06-22', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null },
            { day: 3, date: '2026-06-24', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null },
            { day: 7, date: '2026-06-28', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null },
            { day: 30, date: '2026-07-21', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null }
          ],
          currentNode: 1,
          riskLevel: null,
          doctorOrders: ['6小时内不沾水', '连续敷医用面膜3天', '注意防晒']
        }
      ]
    },
    {
      id: 'c3',
      name: '王婷婷',
      phone: '137****9999',
      age: 26,
      gender: '女',
      avatar: '王',
      store: '上海静安旗舰店',
      consultant: '王芳',
      tags: ['敏感', '重点关注'],
      surgeries: [
        {
          id: 'sur3',
          projectId: 'p2',
          projectName: '隆鼻',
          doctorId: 'd2',
          doctorName: '陈思远',
          surgeryDate: '2026-06-19',
          photos: [
            { date: '2026-06-19', type: '术前', url: 'https://images.unsplash.com/photo-1580489944761-15a001a9c814?w=300&h=300&fit=crop' },
            { date: '2026-06-20', type: '术后第1天', url: 'https://images.unsplash.com/photo-1627225928495-a979d79af9bf?w=300&h=300&fit=crop' }
          ],
          followUps: [
            { day: 1, date: '2026-06-20', status: 'done', channel: 'wechat', symptoms: ['红肿', '疼痛'], notes: '红肿明显，疼痛5分，已安抚', satisfaction: '一般' },
            { day: 3, date: '2026-06-22', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null },
            { day: 7, date: '2026-06-26', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null },
            { day: 30, date: '2026-07-19', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null }
          ],
          currentNode: 3,
          riskLevel: 'medium',
          alerts: [{ type: 'symptom', content: '客户反馈红肿持续加重', date: '2026-06-21', status: 'open' }],
          doctorOrders: ['冷敷消肿', '避免碰撞鼻部', '按时服药']
        }
      ]
    },
    {
      id: 'c4',
      name: '赵思琪',
      phone: '136****8888',
      age: 35,
      gender: '女',
      avatar: '赵',
      store: '北京朝阳门店',
      consultant: '李华',
      tags: ['VIP'],
      surgeries: [
        {
          id: 'sur4',
          projectId: 'p3',
          projectName: '吸脂',
          doctorId: 'd4',
          doctorName: '张明辉',
          surgeryDate: '2026-06-12',
          photos: [
            { date: '2026-06-12', type: '术前', url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=300&fit=crop' }
          ],
          followUps: [
            { day: 1, date: '2026-06-13', status: 'missed', channel: null, symptoms: [], notes: '电话未接通，已发短信', satisfaction: null },
            { day: 3, date: '2026-06-15', status: 'done', channel: 'sms', symptoms: ['淤青'], notes: '客户回复短信，有淤青属正常', satisfaction: '满意' },
            { day: 7, date: '2026-06-19', status: 'done', channel: 'phone', symptoms: [], notes: '恢复良好', satisfaction: '满意' },
            { day: 30, date: '2026-07-12', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null }
          ],
          currentNode: 30,
          riskLevel: 'low',
          doctorOrders: ['穿塑身衣', '避免剧烈运动', '饮食清淡']
        }
      ]
    },
    {
      id: 'c5',
      name: '刘晓燕',
      phone: '135****5555',
      age: 40,
      gender: '女',
      avatar: '刘',
      store: '上海静安旗舰店',
      consultant: '王芳',
      tags: ['投诉风险'],
      surgeries: [
        {
          id: 'sur5',
          projectId: 'p5',
          projectName: '热玛吉',
          doctorId: 'd5',
          doctorName: '赵雅琴',
          surgeryDate: '2026-06-20',
          photos: [
            { date: '2026-06-20', type: '术前', url: 'https://images.unsplash.com/photo-1522335789203-aabd1bf5df7c?w=300&h=300&fit=crop' }
          ],
          followUps: [
            { day: 1, date: '2026-06-21', status: 'missed', channel: null, symptoms: [], notes: '', satisfaction: null },
            { day: 3, date: '2026-06-23', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null },
            { day: 7, date: '2026-06-27', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null },
            { day: 30, date: '2026-07-20', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null }
          ],
          currentNode: 1,
          riskLevel: 'high',
          alerts: [{ type: 'complaint', content: '客户对效果表示不满，说效果不明显，要求退款', date: '2026-06-21', status: 'open' }],
          doctorOrders: ['注意补水', '避免高温', '做好防晒']
        }
      ]
    },
    {
      id: 'c6',
      name: '陈梦瑶',
      phone: '133****2222',
      age: 29,
      gender: '女',
      avatar: '陈',
      store: '广州天河店',
      consultant: '张丽',
      tags: [],
      surgeries: [
        {
          id: 'sur6',
          projectId: 'p6',
        projectName: '玻尿酸填充',
          doctorId: 'd3',
          doctorName: '刘美琳',
          surgeryDate: '2026-06-21',
          photos: [],
          followUps: [
            { day: 1, date: '2026-06-22', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null },
            { day: 3, date: '2026-06-24', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null },
            { day: 7, date: '2026-06-28', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null },
            { day: 30, date: '2026-07-21', status: 'pending', channel: null, symptoms: [], notes: '', satisfaction: null }
          ],
          currentNode: 1,
          riskLevel: null,
          doctorOrders: ['避免按压', '忌辛辣', '避免高温']
        }
      ]
    }
  ],

  qualityReports: {
    totalCustomers: 248,
    completedVisits: 186,
    missedVisits: 38,
    pendingVisits: 24,
    missRate: 15.3,
    avgSatisfaction: 92.5,
    complaintCount: 3,
    storeStats: [
      { store: '上海静安旗舰店', total: 86, completed: 72, missed: 8, rate: 9.3, satisfaction: 94.2, complaints: 1 },
      { store: '北京朝阳门店', total: 62, completed: 45, missed: 12, rate: 19.4, satisfaction: 90.1, complaints: 1 },
      { store: '广州天河店', total: 54, completed: 38, missed: 10, rate: 18.5, satisfaction: 89.5, complaints: 1 },
      { store: '深圳南山店', total: 28, completed: 18, missed: 5, rate: 17.9, satisfaction: 93.0, complaints: 0 },
      { store: '成都春熙店', total: 18, completed: 13, missed: 3, rate: 16.7, satisfaction: 95.8, complaints: 0 }
    ],
    projectStats: [
      { project: '双眼皮', total: 68, completed: 52, missed: 10, rate: 14.7, satisfaction: 93.5 },
      { project: '隆鼻', total: 42, completed: 30, missed: 8, rate: 19.0, satisfaction: 89.2 },
      { project: '吸脂', total: 35, completed: 25, missed: 6, rate: 17.1, satisfaction: 90.8 },
      { project: '水光针', total: 58, completed: 48, missed: 6, rate: 10.3, satisfaction: 95.1 },
      { project: '热玛吉', total: 25, completed: 18, missed: 4, rate: 16.0, satisfaction: 88.5 },
      { project: '玻尿酸填充', total: 20, completed: 13, missed: 4, rate: 20.0, satisfaction: 91.3 }
    ],
    doctorStats: [
      { doctor: '王建华', total: 52, completed: 45, missed: 4, rate: 7.7, satisfaction: 96.2 },
      { doctor: '陈思远', total: 38, completed: 28, missed: 7, rate: 18.4, satisfaction: 89.5 },
      { doctor: '刘美琳', total: 68, completed: 58, missed: 6, rate: 8.8, satisfaction: 94.8 },
      { doctor: '张明辉', total: 28, completed: 20, missed: 5, rate: 17.9, satisfaction: 91.2 },
      { doctor: '赵雅琴', total: 20, completed: 15, missed: 3, rate: 15.0, satisfaction: 90.0 }
    ],
    weeklyTrend: [
      { date: '06-16', completed: 28, missed: 4 },
      { date: '06-17', completed: 32, missed: 5 },
      { date: '06-18', completed: 30, missed: 6 },
      { date: '06-19', completed: 25, missed: 8 },
      { date: '06-20', completed: 22, missed: 5 },
      { date: '06-21', completed: 26, missed: 6 },
      { date: '06-22', completed: 23, missed: 4 }
    ],
    satisfactionDist: {
      '非常满意': 112,
      '满意': 58,
      '一般': 12,
      '不满意': 4
    },
    auditSamples: [
      { id: 'a1', customer: '张美丽', project: '双眼皮', date: '2026-06-16', agent: '李静', score: 95, issues: [], status: 'pass' },
      { id: 'a2', customer: '李优雅', project: '水光针', date: '2026-06-22', agent: '李静', score: 88, issues: ['未询问用药情况'], status: 'review' },
      { id: 'a3', customer: '王婷婷', project: '隆鼻', date: '2026-06-20', agent: '王芳', score: 72, issues: ['话术不完整', '未告知注意事项'], status: 'fail' }
    ]
  }
};
